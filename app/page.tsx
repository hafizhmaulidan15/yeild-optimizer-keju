'use client';

import { useStore } from '@/lib/store';
import {
  LineChart, Line, BarChart, Bar, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ZAxis
} from 'recharts';
import { useMemo, useState, useEffect } from 'react';
import { format, subDays, isAfter } from 'date-fns';

export default function DashboardPage() {
  const batches = useStore(state => state.batches);
  const [periodDays, setPeriodDays] = useState<number>(30);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true) }, []);

  const filteredBatches = useMemo(() => {
    if (periodDays === 0) return batches;
    const cutoffDate = subDays(new Date(), periodDays);
    return batches.filter(b => isAfter(new Date(b.date), cutoffDate));
  }, [batches, periodDays]);

  const stats = useMemo(() => {
    const totalBatches = filteredBatches.length;
    const totalMilk = filteredBatches.reduce((sum, b) => sum + b.volumeL, 0);
    const totalCheese = filteredBatches.reduce((sum, b) => sum + (b.yieldRealKg || 0), 0);
    const avgRendemen = totalBatches > 0 && totalMilk > 0 
      ? (totalCheese / totalMilk) * 100 
      : 0;
      
    return {
      totalBatches,
      totalMilk,
      totalCheese,
      avgRendemen: avgRendemen.toFixed(2)
    };
  }, [filteredBatches]);

  const trendData = useMemo(() => {
    return [...filteredBatches].reverse().map(b => ({
      name: `B${b.batchNumber}`,
      real: b.yieldRealKg || 0,
      predict: b.yieldPredictKg
    }));
  }, [filteredBatches]);

  const cheeseTypeData = useMemo(() => {
    const byType = filteredBatches.reduce((acc, b) => {
      if (!b.yieldRealKg) return acc;
      if (!acc[b.cheeseType]) {
        acc[b.cheeseType] = { totalRendemen: 0, count: 0 };
      }
      acc[b.cheeseType].totalRendemen += (b.yieldRealKg / b.volumeL) * 100;
      acc[b.cheeseType].count += 1;
      return acc;
    }, {} as Record<string, {totalRendemen: number, count: number}>);
    
    return Object.keys(byType).map(type => ({
      name: type,
      rendemen: Number((byType[type].totalRendemen / byType[type].count).toFixed(2))
    }));
  }, [filteredBatches]);
  
  const scatterData = useMemo(() => {
    return filteredBatches.filter(b => b.yieldRealKg).map(b => ({
      predict: b.yieldPredictKg,
      real: b.yieldRealKg
    }));
  }, [filteredBatches]);

  const bestBatch = useMemo(() => {
    const withRendemen = filteredBatches.filter(b => b.rendemenRealPct);
    if (withRendemen.length === 0) return null;
    return withRendemen.reduce((best, curr) => (curr.rendemenRealPct! > best.rendemenRealPct!) ? curr : best);
  }, [filteredBatches]);

  const worstBatch = useMemo(() => {
    const withRendemen = filteredBatches.filter(b => b.rendemenRealPct);
    if (withRendemen.length === 0) return null;
    return withRendemen.reduce((worst, curr) => (curr.rendemenRealPct! < worst.rendemenRealPct!) ? curr : worst);
  }, [filteredBatches]);

  if (filteredBatches.length === 0) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-white">Dasbor Utama</h1>
        </div>
        <div className="text-center py-24 bg-[#16161A] rounded-2xl border border-white/5">
          <p className="text-6xl mb-4">🧀</p>
          <h2 className="text-xl font-semibold text-white mb-2">Belum Ada Batch</h2>
          <p className="text-slate-500 mb-8 max-w-md mx-auto">Mulai catat batch pertamamu untuk melihat statistik dan tren yield produksi.</p>
          <a href="/input" className="inline-flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition-colors">
            Input Batch Pertama
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Dasbor Utama</h1>
        <select 
          className="bg-[#16161A] border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 h-[44px]"
          value={periodDays}
          onChange={(e) => setPeriodDays(Number(e.target.value))}
        >
          <option value={7}>7 Hari Terakhir</option>
          <option value={30}>30 Hari Terakhir</option>
          <option value={0}>Semua Waktu</option>
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl">
          <div className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-4">Total Batch</div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-light text-white">{stats.totalBatches}</span>
          </div>
        </div>
        <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl">
          <div className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-4">Rata Rendemen</div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-light text-white">{stats.avgRendemen}%</span>
          </div>
        </div>
        <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl">
          <div className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-4">Total Susu</div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-light text-white">{stats.totalMilk.toLocaleString()}</span>
            <span className="text-slate-500 text-xs mb-1">Liter</span>
          </div>
        </div>
        <div className="bg-[#16161A] border border-white/5 p-6 rounded-2xl">
          <div className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-4">Total Keju</div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-light text-white">{stats.totalCheese.toLocaleString()}</span>
            <span className="text-slate-500 text-xs mb-1">kg</span>
          </div>
        </div>
      </div>

      {bestBatch && worstBatch && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-lg shrink-0">🏆</div>
            <div>
              <p className="text-xs text-emerald-400 font-bold uppercase tracking-widest mb-0.5">Rendemen Tertinggi</p>
              <p className="text-white font-semibold">#{bestBatch.batchNumber.toString().padStart(3, '0')} — {bestBatch.cheeseType}</p>
              <p className="text-sm text-slate-400">{bestBatch.rendemenRealPct}% rendemen ({bestBatch.yieldRealKg} kg dari {bestBatch.volumeL} L)</p>
            </div>
          </div>
          <div className="bg-red-500/5 border border-red-500/10 p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 text-lg shrink-0">⚠️</div>
            <div>
              <p className="text-xs text-red-400 font-bold uppercase tracking-widest mb-0.5">Rendemen Terendah</p>
              <p className="text-white font-semibold">#{worstBatch.batchNumber.toString().padStart(3, '0')} — {worstBatch.cheeseType}</p>
              <p className="text-sm text-slate-400">{worstBatch.rendemenRealPct}% rendemen ({worstBatch.yieldRealKg} kg dari {worstBatch.volumeL} L)</p>
            </div>
          </div>
        </div>
      )}

      {mounted && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#16161A] border border-white/5 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/5 bg-white/5">
              <h3 className="text-white font-medium">Yield Trend per Batch</h3>
            </div>
            <div className="p-6 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                  <XAxis dataKey="name" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0F0F12', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} itemStyle={{color: '#e2e8f0'}} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#94a3b8', paddingTop: '20px' }} />
                  <Line type="monotone" name="Real (kg)" dataKey="real" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
                  <Line type="monotone" name="Prediksi (kg)" dataKey="predict" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#16161A] border border-white/5 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-white/5 bg-white/5">
              <h3 className="text-white font-medium">Rendemen per Jenis Keju</h3>
            </div>
            <div className="p-6 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cheeseTypeData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
                  <XAxis type="number" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} unit="%" />
                  <YAxis dataKey="name" type="category" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.02)'}} contentStyle={{ backgroundColor: '#0F0F12', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }} itemStyle={{color: '#e2e8f0'}} />
                  <Bar dataKey="rendemen" name="Rendemen (%)" fill="#818cf8" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#16161A] border border-white/5 rounded-2xl overflow-hidden lg:col-span-2">
            <div className="p-6 border-b border-white/5 bg-white/5">
              <h3 className="text-white font-medium">Real vs Prediksi</h3>
            </div>
            <div className="p-6 h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" dataKey="predict" name="Prediksi" unit=" kg" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <YAxis type="number" dataKey="real" name="Real" unit=" kg" tick={{fontSize: 12, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <ZAxis type="number" range={[100, 100]} />
                  <Tooltip cursor={{ strokeDasharray: '3 3', stroke: '#cbd5e1' }} contentStyle={{ backgroundColor: '#0F0F12', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }} itemStyle={{color: '#e2e8f0'}} />
                  <Scatter name="Batch" data={scatterData} fill="#10b981" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
