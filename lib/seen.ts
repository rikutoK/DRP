export function loadSeen(): Set<number> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem("seenListings") || "[]"));
  } catch {
    return new Set();
  }
}

export function markSeen(id: number) {
  const arr: number[] = JSON.parse(
    sessionStorage.getItem("seenListings") || "[]",
  );
  if (!arr.includes(id)) {
    arr.push(id);
    sessionStorage.setItem("seenListings", JSON.stringify(arr));
  }
}
