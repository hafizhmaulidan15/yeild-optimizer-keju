import { NextRequest, NextResponse } from 'next/server';
import { getDb, seedIfEmpty } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    seedIfEmpty();
    const db = getDb();
    const { searchParams } = new URL(request.url);
    const cheeseType = searchParams.get('cheeseType');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let sql = 'SELECT * FROM batches';
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (cheeseType && cheeseType !== 'Semua') {
      conditions.push('cheese_type = ?');
      params.push(cheeseType);
    }
    if (startDate) {
      conditions.push('production_date >= ?');
      params.push(startDate);
    }
    if (endDate) {
      conditions.push('production_date <= ?');
      params.push(endDate);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY batch_number DESC';

    const rows = db.prepare(sql).all(...params);
    return NextResponse.json({ batches: rows });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch batches' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const db = getDb();
    const body = await request.json();

    const rendPred = Number((body.total_solids_pct * 0.65).toFixed(2));
    const yieldPred = Number(((body.milk_volume_L * rendPred) / 100).toFixed(2));

    let yieldReal: number | null = null;
    let rendReal: number | null = null;
    let diff: number | null = null;

    if (body.cheese_weight_kg != null) {
      yieldReal = body.cheese_weight_kg;
      rendReal = Number(((body.cheese_weight_kg / body.milk_volume_L) * 100).toFixed(2));
      diff = Number(((yieldReal as number) - yieldPred).toFixed(2));
    }

    const maxBn = db.prepare('SELECT COALESCE(MAX(batch_number), 0) + 1 as next FROM batches').get() as { next: number };
    const id = crypto.randomUUID();

    db.prepare(`
      INSERT INTO batches (id, batch_number, production_date, cheese_type, milk_volume_L, total_solids_pct, fat_pct, protein_pct, coagulation_temp_C, coagulation_time_min, curd_cut_pH, cheese_weight_kg, cheese_pcs_count, cheese_weight_per_pcs, notes, yield_real_kg, yield_predicted_kg, rendemen_pred_pct, rendemen_real_pct, yield_diff_kg)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, maxBn.next, body.production_date, body.cheese_type,
      body.milk_volume_L, body.total_solids_pct,
      body.fat_pct ?? null, body.protein_pct ?? null,
      body.coagulation_temp_C ?? null, body.coagulation_time_min ?? null, body.curd_cut_pH ?? null,
      body.cheese_weight_kg ?? null, body.cheese_pcs_count ?? null, body.cheese_weight_per_pcs ?? null,
      body.notes ?? null,
      yieldReal, yieldPred, rendPred, rendReal, diff
    );

    const batch = db.prepare('SELECT * FROM batches WHERE id = ?').get(id);
    return NextResponse.json({ batch }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create batch' }, { status: 500 });
  }
}
