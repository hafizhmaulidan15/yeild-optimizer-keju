import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    const batch = db.prepare('SELECT * FROM batches WHERE id = ?').get(id);
    if (!batch) return NextResponse.json({ error: 'Batch not found' }, { status: 404 });
    return NextResponse.json({ batch });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch batch' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = getDb();
    const body = await request.json();
    const existing = db.prepare('SELECT * FROM batches WHERE id = ?').get(id) as any;
    if (!existing) return NextResponse.json({ error: 'Batch not found' }, { status: 404 });

    const milkVolume = body.milk_volume_L ?? existing.milk_volume_L;
    const tsPct = body.total_solids_pct ?? existing.total_solids_pct;
    const rendPred = Number((tsPct * 0.65).toFixed(2));
    const yieldPred = Number(((milkVolume * rendPred) / 100).toFixed(2));

    const cheeseWeight = body.cheese_weight_kg ?? existing.cheese_weight_kg;
    let yieldReal: number | null = cheeseWeight;
    let rendReal: number | null = null;
    let diff: number | null = null;
    if (cheeseWeight != null) {
      rendReal = Number(((cheeseWeight / milkVolume) * 100).toFixed(2));
      diff = Number(((cheeseWeight as number) - yieldPred).toFixed(2));
    }

    db.prepare(`
      UPDATE batches SET
        production_date = ?, cheese_type = ?, milk_volume_L = ?, total_solids_pct = ?,
        fat_pct = ?, protein_pct = ?, coagulation_temp_C = ?, coagulation_time_min = ?, curd_cut_pH = ?,
        cheese_weight_kg = ?, cheese_pcs_count = ?, cheese_weight_per_pcs = ?, notes = ?,
        yield_real_kg = ?, yield_predicted_kg = ?, rendemen_pred_pct = ?, rendemen_real_pct = ?, yield_diff_kg = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      body.production_date ?? existing.production_date,
      body.cheese_type ?? existing.cheese_type,
      body.milk_volume_L ?? existing.milk_volume_L,
      body.total_solids_pct ?? existing.total_solids_pct,
      body.fat_pct ?? existing.fat_pct,
      body.protein_pct ?? existing.protein_pct,
      body.coagulation_temp_C ?? existing.coagulation_temp_C,
      body.coagulation_time_min ?? existing.coagulation_time_min,
      body.curd_cut_pH ?? existing.curd_cut_pH,
      cheeseWeight,
      body.cheese_pcs_count ?? existing.cheese_pcs_count,
      body.cheese_weight_per_pcs ?? existing.cheese_weight_per_pcs,
      body.notes ?? existing.notes,
      yieldReal, yieldPred, rendPred, rendReal, diff,
      id
    );

    const batch = db.prepare('SELECT * FROM batches WHERE id = ?').get(id);
    return NextResponse.json({ batch });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update batch' }, { status: 500 });
  }
}
