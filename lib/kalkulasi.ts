export function calculatePredict(ts: number, volume: number) {
  const rendemenPredict = ts * 0.65;
  const yieldPredict = (volume * rendemenPredict) / 100;
  
  return {
    rendemenPredict: Number(rendemenPredict.toFixed(2)),
    yieldPredict: Number(yieldPredict.toFixed(2)),
  };
}

export function calculateReal(weight: number, volume: number) {
  const rendemenReal = (weight / volume) * 100;
  return {
    rendemenReal: Number(rendemenReal.toFixed(2)),
  };
}

export function getRendemenStatus(rendemen: number) {
  if (rendemen < 8) return "rendah";
  if (rendemen >= 8 && rendemen < 10) return "normal";
  return "tinggi";
}

export function calculateDiff(yieldReal: number, yieldPredict: number) {
  const diffKg = yieldReal - yieldPredict;
  const diffPct = yieldPredict > 0 ? (diffKg / yieldPredict) * 100 : 0;
  return {
    diffKg: Number(diffKg.toFixed(2)),
    diffPct: Number(diffPct.toFixed(2)),
  };
}
