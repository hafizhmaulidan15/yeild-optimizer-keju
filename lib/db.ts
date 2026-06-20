import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data', 'yield.db');

let db: Database.Database;

export function getDb() {
  if (!db) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS batches (
      id              TEXT PRIMARY KEY,
      batch_number    INTEGER NOT NULL,
      created_at      TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
      production_date TEXT NOT NULL,
      cheese_type     TEXT NOT NULL,
      notes           TEXT,
      milk_volume_L       REAL NOT NULL,
      total_solids_pct    REAL NOT NULL,
      fat_pct             REAL,
      protein_pct         REAL,
      coagulation_temp_C  REAL,
      coagulation_time_min INTEGER,
      curd_cut_pH         REAL,
      cheese_weight_kg    REAL,
      cheese_pcs_count    INTEGER,
      cheese_weight_per_pcs REAL,
      yield_real_kg       REAL,
      yield_predicted_kg  REAL,
      rendemen_real_pct   REAL,
      rendemen_pred_pct   REAL,
      yield_diff_kg       REAL
    );
    CREATE TABLE IF NOT EXISTS ml_models (
      id           TEXT PRIMARY KEY,
      created_at   TEXT NOT NULL DEFAULT (datetime('now')),
      coefficients TEXT,
      trained_on   INTEGER,
      rmse         REAL,
      r_squared    REAL,
      is_active    INTEGER DEFAULT 0
    );
  `);
}

export function seedIfEmpty() {
  const db = getDb();
  const count = db.prepare('SELECT COUNT(*) as c FROM batches').get() as { c: number };
  if (count.c > 0) return;

  const seedData = [
    { bn: 1, pd: '2026-06-18', ct: 'Mozzarella', vol: 500, ts: 12.5, fat: 3.8, prot: 3.2, cw: 48, notes: 'Susu segar dari sumber baru, kualitas bagus' },
    { bn: 2, pd: '2026-06-17', ct: 'Cottage', vol: 300, ts: 11.0, cw: 20 },
    { bn: 3, pd: '2026-06-15', ct: 'Cheddar', vol: 800, ts: 13.2, fat: 4.1, cw: 82 },
    { bn: 4, pd: '2026-06-12', ct: 'Mozzarella', vol: 450, ts: 11.8, cw: 35 },
    { bn: 5, pd: '2026-06-10', ct: 'Cottage', vol: 250, ts: 10.5, cw: 16 },
  ];

  const insert = db.prepare(`
    INSERT INTO batches (id, batch_number, production_date, cheese_type, milk_volume_L, total_solids_pct, fat_pct, protein_pct, cheese_weight_kg, notes, yield_real_kg, yield_predicted_kg, rendemen_pred_pct, rendemen_real_pct, yield_diff_kg)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction(() => {
    for (const s of seedData) {
      const rendPred = Number((s.ts * 0.65).toFixed(2));
      const yieldPred = Number(((s.vol * rendPred) / 100).toFixed(2));
      let yieldReal: number | null = null, rendReal: number | null = null, diff: number | null = null;
      if (s.cw) {
        yieldReal = s.cw;
        rendReal = Number(((s.cw / s.vol) * 100).toFixed(2));
        diff = Number((yieldReal - yieldPred).toFixed(2));
      }
      insert.run(
        crypto.randomUUID(), s.bn, s.pd, s.ct, s.vol, s.ts,
        s.fat ?? null, s.prot ?? null,
        s.cw ?? null, s.notes ?? null,
        yieldReal, yieldPred, rendPred, rendReal, diff
      );
    }
  });
  insertMany();
}
