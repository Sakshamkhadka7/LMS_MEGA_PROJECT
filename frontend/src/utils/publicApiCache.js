const cache = new Map();
const pendingRequests = new Map();

export async function fetchPublicData(url, maxAgeMs = 5 * 60 * 1000) {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.savedAt < maxAgeMs) {
    return cached.data;
  }

  if (pendingRequests.has(url)) {
    return pendingRequests.get(url);
  }

  const request = fetch(url, { method: "GET" })
    .then(async (response) => {
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.message || "Unable to load data");
      }

      const data = body?.data || [];
      cache.set(url, { data, savedAt: Date.now() });
      return data;
    })
    .finally(() => pendingRequests.delete(url));

  pendingRequests.set(url, request);
  return request;
}
