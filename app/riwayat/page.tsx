'use client';

import { useState, useMemo } from 'react';
import { useStore, Batch } from '@/lib/store';
import { format, isWithinInterval, parseISO, startOfMonth } from 'date-fns';
import { ChevronRight, Search, Download, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getRendemenStatus } from '@/lib/kalkulasi';

export default function RiwayatPage() {
  const batches = useStore(state => state.batches);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Semua');
  const [dateRange, setDateRange] = useState<{start: string; end: string}>({
    start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd'),
  });
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredBatches = useMemo(() => {
    let result = batches;
    
    if (filterType !== 'Semua') {
      result = result.filter(b => b.cheeseType === filterType);
    }
    
    if (dateRange.start && dateRange.end) {
      result = result.filter(b => {
        const d = new Date(b.date);
        return d >= new Date(dateRange.start) && d <= new Date(dateRange.end);
      });
    }
    
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(b => 
        b.batchNumber.toString().includes(lower) || 
        b.cheeseType.toLowerCase().includes(lower) ||
        (b.notes && b.notes.toLowerCase().includes(lower))
      );
    }
    
    return result;
  }, [batches, searchTerm, filterType, dateRange]);

  const handleExportCSV = () => {
    if (filteredBatches.length === 0) return;
    
    const headers = ['No. Batch', 'Tanggal', 'Jenis Keju', 'Volume (L)', 'TS (%)', 'Yield Prediksi (kg)', 'Rendemen Prediksi (%)', 'Yield Real (kg)', 'Rendemen Real (%)', 'Selisih (kg)', 'Catatan'];
    
    const rows = filteredBatches.map(b => [
      b.batchNumber,
      b.date,
      b.cheeseType,
      b.volumeL,
      b.tsPct,
      b.yieldPredictKg,
      b.rendemenPredictPct,
      b.yieldRealKg || '',
      b.rendemenRealPct || '',
      b.diffKg || '',
      b.notes ? `"${b.notes.replace(/"/g, '""')}"` : ''
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(',') + "\n" 
        + rows.map(r => r.join(',')).join("\n");
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `riwayat_batch_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
    document.body.appendChild(link); // Required for FF
    link.click();
    link.remove();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white">Riwayat Batch</h1>
        <button 
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 text-slate-300 font-medium rounded-xl hover:bg-white/10 hover:text-white transition-colors text-sm"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Cari nomor batch atau tipe..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-2 bg-[#16161A] border border-white/5 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 h-12"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <button
              onClick={() => setShowDateFilter(!showDateFilter)}
              className="h-12 px-4 bg-[#16161A] border border-white/5 text-slate-300 rounded-xl flex items-center gap-2 hover:border-white/20 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span className="text-sm hidden sm:inline">Filter Tanggal</span>
            </button>
            {showDateFilter && (
              <div className="absolute right-0 top-14 z-50 bg-[#16161A] border border-white/10 rounded-2xl p-4 shadow-2xl flex gap-3">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Dari</label>
                  <input type="date" value={dateRange.start} onChange={e => setDateRange(prev => ({...prev, start: e.target.value}))} className="h-10 px-3 bg-[#1C1C22] border border-white/10 text-white rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">Sampai</label>
                  <input type="date" value={dateRange.end} onChange={e => setDateRange(prev => ({...prev, end: e.target.value}))} className="h-10 px-3 bg-[#1C1C22] border border-white/10 text-white rounded-lg text-sm" />
                </div>
              </div>
            )}
          </div>
          <select 
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="px-4 py-2 bg-[#16161A] border border-white/5 text-white rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 h-12"
          >
            <option value="Semua">Semua Jenis Keju</option>
            <option value="Mozzarella">Mozzarella</option>
            <option value="Cottage">Cottage</option>
            <option value="Cheddar">Cheddar</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredBatches.length === 0 ? (
          <div className="text-center py-16 bg-[#16161A] rounded-2xl border border-white/5">
            <p className="text-slate-500">Tidak ada batch yang ditemukan.</p>
          </div>
        ) : (
          filteredBatches.map(batch => {
            const isExpanded = expandedId === batch.id;
            const rendemenStatus = batch.rendemenRealPct ? getRendemenStatus(batch.rendemenRealPct) : 'normal';
            
            return (
              <div key={batch.id} className="bg-[#16161A] rounded-2xl border border-white/5 overflow-hidden transition-colors">
                <div 
                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : batch.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-white text-lg">#{batch.batchNumber.toString().padStart(3, '0')}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-slate-400">{format(parseISO(batch.date), 'dd MMM yyyy')}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm text-slate-400">
                      <span className="font-medium text-indigo-400">{batch.cheeseType}</span>
                      <span className="hidden sm:inline w-1 h-1 rounded-full bg-slate-700"></span>
                      <span>{batch.volumeL} L</span>
                      <span className="hidden sm:inline w-1 h-1 rounded-full bg-slate-700"></span>
                      <span>TS: {batch.tsPct}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 text-right">
                    <div className="hidden sm:block">
                      {batch.yieldRealKg ? (
                        <>
                          <div className="font-light text-white text-xl mb-1">{batch.yieldRealKg} <span className="text-sm text-slate-500">kg</span></div>
                          <div className={cn(
                            "text-[10px] uppercase tracking-widest font-bold",
                            rendemenStatus === 'tinggi' ? 'text-emerald-400' : 
                            rendemenStatus === 'rendah' ? 'text-red-400' : 'text-amber-500'
                          )}>
                            Rnd: {batch.rendemenRealPct}%
                          </div>
                        </>
                      ) : (
                        <span className="text-sm text-amber-500 font-medium italic bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">Pending Real</span>
                      )}
                    </div>
                    <ChevronRight className={cn("w-5 h-5 text-slate-500 transition-transform", isExpanded && "rotate-90")} />
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-6 bg-[#0F0F12] border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-3">Input & Proses</h4>
                        <div className="grid grid-cols-2 gap-y-3 text-sm">
                          <span className="text-slate-500">Volume</span>
                          <span className="font-medium text-white">{batch.volumeL} <span className="text-slate-500">L</span></span>
                          <span className="text-slate-500">Total Solids</span>
                          <span className="font-medium text-white">{batch.tsPct}<span className="text-slate-500">%</span></span>
                          {batch.fatPct && (
                            <>
                              <span className="text-slate-500">Fat</span>
                              <span className="font-medium text-white">{batch.fatPct}<span className="text-slate-500">%</span></span>
                            </>
                          )}
                          {batch.proteinPct && (
                            <>
                              <span className="text-slate-500">Protein</span>
                              <span className="font-medium text-white">{batch.proteinPct}<span className="text-slate-500">%</span></span>
                            </>
                          )}
                        </div>
                      </div>
                      
                      {batch.notes && (
                        <div>
                          <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Catatan</h4>
                          <p className="text-sm text-slate-300 bg-white/5 p-4 rounded-xl border border-white/5 leading-relaxed">{batch.notes}</p>
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-3">Perbandingan Hasil</h4>
                      <div className="bg-[#16161A] rounded-xl border border-white/5 overflow-hidden text-sm">
                        <div className="grid grid-cols-2 p-4 border-b border-white/5">
                          <div className="border-r border-white/5 pr-4">
                            <p className="text-slate-500 mb-2 text-xs uppercase tracking-wider font-semibold">Prediksi</p>
                            <p className="font-light text-white text-2xl mb-1">{batch.yieldPredictKg} <span className="text-sm text-slate-500">kg</span></p>
                            <p className="text-xs text-indigo-400 font-medium">Rnd: {batch.rendemenPredictPct}%</p>
                          </div>
                          <div className="pl-4">
                            <p className="text-slate-500 mb-2 text-xs uppercase tracking-wider font-semibold">Real</p>
                            {batch.yieldRealKg ? (
                              <>
                                <p className="font-light text-white text-2xl mb-1">{batch.yieldRealKg} <span className="text-sm text-slate-500">kg</span></p>
                                <p className="text-xs text-indigo-400 font-medium">Rnd: {batch.rendemenRealPct}%</p>
                              </>
                            ) : (
                              <p className="text-slate-600 italic py-2">Belum diisi</p>
                            )}
                          </div>
                        </div>
                        {batch.diffKg !== undefined && (
                          <div className={cn(
                            "p-4 px-6 font-medium text-center",
                            batch.diffKg > 0 ? "bg-emerald-500/10 text-emerald-400 border-t border-emerald-500/20" : 
                            batch.diffKg < 0 ? "bg-red-500/10 text-red-500 border-t border-red-500/20" :
                            "bg-white/5 text-slate-400 border-t border-white/5"
                          )}>
                            Selisih: {batch.diffKg > 0 ? '+' : ''}{batch.diffKg} kg ({batch.diffKg > 0 ? 'Naik ↗' : 'Turun ↘'})
                          </div>
                        )}
                      </div>
                      
                      {!batch.yieldRealKg && (
                        <div className="mt-4 text-center">
                          <a href={`/input?volume=${batch.volumeL}&ts=${batch.tsPct}`} className="inline-flex items-center justify-center px-4 py-2 bg-indigo-600/20 text-indigo-400 text-xs font-bold uppercase tracking-widest rounded-lg border border-indigo-500/20 hover:bg-indigo-600/30 transition-colors">
                            Update Berat Real
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
