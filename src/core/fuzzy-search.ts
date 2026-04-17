const normalize = (value: string): string => value.trim().toLowerCase();

const levenshtein = (a: string, b: string): number => {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = new Array<number>(rows * cols).fill(0);

  const index = (row: number, col: number): number => row * cols + col;

  for (let row = 0; row < rows; row += 1) {
    dp[index(row, 0)] = row;
  }

  for (let col = 0; col < cols; col += 1) {
    dp[index(0, col)] = col;
  }

  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      const cost = a[row - 1] === b[col - 1] ? 0 : 1;
      const deletion = (dp[index(row - 1, col)] ?? 0) + 1;
      const insertion = (dp[index(row, col - 1)] ?? 0) + 1;
      const substitution = (dp[index(row - 1, col - 1)] ?? 0) + cost;
      dp[index(row, col)] = Math.min(deletion, insertion, substitution);
    }
  }

  return dp[index(rows - 1, cols - 1)] ?? 0;
};

export const fuzzyScore = (query: string, candidate: string): number => {
  const normalizedQuery = normalize(query);
  const normalizedCandidate = normalize(candidate);

  if (!normalizedQuery || !normalizedCandidate) {
    return 0;
  }

  if (normalizedCandidate.includes(normalizedQuery)) {
    return 1;
  }

  const distance = levenshtein(normalizedQuery, normalizedCandidate);
  const maxLength = Math.max(normalizedQuery.length, normalizedCandidate.length);
  return maxLength === 0 ? 0 : 1 - distance / maxLength;
};

export const fuzzyFilter = <T>(
  query: string,
  items: readonly T[],
  mapper: (item: T) => string,
  threshold: number,
  limit: number,
): readonly T[] =>
  items
    .map((item) => ({ item, score: fuzzyScore(query, mapper(item)) }))
    .filter((entry) => entry.score >= threshold)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map((entry) => entry.item);
