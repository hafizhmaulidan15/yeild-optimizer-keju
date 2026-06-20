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
    if (conditions.length > 0) sql += ' WHERE ' + conditions.join(' AND ');
    sql += ' ORDER BY batch_number ASC';

    const rows = db.prepare(sql).all(...params) as any[];

    const headers = ['No. Batch', 'Tanggal', 'Jenis Keju', 'Volume (L)', 'TS (%)', 'Yield Prediksi (kg)', 'Rendemen Prediksi (%)', 'Yield Real (kg)', 'Rendemen Real (%)', 'Selisih (kg)', 'Catatan'];
    const csvRows = rows.map(r => [
      r.batch_number, r.production_date, r.cheese_type, r.milk_volume_L, r.total_solids_pct,
      r.yield_predicted_kg, r.rendemen_pred_pct,
      r.yield_real_kg ?? '', r.rendemen_real_pct ?? '', r.yield_diff_kg ?? '',
      r.notes ? `"${r.notes.replace(/"/g, '""')}"` : ''
    ]);

    const csv = [headers.join(','), ...csvRows.map(r => r.join(','))].join('\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="riwayat_batch_${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to export' }, { status: 500 });
  }
}
