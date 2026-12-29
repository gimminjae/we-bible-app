"use dom";

import { useState } from "react";
import { createPortal } from "react-dom";
import type { DOMProps } from "expo/dom";
import ReadingApp from "./app";
import { styles } from "./styles";
import type { Bridge, OpenSection } from "./ui";

// Expo renders this component locally. No session token, remote page or service key
// is sent across the DOM bridge. On web, isolate app and reader CSS in separate documents.
export default function Reader(props: {
  churchName: string;
  invoke: Bridge;
  pickPhoto: () => Promise<string | null>;
  onSection: OpenSection;
  onExit: () => Promise<void>;
  onPageChange: () => Promise<void>;
  web: boolean;
  back: number;
  resume: number;
  dom?: DOMProps;
}) {
  const [frame, setFrame] = useState<Document | null>(null);
  const render = (doc: Document) => (
    <>
      <style>{styles}</style>
      <ReadingApp {...props} doc={doc} />
    </>
  );
  if (!props.web) return render(document);
  return (
    <>
      <iframe
        title={props.churchName + " 공동체 홈"}
        style={{ width: "100%", height: "100%", border: 0, flex: 1 }}
        srcDoc="<!doctype html><html lang='ko'><head><meta charset='utf-8'></head><body></body></html>"
        onLoad={(e) => setFrame(e.currentTarget.contentDocument)}
      />
      {frame && createPortal(render(frame), frame.body)}
    </>
  );
}
