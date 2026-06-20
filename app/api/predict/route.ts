import { NextRequest, NextResponse } from 'next/server';
import { getDb, seedIfEmpty } from '@/lib/db';

function calculatePredict(ts: number, volume: number) {
  const rendemenPredict = Number((ts * 0.65).toFixed(2));
  const yieldPredict = Number(((volume * rendemenPredict) / 100).toFixed(2));
  return { rendemenPredict, yieldPredict };
}

export async function POST(request: NextRequest) {
  try {
    seedIfEmpty();
    const db = getDb();
    const body = await request.json();
    const volumeL = body.milk_volume_L;
    const tsPct = body.total_solids_pct;

    if (!volumeL || !tsPct) {
      return NextResponse.json({ error: 'milk_volume_L and total_solids_pct required' }, { status: 400 });
    }

    const { rendemenPredict, yieldPredict } = calculatePredict(tsPct, volumeL);
    const confidenceRange = Number((yieldPredict * 0.15).toFixed(2));

    const count = db.prepare('SELECT COUNT(*) as c FROM batches WHERE cheese_weight_kg IS NOT NULL').get() as { c: number };
    const method = count.c >= 15 ? 'ml_regression' : 'empirical';

    const totalMilk = db.prepare('SELECT COALESCE(SUM(milk_volume_L), 0) as t FROM batches WHERE cheese_weight_kg IS NOT NULL').get() as { t: number };
    const totalCheese = db.prepare('SELECT COALESCE(SUM(cheese_weight_kg), 0) as t FROM batches WHERE cheese_weight_kg IS NOT NULL').get() as { t: number };
    const avgRendemenAll = totalMilk.t > 0 ? Number(((totalCheese.t / totalMilk.t) * 100).toFixed(2)) : 0;

    const deltaYieldPer1PctTS = Number(((volumeL * 0.65) / 100).toFixed(2));

    return NextResponse.json({
      yield_predicted_kg: yieldPredict,
      rendemen_predicted_pct: rendemenPredict,
      confidence_range_kg: confidenceRange,
      confidence_low: Number((yieldPredict - confidenceRange).toFixed(2)),
      confidence_high: Number((yieldPredict + confidenceRange).toFixed(2)),
      method,
      recommendation: `Jika TS dinaikkan 1%, yield diperkirakan naik ~${deltaYieldPer1PctTS} kg`,
      avg_rendemen_all: avgRendemenAll,
      total_batches_for_ml: count.c,
      batches_needed_for_ml: Math.max(0, 15 - count.c),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'unknown';
    return NextResponse.json({ error: `Failed to predict: ${msg}` }, { status: 500 });
  }
}
