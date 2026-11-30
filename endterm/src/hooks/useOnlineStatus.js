import { useEffect, useState } from "react";
import { checkConnection } from "../services/networkService.js";

// true / false + re-render when the connection changes (checked for real on "online")
export function useOnlineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    let cancelled = false;
    const goOnline = async () => {
      const ok = await checkConnection();
      if (!cancelled) setOnline(ok || navigator.onLine);
    };
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      cancelled = true;
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  return online;
}
