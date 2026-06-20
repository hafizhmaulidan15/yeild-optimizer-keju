'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore, CheeseType } from '@/lib/store';
import { calculatePredict, getRendemenStatus } from '@/lib/kalkulasi';
import { format } from 'date-fns';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

function InputBatchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const addBatch = useStore(state => state.addBatch);
  
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [cheeseType, setCheeseType] = useState<CheeseType>('Mozzarella');
  const [volumeL, setVolumeL] = useState<number | ''>('');
  const [tsPct, setTsPct] = useState<number | ''>('');
  const [fatPct, setFatPct] = useState<number | ''>('');
  const [proteinPct, setProteinPct] = useState<number | ''>('');
  const [tempC, setTempC] = useState<number | ''>('');
  const [timeMin, setTimeMin] = useState<number | ''>('');
  const [pH, setPH] = useState<number | ''>('');
  const [weightKg, setWeightKg] = useState<number | ''>('');
  const [pcsCount, setPcsCount] = useState<number | ''>('');
  const [weightPerPcs, setWeightPerPcs] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [showOptional, setShowOptional] = useState(false);
  
  const [toast, setToast] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const vol = searchParams.get('volume');
    const ts = searchParams.get('ts');
    const fat = searchParams.get('fat');
    if (vol) setVolumeL(Number(vol));
    if (ts) setTsPct(Number(ts));
    if (fat) {
      setFatPct(Number(fat));
      setShowOptional(true);
    }
  }, [searchParams]);

  const predict = useMemo(() => {
    if (typeof volumeL === 'number' && typeof tsPct === 'number' && volumeL > 0 && tsPct > 0) {
      return calculatePredict(tsPct, volumeL);
    }
    return null;
  }, [volumeL, tsPct]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (tempC !== '' && (tempC < 20 || tempC > 45)) errs.tempC = 'Range: 20-45°C';
    if (timeMin !== '' && (timeMin < 10 || timeMin > 120)) errs.timeMin = 'Range: 10-120 menit';
    if (pH !== '' && (pH < 4 || pH > 7)) errs.pH = 'Range: 4.0-7.0';
    if (fatPct !== '' && (fatPct < 0 || fatPct > 15)) errs.fatPct = 'Range: 0-15%';
    if (proteinPct !== '' && (proteinPct < 0 || proteinPct > 10)) errs.proteinPct = 'Range: 0-10%';
    if (volumeL !== '' && (volumeL < 1 || volumeL > 2000)) errs.volumeL = 'Range: 1-2000 L';
    if (tsPct !== '' && (tsPct < 5 || tsPct > 25)) errs.tsPct = 'Range: 5-25%';
    if (weightKg !== '' && weightKg < 0) errs.weightKg = 'Tidak boleh negatif';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof volumeL !== 'number' || typeof tsPct !== 'number' || volumeL <= 0 || tsPct <= 0) return;
    if (!validate()) return;
    
    addBatch({
      date,
      cheeseType,
      volumeL,
      tsPct,
      fatPct: fatPct === '' ? undefined : fatPct,
      proteinPct: proteinPct === '' ? undefined : proteinPct,
      tempC: tempC === '' ? undefined : tempC,
      timeMin: timeMin === '' ? undefined : timeMin,
      pH: pH === '' ? undefined : pH,
      weightKg: weightKg === '' ? undefined : weightKg,
      pcsCount: pcsCount === '' ? undefined : pcsCount,
      weightPerPcs: weightPerPcs === '' ? undefined : weightPerPcs,
      notes,
    });
    
    setToast('Batch berhasil disimpan!');
    setTimeout(() => {
      router.push('/riwayat');
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-white">Input Batch Baru</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identifikasi */}
        <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Tanggal Produksi</label>
            <input 
              type="date" 
              required
              max={format(new Date(), 'yyyy-MM-dd')}
              value={date}
              onChange={e => setDate(e.target.value)}
              style={{ colorScheme: 'dark' }}
              className="w-full h-11 px-3 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Jenis Keju</label>
            <select 
              className="w-full h-11 px-3 py-2 bg-[#1C1C22] border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              value={cheeseType}
              onChange={e => setCheeseType(e.target.value as CheeseType)}
            >
              <option value="Mozzarella">Mozzarella</option>
              <option value="Cottage">Cottage</option>
              <option value="Cheddar">Cheddar</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
        </div>

        {/* Data Susu */}
        <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl space-y-4">
          <h2 className="text-sm font-bold text-white mb-2 uppercase tracking-wider">Data Susu</h2>
          
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Volume Susu (L)</label>
            <input 
              type="number" 
              required min="1" max="2000" step="0.1"
              value={volumeL}
              onChange={e => setVolumeL(e.target.value === '' ? '' : Number(e.target.value))}
              onBlur={validate}
              placeholder="Contoh: 500"
              className={`w-full h-11 px-3 py-2 bg-white/5 border text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600 ${errors.volumeL ? 'border-red-500' : 'border-white/10'}`}
            />
            {errors.volumeL && <p className="text-xs text-red-400 mt-1">{errors.volumeL}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Total Solids / TS (%)</label>
            <input 
              type="number" 
              required min="5" max="25" step="0.01"
              value={tsPct}
              onChange={e => setTsPct(e.target.value === '' ? '' : Number(e.target.value))}
              onBlur={validate}
              placeholder="Contoh: 12.5"
              className={`w-full h-11 px-3 py-2 bg-white/5 border text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600 ${errors.tsPct ? 'border-red-500' : 'border-white/10'}`}
            />
            {errors.tsPct && <p className="text-xs text-red-400 mt-1">{errors.tsPct}</p>}
          </div>

          {predict && (
            <div className="mt-4 p-5 border border-indigo-500/20 bg-indigo-500/10 rounded-xl text-center">
              <p className="text-sm text-indigo-400 font-bold mb-1 tracking-widest uppercase">🔮 Prediksi Yield</p>
              <p className="text-3xl font-light text-white mb-1">{predict.yieldPredict} <span className="text-lg">kg</span></p>
              <p className="text-sm text-indigo-300 opacity-80">Rendemen: {predict.rendemenPredict}%</p>
              <p className="text-xs text-indigo-400/50 mt-2">Range: {(predict.yieldPredict * 0.85).toFixed(1)} - {(predict.yieldPredict * 1.15).toFixed(1)} kg</p>
            </div>
          )}

          <div>
            <button 
              type="button" 
              onClick={() => setShowOptional(!showOptional)}
              className="text-indigo-400 text-sm font-medium hover:text-indigo-300 transition-colors text-left w-full mt-2"
            >
              {showOptional ? 'Sembunyikan Parameter Opsional' : '▼ Parameter Proses & Komposisi (Opsional)'}
            </button>
            
            {showOptional && (
              <div className="space-y-4 mt-4 bg-white/5 border border-white/5 p-4 rounded-xl">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Fat (%)</label>
                    <input 
                      type="number" min="0" max="15" step="0.1"
                      value={fatPct}
                      onChange={e => setFatPct(e.target.value === '' ? '' : Number(e.target.value))}
                      onBlur={validate}
                      className={`w-full h-10 px-3 py-2 bg-[#1C1C22] border text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${errors.fatPct ? 'border-red-500' : 'border-white/10'}`}
                    />
                    {errors.fatPct && <p className="text-xs text-red-400 mt-1">{errors.fatPct}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Protein (%)</label>
                    <input 
                      type="number" min="0" max="10" step="0.1"
                      value={proteinPct}
                      onChange={e => setProteinPct(e.target.value === '' ? '' : Number(e.target.value))}
                      onBlur={validate}
                      className={`w-full h-10 px-3 py-2 bg-[#1C1C22] border text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${errors.proteinPct ? 'border-red-500' : 'border-white/10'}`}
                    />
                    {errors.proteinPct && <p className="text-xs text-red-400 mt-1">{errors.proteinPct}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Suhu Koagulasi (°C)</label>
                    <input 
                      type="number" min="20" max="45" step="0.1"
                      value={tempC}
                      onChange={e => setTempC(e.target.value === '' ? '' : Number(e.target.value))}
                      onBlur={validate}
                      className={`w-full h-10 px-3 py-2 bg-[#1C1C22] border text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${errors.tempC ? 'border-red-500' : 'border-white/10'}`}
                    />
                    {errors.tempC && <p className="text-xs text-red-400 mt-1">{errors.tempC}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Waktu Koagulasi (menit)</label>
                    <input 
                      type="number" min="10" max="120" step="1"
                      value={timeMin}
                      onChange={e => setTimeMin(e.target.value === '' ? '' : Number(e.target.value))}
                      onBlur={validate}
                      className={`w-full h-10 px-3 py-2 bg-[#1C1C22] border text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${errors.timeMin ? 'border-red-500' : 'border-white/10'}`}
                    />
                    {errors.timeMin && <p className="text-xs text-red-400 mt-1">{errors.timeMin}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">pH saat Curd Dipotong</label>
                    <input 
                      type="number" min="4" max="7" step="0.01"
                      value={pH}
                      onChange={e => setPH(e.target.value === '' ? '' : Number(e.target.value))}
                      onBlur={validate}
                      className={`w-full h-10 px-3 py-2 bg-[#1C1C22] border text-white rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${errors.pH ? 'border-red-500' : 'border-white/10'}`}
                    />
                    {errors.pH && <p className="text-xs text-red-400 mt-1">{errors.pH}</p>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hasil Produksi */}
        <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl space-y-4">
          <div className="flex justify-between items-end mb-2">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Hasil Produksi</h2>
            <span className="text-xs text-slate-500 italic">Bisa diisi nanti</span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Berat Keju Real (kg)</label>
              <input 
                type="number" min="0" step="0.01"
                value={weightKg}
                onChange={e => setWeightKg(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Kosongkan jika belum jadi"
                className="w-full h-11 px-3 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Jumlah Pcs</label>
              <input 
                type="number" min="0" step="1"
                value={pcsCount}
                onChange={e => setPcsCount(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Contoh: 24"
                className="w-full h-11 px-3 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Berat per Pcs (kg)</label>
              <input 
                type="number" min="0" step="0.01"
                value={weightPerPcs}
                onChange={e => setWeightPerPcs(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="Contoh: 2.0"
                className="w-full h-11 px-3 py-2 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 placeholder-slate-600"
              />
            </div>
          </div>

          {weightKg !== '' && typeof weightKg === 'number' && typeof volumeL === 'number' && volumeL > 0 && (
             <div className="p-4 bg-white/5 rounded-xl text-sm border border-white/10 grid grid-cols-2 gap-4 mt-4">
               <div>
                 <p className="text-slate-400 mb-1 font-medium">Rendemen Real</p>
                 <p className="text-xl font-light text-white">{((weightKg / volumeL)*100).toFixed(2)}%</p>
               </div>
               {predict && (
                 <div>
                   <p className="text-slate-400 mb-1 font-medium">Selisih vs Prediksi</p>
                   <p className={cn("text-xl font-bold", (weightKg - predict.yieldPredict) >= 0 ? "text-emerald-400" : "text-red-400")}>
                     {(weightKg - predict.yieldPredict) > 0 ? '+' : ''}{(weightKg - predict.yieldPredict).toFixed(2)} kg
                   </p>
                 </div>
               )}
             </div>
          )}

          <div className="pt-2">
            <label className="block text-sm font-medium text-slate-400 mb-1">Catatan</label>
            <textarea 
              rows={3}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Suhu, kondisi susu, dsb..."
              className="w-full px-3 py-3 bg-white/5 border border-white/10 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none placeholder-slate-600"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2 pb-8">
          <button 
            type="submit" 
            className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
          >
            Simpan Batch
          </button>
        </div>
      </form>

      {/* Toast Overlay */}
      {toast && (
        <div className="fixed top-6 inset-x-0 flex justify-center z-[100]">
          <div className="bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md text-emerald-400 px-6 py-3 rounded-full shadow-lg shadow-emerald-500/5 flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
            <CheckCircle2 className="w-5 h-5" strokeWidth={2.5} />
            <span className="font-semibold text-sm">{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InputBatchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-neutral-500">Memuat...</div>}>
      <InputBatchForm />
    </Suspense>
  )
}

