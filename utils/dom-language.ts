import { createContext, useContext } from "react";
import type { AppLanguage } from "./app-settings-storage";
import { copyFor } from "./copy";

export const DomLanguage = createContext<AppLanguage>("ko");
export function useCopy() {
  return copyFor(useContext(DomLanguage));
}
