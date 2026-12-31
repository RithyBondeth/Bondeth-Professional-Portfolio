export function measureRanking(order: number[], relevant: number[], k: number) {
  const hits = order.slice(0, k).filter((i) => relevant.includes(i)).length;
  const first = order.findIndex((i) => relevant.includes(i));
  return {
    precision: hits / Math.min(order.length, k),
    recall: hits / relevant.length,
    rr: first === -1 ? 0 : 1 / (1 + first),
  };
}
function cosine(a: number[], b: number[]) {
  const denom = Math.hypot(...a) * Math.hypot(...b);
  if (!denom) throw Error("empty");
  return Math.min(
    1,
    Math.max(0, a.reduce((n, x, i) => n + x * b[i], 0) / denom),
  );
}
export function vectorScores(vectors: number[][], length: number) {
  if (
    !Array.isArray(vectors) ||
    vectors.length !== length + 1 ||
    vectors.some(
      (v) => !Array.isArray(v) || v.length !== 384 || !v.every(Number.isFinite),
    )
  )
    throw Error("vectors");
  const [query, ...rows] = vectors;
  const groups: number[] = [];
  let count = 0;
  rows.forEach((row, i) => {
    let nearest = -1,
      best = 0.85;
    for (let j = 0; j < i; j++) {
      const score = cosine(row, rows[j]);
      if (score > best) {
        nearest = j;
        best = score;
      }
    }
    groups.push(nearest === -1 ? ++count : groups[nearest]);
  });
  return { scores: rows.map((row) => cosine(query, row)), groups };
}
