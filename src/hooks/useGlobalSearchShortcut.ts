import { useEffect } from "react";

// GitHub/Linear/Notion-style shortcut: jump straight to whichever search box is on the
// current page. Every page's primary search <input> carries this marker, so this one
// listener (mounted once in App.tsx) works across all of them without each page wiring
// its own handler — it just looks up whatever's mounted right now.
//
// Deliberately "/" only, not Ctrl+K: Chrome/Edge on Windows bind Ctrl+K at the browser-chrome
// level (focus the address bar in search mode) and won't let page JS override it — preventDefault()
// on keydown has no effect on it. "/" isn't claimed by any browser, so it's the one that actually
// works everywhere.
const SEARCH_INPUT_SELECTOR = "[data-global-search]";

export const useGlobalSearchShortcut = () => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/") return;

      const active = document.activeElement;
      const isTyping =
        active instanceof HTMLElement &&
        (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
      // "/" must stay a literal character while typing anywhere else.
      if (isTyping) return;

      const input = document.querySelector<HTMLInputElement>(SEARCH_INPUT_SELECTOR);
      if (!input) return;

      e.preventDefault();
      input.focus();
      input.select();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);
};
