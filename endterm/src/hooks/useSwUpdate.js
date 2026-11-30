import { useEffect, useState } from "react";
import { UPDATE_EVENT, applyUpdate, hasWaitingUpdate } from "../services/swService.js";

export function useSwUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(hasWaitingUpdate);
  useEffect(() => {
    const onUpdate = () => setUpdateAvailable(true);
    window.addEventListener(UPDATE_EVENT, onUpdate);
    return () => window.removeEventListener(UPDATE_EVENT, onUpdate);
  }, []);
  return { updateAvailable, applyUpdate };
}
