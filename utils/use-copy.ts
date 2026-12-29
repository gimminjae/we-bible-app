import { useOptionalAppSettings } from "@/contexts/app-settings";
import { copyFor } from "./copy";

// The native host owns the language. Expo DOM receives only its serializable code.
export function useCopy() {
  return copyFor(useOptionalAppSettings()?.appLanguage ?? "ko");
}
