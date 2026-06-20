import { NextRequest, NextResponse } from 'next/server';
import { getDb, seedIfEmpty } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    seedIfEmpty();
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const periodDays = searchParams.get('periodDays');

    let dateFilter = '';
    if (periodDays && periodDays !== '0') {
      dateFilter = `WHERE production_date >= date('now', '-${periodDays} days')`;
    }

    const stats = db.prepare(`
      SELECT
        COUNT(*) as total_batches,
        COALESCE(SUM(milk_volume_L), 0) as total_milk_L,
        COALESCE(SUM(cheese_weight_kg), 0) as total_cheese_kg,
        CASE WHEN SUM(milk_volume_L) > 0 THEN ROUND((COALESCE(SUM(cheese_weight_kg), 0) / SUM(milk_volume_L)) * 100, 2) ELSE 0 END as avg_rendemen_pct
      FROM batches ${dateFilter}
    `).get() as any;

    const trends = db.prepare(`
      SELECT batch_number as bn, production_date as date, cheese_weight_kg as real_kg, yield_predicted_kg as pred_kg, milk_volume_L as vol, total_solids_pct as ts
      FROM batches ${dateFilter} ORDER BY batch_number ASC
    `).all();

    const byType = db.prepare(`
      SELECT cheese_type, ROUND(AVG((cheese_weight_kg / milk_volume_L) * 100), 2) as avg_rendemen, COUNT(*) as count
      FROM batches WHERE cheese_weight_kg IS NOT NULL ${dateFilter ? 'AND production_date >= date(\'now\', \'-' + periodDays + ' days\')' : ''}
      GROUP BY cheese_type
    `).all();

    const scatter = db.prepare(`
      SELECT yield_predicted_kg as predict, cheese_weight_kg as real
      FROM batches WHERE cheese_weight_kg IS NOT NULL ${dateFilter}
    `).all();

    const best = db.prepare(`
      SELECT batch_number, cheese_type, cheese_weight_kg, milk_volume_L, ROUND((cheese_weight_kg / milk_volume_L) * 100, 2) as rendemen
      FROM batches WHERE cheese_weight_kg IS NOT NULL ${dateFilter} ORDER BY rendemen DESC LIMIT 1
    `).get() as any;

    const worst = db.prepare(`
      SELECT batch_number, cheese_type, cheese_weight_kg, milk_volume_L, ROUND((cheese_weight_kg / milk_volume_L) * 100, 2) as rendemen
      FROM batches WHERE cheese_weight_kg IS NOT NULL ${dateFilter} ORDER BY rendemen ASC LIMIT 1
    `).get() as any;

    return NextResponse.json({ ...stats, trends, byType, scatter, best, worst });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch dashboard' }, { status: 500 });
  }
}
