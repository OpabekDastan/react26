import { useEffect, useState } from "react";

// returns the value only after the user stopped changing it for `delay` ms
export function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // a new key press cancels the old timer
  }, [value, delay]);

  return debounced;
}
