'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { calculatePredict, getRendemenStatus } from '@/lib/kalkulasi';
import { cn } from '@/lib/utils';
import { useStore } from '@/lib/store';

export default function PrediksiPage() {
  const router = useRouter();
  const batches = useStore((state) => state.batches);
  
  const [volumeL, setVolumeL] = useState<number | ''>('');
  const [tsPct, setTsPct] = useState<number | ''>('');
  const [fatPct, setFatPct] = useState<number | ''>('');

  const predict = useMemo(() => {
    if (typeof volumeL === 'number' && typeof tsPct === 'number' && volumeL > 0 && tsPct > 0) {
      return calculatePredict(tsPct, volumeL);
    }
    return null;
  }, [volumeL, tsPct]);

  const avgRendemenAll = useMemo(() => {
    const valid = batches.filter(b => b.yieldRealKg);
    if (valid.length === 0) return 0;
    const totalMilk = valid.reduce((sum, b) => sum + b.volumeL, 0);
    const totalCheese = valid.reduce((sum, b) => sum + (b.yieldRealKg || 0), 0);
    return (totalCheese / totalMilk) * 100;
  }, [batches]);

  const handleSimpanSebagaiBatchBaru = () => {
    // In a real app we might pass this state via query parameters or a temporary store state
    // For now we'll just navigate to the input page, ideally prefilling it. 
    // We can just rely on the user to retype or we can add a simple query param.
    if (!volumeL || !tsPct) return;
    router.push(`/input?volume=${volumeL}&ts=${tsPct}&fat=${fatPct}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-white">Kalkulator Prediksi Yield</h1>
      
      <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Volume Susu (L)</label>
          <input 
            type="number" 
            min="1" step="0.1"
            value={volumeL}
            onChange={e => setVolumeL(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="Contoh: 500"
            className="w-full h-11 px-3 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Total Solids / TS (%)</label>
          <input 
            type="number" 
            min="1" step="0.01"
            value={tsPct}
            onChange={e => setTsPct(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="Contoh: 12.5"
            className="w-full h-11 px-3 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Fat (%) — Opsional</label>
          <input 
            type="number" 
            min="0" step="0.1"
            value={fatPct}
            onChange={e => setFatPct(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="Contoh: 3.8"
            className="w-full h-11 px-3 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600"
          />
        </div>
      </div>

      {!predict && (
        <div className="text-center py-12 bg-[#16161A] rounded-2xl border border-white/5">
          <p className="text-4xl mb-3">🔮</p>
          <p className="text-slate-500">Masukkan Volume Susu dan TS untuk melihat prediksi yield.</p>
          <p className="text-xs text-slate-600 mt-2">Rumus: Rendemen = TS × 0.65 (metode empiris)</p>
        </div>
      )}

      {predict && typeof volumeL === 'number' && typeof tsPct === 'number' && (
        <div className="bg-[#16161A] border border-indigo-500/20 p-6 rounded-2xl shadow-xl shadow-indigo-500/5 space-y-6">
          <div className="text-center">
            <p className="text-xs font-bold text-indigo-400 mb-2 uppercase tracking-widest">🎯 Prediksi Yield</p>
            <p className="text-5xl font-light text-white mb-2">{predict.yieldPredict} <span className="text-2xl text-slate-400">kg</span></p>
            <div className="inline-flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10">
              <span className="text-xs text-slate-500">Rentang Keyakinan (±15%):</span>
              <span className="text-sm font-semibold text-slate-200">{(predict.yieldPredict * 0.85).toFixed(1)} – {(predict.yieldPredict * 1.15).toFixed(1)} kg</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 justify-center">
            <div className="text-center border-r border-white/10 pr-6">
              <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider font-semibold">Rendemen</p>
              <p className="font-semibold text-white text-lg">{predict.rendemenPredict}%</p>
            </div>
            <div className="text-center pl-4">
              <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider font-semibold">Kategori</p>
              <span className={cn(
                "px-3 py-1 rounded-full text-[10px] font-bold border",
                getRendemenStatus(predict.rendemenPredict) === 'tinggi' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                getRendemenStatus(predict.rendemenPredict) === 'normal' ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                "bg-red-500/10 text-red-500 border-red-500/20"
              )}>
                {getRendemenStatus(predict.rendemenPredict).toUpperCase()}
              </span>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <span className="text-indigo-400">💡</span> Rekomendasi
            </h3>
            <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-3 mb-4">
              <p className="text-xs text-indigo-400 font-medium">Metode: Empirical Formula (TS × 0.65) {batches.filter(b => b.yieldRealKg).length >= 15 ? '✓ Upgrade ke Linear Regression aktif' : `— ${15 - batches.filter(b => b.yieldRealKg).length} batch lagi untuk ML`}</p>
            </div>
            <ul className="text-sm text-slate-400 space-y-3 list-disc pl-5">
              <li>
                Jika TS dinaikkan 1%, yield diperkirakan naik <strong className="text-white font-medium">{((volumeL * 0.65) / 100).toFixed(2)} kg</strong>.
              </li>
              {avgRendemenAll > 0 && (
                <li>
                  Rendemen prediksi (<span className="text-white">{predict.rendemenPredict}%</span>) berada 
                  {predict.rendemenPredict >= avgRendemenAll ? <span className="text-emerald-400"> di atas </span> : <span className="text-red-400"> di bawah </span>} rata-rata 
                  historis ({avgRendemenAll.toFixed(1)}%). 
                  {predict.rendemenPredict < avgRendemenAll && " Perhatikan kualitas susu atau proses."}
                </li>
              )}
              <li className="list-none text-xs text-slate-600 pt-2 border-t border-white/5">
                ⓘ Prediksi menggunakan rumus empiris awal. Setelah 15+ batch, sistem otomatis beralih ke model regresi linear untuk akurasi lebih tinggi.
              </li>
            </ul>
          </div>
          
          <button 
            onClick={handleSimpanSebagaiBatchBaru}
            className="w-full h-12 bg-white/5 border border-white/10 text-white hover:bg-white/10 font-medium rounded-xl text-sm transition-colors"
          >
            Simpan sebagai Batch Baru →
          </button>
        </div>
      )}
    </div>
  );
}
