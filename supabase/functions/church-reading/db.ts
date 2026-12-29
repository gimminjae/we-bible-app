import { createHash } from "node:crypto";
import { Pool, type PoolClient, type QueryResultRow } from "npm:pg@8.23.1";
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function check(
  ok: unknown,
  message = "접근 권한이 없습니다.",
  status = 403,
): asserts ok {
  if (!ok) throw new HttpError(status, message);
}
export const digest = (v: string) =>
  createHash("sha256").update(v).digest("hex");
export const normalize = (s: string) => s.trim().normalize("NFC");
export class Db {
  constructor(public client: PoolClient) {}
  async all<T extends QueryResultRow = Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    return (await this.client.query<T>(sql, params)).rows;
  }
  async first<T extends QueryResultRow = Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ) {
    return (await this.all<T>(sql, params))[0] as T | undefined;
  }
  async one<T extends QueryResultRow = Record<string, unknown>>(
    sql: string,
    params: unknown[] = [],
  ) {
    const row = await this.first<T>(sql, params);
    check(row, "요청한 정보를 찾을 수 없습니다.", 404);
    return row;
  }
}

let pool: Pool | undefined;
export async function transaction<T>(
  church: string,
  actor: string,
  mutating: boolean,
  work: (db: Db, id: string) => Promise<T>,
) {
  if (!pool) {
    const connectionString = Deno.env.get("SUPABASE_DB_URL");
    if (!connectionString) throw Error("Missing SUPABASE_DB_URL");
    pool = new Pool({
      connectionString,
      max: 2,
      connectionTimeoutMillis: 8000,
    });
    pool.on("error", () => console.warn("Reading connection closed"));
  }
  const client = await pool.connect();
  try {
    await client.query(
      "begin; set local role wb_reading_runtime; set local search_path=church_reading,pg_catalog; set local statement_timeout='12s'",
    );
    const db = new Db(client);
    // Keep request context transaction-local. Reads can overlap. A write owns
    // the church lock through the response snapshot, including wallet settlement.
    const lock = mutating
      ? "pg_advisory_xact_lock"
      : "pg_advisory_xact_lock_shared";
    await db.all(
      `select set_config('wb.church_id',$1,true),${lock}(hashtextextended($1,21703))`,
      [church],
    );
    const { id } = await db.one<{ id: string }>(
      "select refresh_members($1) id",
      [actor],
    );
    const value = await work(db, id);
    await client.query("commit");
    return value;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

// Local tests dispose of their database at the end of a run.
export async function closePool() {
  await pool?.end();
  pool = undefined;
}
