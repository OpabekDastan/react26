import { useEffect } from "react";

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · CollabHub` : "CollabHub — brands meet bloggers";
  }, [title]);
}
