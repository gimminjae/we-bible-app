"use dom";

import type { AppLanguage } from "@/utils/app-settings-storage";
import { DomLanguage } from "@/utils/dom-language";
import { copyFor } from "@/utils/copy";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { DOMProps } from "expo/dom";
import ReadingApp from "./app";
import { styles } from "./styles";
import type { Bridge, OpenSection } from "./ui";

// Expo renders this component locally. No session token, remote page or service key
// is sent across the DOM bridge. On web, isolate app and reader CSS in separate documents.
export default function Reader(props: {
  language: AppLanguage;
  churchName: string;
  passage: string;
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
  useEffect(() => {
    const doc = props.web ? frame : document;
    if (doc) doc.documentElement.setAttribute("lang", props.language);
  }, [props.language, props.web, frame]);
  const render = (doc: Document) => (
    <DomLanguage.Provider value={props.language}>
      <style>{styles}</style>
      <ReadingApp {...props} doc={doc} />
    </DomLanguage.Provider>
  );
  if (!props.web) return render(document);
  return (
    <>
      <iframe
        title={copyFor(props.language)("{0} 공동체 홈", props.churchName)}
        style={{ width: "100%", height: "100%", border: 0, flex: 1 }}
        srcDoc="<!doctype html><html><head><meta charset='utf-8'></head><body></body></html>"
        onLoad={(e) => setFrame(e.currentTarget.contentDocument)}
      />
      {frame && createPortal(render(frame), frame.body)}
    </>
  );
}
