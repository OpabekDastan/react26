// navigator.onLine can say "online" without real internet: ask the server for sure
export async function checkConnection() {
  try {
    const response = await fetch(`/manifest.json?check=${Date.now()}`, { cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}
