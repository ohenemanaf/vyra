export type DiffLineKind = 'same' | 'add' | 'remove';

export interface DiffLine {
  kind: DiffLineKind;
  text: string;
  oldLine?: number;
  newLine?: number;
}

export interface LineDiffResult {
  lines: DiffLine[];
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
}

export function computeLineDiff(beforeText: string, afterText: string): LineDiffResult {
  const a = beforeText.replace(/\r\n/g, '\n').split('\n');
  const b = afterText.replace(/\r\n/g, '\n').split('\n');

  // Guard against extreme matrix sizes (fast greedy fallback beyond 450 lines each)
  if (a.length * b.length > 200_000) {
    const lines: DiffLine[] = [];
    const maxLen = Math.max(a.length, b.length);
    let addedCount = 0;
    let removedCount = 0;
    let unchangedCount = 0;
    for (let i = 0; i < maxLen; i++) {
      const av = a[i];
      const bv = b[i];
      if (av === bv && av !== undefined) {
        lines.push({ kind: 'same', text: av, oldLine: i + 1, newLine: i + 1 });
        unchangedCount++;
      } else {
        if (av !== undefined) {
          lines.push({ kind: 'remove', text: av, oldLine: i + 1 });
          removedCount++;
        }
        if (bv !== undefined) {
          lines.push({ kind: 'add', text: bv, newLine: i + 1 });
          addedCount++;
        }
      }
    }
    return { lines, addedCount, removedCount, unchangedCount };
  }

  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      lines.push({ kind: 'same', text: a[i], oldLine: i + 1, newLine: j + 1 });
      unchangedCount++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ kind: 'remove', text: a[i], oldLine: i + 1 });
      removedCount++;
      i++;
    } else {
      lines.push({ kind: 'add', text: b[j], newLine: j + 1 });
      addedCount++;
      j++;
    }
  }

  while (i < m) {
    lines.push({ kind: 'remove', text: a[i], oldLine: i + 1 });
    removedCount++;
    i++;
  }
  while (j < n) {
    lines.push({ kind: 'add', text: b[j], newLine: j + 1 });
    addedCount++;
    j++;
  }

  return { lines, addedCount, removedCount, unchangedCount };
}
