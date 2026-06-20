import { create } from 'zustand';
import { persist } from 'zustand/middleware'
import { calculatePredict, calculateReal, calculateDiff } from './kalkulasi';

export type CheeseType = 'Mozzarella' | 'Cottage' | 'Cheddar' | 'Lainnya';

export interface Batch {
  id: string;
  batchNumber: number;
  date: string;
  cheeseType: CheeseType;
  volumeL: number;
  tsPct: number;
  fatPct?: number;
  proteinPct?: number;
  tempC?: number;
  timeMin?: number;
  pH?: number;
  weightKg?: number;
  pcsCount?: number;
  weightPerPcs?: number;
  notes?: string;
  yieldPredictKg: number;
  rendemenPredictPct: number;
  yieldRealKg?: number;
  rendemenRealPct?: number;
  diffKg?: number;
}

const API = {
  async list(params?: string) { const r = await fetch(`/api/batches${params || ''}`); const d = await r.json(); return d.batches; },
  async create(data: any) { const r = await fetch('/api/batches', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); const d = await r.json(); return d.batch; },
  async update(id: string, data: any) { const r = await fetch(`/api/batches/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); const d = await r.json(); return d.batch; },
};

function mapRow(row: any): Batch {
  const rendPred = Number((row.total_solids_pct * 0.65).toFixed(2));
  const yieldPred = Number(((row.milk_volume_L * rendPred) / 100).toFixed(2));
  return {
    id: row.id,
    batchNumber: row.batch_number,
    date: row.production_date,
    cheeseType: row.cheese_type as CheeseType,
    volumeL: row.milk_volume_L,
    tsPct: row.total_solids_pct,
    fatPct: row.fat_pct ?? undefined,
    proteinPct: row.protein_pct ?? undefined,
    tempC: row.coagulation_temp_C ?? undefined,
    timeMin: row.coagulation_time_min ?? undefined,
    pH: row.curd_cut_pH ?? undefined,
    weightKg: row.cheese_weight_kg ?? undefined,
    pcsCount: row.cheese_pcs_count ?? undefined,
    weightPerPcs: row.cheese_weight_per_pcs ?? undefined,
    notes: row.notes ?? undefined,
    yieldPredictKg: row.yield_predicted_kg ?? yieldPred,
    rendemenPredictPct: row.rendemen_pred_pct ?? rendPred,
    yieldRealKg: row.yield_real_kg ?? undefined,
    rendemenRealPct: row.rendemen_real_pct ?? undefined,
    diffKg: row.yield_diff_kg ?? undefined,
  };
}

interface AppState {
  batches: Batch[];
  loading: boolean;
  fetchBatches: () => Promise<void>;
  addBatch: (data: any) => Promise<void>;
  updateBatch: (id: string, data: any) => Promise<void>;
}

export const useStore = create<AppState>()(persist((set, get) => ({
  batches: [],
  loading: false,

  fetchBatches: async () => {
    set({ loading: true });
    try {
      const rows = await API.list();
      set({ batches: rows.map(mapRow), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addBatch: async (data) => {
    const payload: any = {
      production_date: data.date,
      cheese_type: data.cheeseType,
      milk_volume_L: data.volumeL,
      total_solids_pct: data.tsPct,
      fat_pct: data.fatPct ?? null,
      protein_pct: data.proteinPct ?? null,
      coagulation_temp_C: data.tempC ?? null,
      coagulation_time_min: data.timeMin ?? null,
      curd_cut_pH: data.pH ?? null,
      cheese_weight_kg: data.weightKg ?? null,
      cheese_pcs_count: data.pcsCount ?? null,
      cheese_weight_per_pcs: data.weightPerPcs ?? null,
      notes: data.notes ?? null,
    };
    await API.create(payload);
    await get().fetchBatches();
  },

  updateBatch: async (id, data) => {
    const payload: any = {};
    if (data.date !== undefined) payload.production_date = data.date;
    if (data.cheeseType !== undefined) payload.cheese_type = data.cheeseType;
    if (data.volumeL !== undefined) payload.milk_volume_L = data.volumeL;
    if (data.tsPct !== undefined) payload.total_solids_pct = data.tsPct;
    if (data.fatPct !== undefined) payload.fat_pct = data.fatPct ?? null;
    if (data.proteinPct !== undefined) payload.protein_pct = data.proteinPct ?? null;
    if (data.tempC !== undefined) payload.coagulation_temp_C = data.tempC ?? null;
    if (data.timeMin !== undefined) payload.coagulation_time_min = data.timeMin ?? null;
    if (data.pH !== undefined) payload.curd_cut_pH = data.pH ?? null;
    if (data.weightKg !== undefined) payload.cheese_weight_kg = data.weightKg ?? null;
    if (data.pcsCount !== undefined) payload.cheese_pcs_count = data.pcsCount ?? null;
    if (data.weightPerPcs !== undefined) payload.cheese_weight_per_pcs = data.weightPerPcs ?? null;
    if (data.notes !== undefined) payload.notes = data.notes ?? null;
    await API.update(id, payload);
    await get().fetchBatches();
  },
}), {
  name: 'yield-optimizer-storage',
  partialize: (state) => ({ batches: state.batches }),
}));
