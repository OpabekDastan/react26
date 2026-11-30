// Service Worker registration + "new version available" + cache clearing on logout.
import { API_URL } from "../api/client.js";

export const UPDATE_EVENT = "sw-update-available";
let waitingWorker = null;
let updating = false;

function setWaiting(worker) {
  waitingWorker = worker;
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function registerServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
    return; // in "npm run dev" files change all the time
  }
  window.addEventListener("load", async () => {
    try {
      const apiOrigin = new URL(API_URL).origin;
      const registration = await navigator.serviceWorker.register(
        `/sw.js?api=${encodeURIComponent(apiOrigin)}`,
      );
      if (registration.waiting && navigator.serviceWorker.controller) {
        setWaiting(registration.waiting);
      }
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            setWaiting(worker); // an update, not the first install
          }
        });
      });
      setInterval(() => registration.update().catch(() => {}), 30 * 60 * 1000);
    } catch (error) {
      console.error("Service Worker registration failed", error);
    }
  });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (updating) window.location.reload();
  });
}

export function hasWaitingUpdate() {
  return waitingWorker !== null;
}

export function applyUpdate() {
  if (waitingWorker) {
    updating = true;
    waitingWorker.postMessage("SKIP_WAITING");
  }
}

// logout: remove cached private API answers from the device
export function clearApiCache() {
  navigator.serviceWorker?.controller?.postMessage("CLEAR_API_CACHE");
}
