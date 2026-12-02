import { useEffect } from "react";

// Sets the browser tab title. Pages other than the homepage get "… - Zentlink".
export function usePageTitle(title: string, exact = false) {
  useEffect(() => {
    document.title = exact ? title : `${title} - Zentlink`;
  }, [title, exact]);
}
