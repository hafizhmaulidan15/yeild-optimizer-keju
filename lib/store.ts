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
  
  // Computations
  yieldPredictKg: number;
  rendemenPredictPct: number;
  yieldRealKg?: number;
  rendemenRealPct?: number;
  diffKg?: number;
}

interface AppState {
  batches: Batch[];
  addBatch: (batch: Omit<Batch, 'id' | 'batchNumber' | 'yieldPredictKg' | 'rendemenPredictPct'>) => void;
  updateBatch: (id: string, updates: Partial<Batch>) => void;
}

export const useStore = create<AppState>()(persist((set) => ({
  batches: [
    {
      id: 'mock-1',
      batchNumber: 1,
      date: '2026-06-18',
      cheeseType: 'Mozzarella',
      volumeL: 500,
      tsPct: 12.5,
      fatPct: 3.8,
      proteinPct: 3.2,
      weightKg: 48,
      yieldPredictKg: 40.63,
      rendemenPredictPct: 8.13,
      yieldRealKg: 48,
      rendemenRealPct: 9.6,
      diffKg: 7.37,
      notes: "Susu segar dari sumber baru, kualitas bagus"
    },
    {
      id: 'mock-2',
      batchNumber: 2,
      date: '2026-06-17',
      cheeseType: 'Cottage',
      volumeL: 300,
      tsPct: 11.0,
      weightKg: 20,
      yieldPredictKg: 21.45,
      rendemenPredictPct: 7.15,
      yieldRealKg: 20,
      rendemenRealPct: 6.67,
      diffKg: -1.45,
    },
    {
      id: 'mock-3',
      batchNumber: 3,
      date: '2026-06-15',
      cheeseType: 'Cheddar',
      volumeL: 800,
      tsPct: 13.2,
      fatPct: 4.1,
      weightKg: 82,
      yieldPredictKg: 68.64,
      rendemenPredictPct: 8.58,
      yieldRealKg: 82,
      rendemenRealPct: 10.25,
      diffKg: 13.36,
    },
    {
      id: 'mock-4',
      batchNumber: 4,
      date: '2026-06-12',
      cheeseType: 'Mozzarella',
      volumeL: 450,
      tsPct: 11.8,
      weightKg: 35,
      yieldPredictKg: 34.52,
      rendemenPredictPct: 7.67,
      yieldRealKg: 35,
      rendemenRealPct: 7.78,
      diffKg: 0.48,
    },
    {
      id: 'mock-5',
      batchNumber: 5,
      date: '2026-06-10',
      cheeseType: 'Cottage',
      volumeL: 250,
      tsPct: 10.5,
      weightKg: 16,
      yieldPredictKg: 17.06,
      rendemenPredictPct: 6.83,
      yieldRealKg: 16,
      rendemenRealPct: 6.4,
      diffKg: -1.06,
    },
  ],
  addBatch: (batch) => set((state) => {
    const calcP = calculatePredict(batch.tsPct, batch.volumeL);
    
    let yieldRealKg, rendemenRealPct, diffKg;
    if (batch.weightKg) {
      const calcR = calculateReal(batch.weightKg, batch.volumeL);
      const calcD = calculateDiff(batch.weightKg, calcP.yieldPredict);
      yieldRealKg = batch.weightKg;
      rendemenRealPct = calcR.rendemenReal;
      diffKg = calcD.diffKg;
    }
    
    const newBatch: Batch = {
      ...batch,
      id: crypto.randomUUID(),
      batchNumber: state.batches.length > 0 ? Math.max(...state.batches.map(b => b.batchNumber)) + 1 : 1,
      yieldPredictKg: calcP.yieldPredict,
      rendemenPredictPct: calcP.rendemenPredict,
      yieldRealKg,
      rendemenRealPct,
      diffKg,
    };
    return { batches: [newBatch, ...state.batches] };
  }),
  updateBatch: (id, updates) => set((state) => {
    return {
      batches: state.batches.map(b => {
        if (b.id !== id) return b;
        const updated = { ...b, ...updates };
        
        // Recalculate
        const calcP = calculatePredict(updated.tsPct, updated.volumeL);
        updated.yieldPredictKg = calcP.yieldPredict;
        updated.rendemenPredictPct = calcP.rendemenPredict;
        
        if (updated.weightKg) {
          const calcR = calculateReal(updated.weightKg, updated.volumeL);
          const calcD = calculateDiff(updated.weightKg, calcP.yieldPredict);
          updated.yieldRealKg = updated.weightKg;
          updated.rendemenRealPct = calcR.rendemenReal;
          updated.diffKg = calcD.diffKg;
        }
        
        return updated;
      })
    };
  })
}), {
  name: 'yield-optimizer-storage'
}));
