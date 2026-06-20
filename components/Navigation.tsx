'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, PlusCircle, Calculator, History } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navigation() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Dasbor Utama', icon: LayoutDashboard },
    { href: '/input', label: 'Input Batch', icon: PlusCircle },
    { href: '/prediksi', label: 'Prediksi', icon: Calculator },
    { href: '/riwayat', label: 'Riwayat', icon: History },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/5 bg-[#0F0F12] shrink-0">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/20">Y</div>
          <span className="font-bold text-white text-lg tracking-tight">Yield<span className="text-indigo-400 font-light">.OS</span></span>
        </div>
        <nav className="flex-1 px-6 space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4">Menu Utama</div>
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-4 px-4 py-3 rounded-xl transition-colors',
                  isActive 
                    ? 'bg-white/5 text-white border border-white/10' 
                    : 'text-slate-400 hover:text-white'
                )}
              >
                <Icon className={cn('w-5 h-5', isActive ? 'opacity-80' : '')} strokeWidth={2} />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-6">
          <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4">
            <div className="text-xs text-indigo-400 font-bold mb-1">Model Accuracy</div>
            <div className="h-1.5 w-full bg-[#1C1C22] rounded-full overflow-hidden mb-2">
              <div className="h-full bg-indigo-500 w-[84%]"></div>
            </div>
            <div className="text-[10px] text-slate-500 flex justify-between">
              <span>84%</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-[#0F0F12] border-t border-white/5 flex justify-around items-center h-[72px] pb-safe z-50">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex flex-col items-center justify-center w-full h-full space-y-1',
                isActive ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <Icon className={cn('w-6 h-6', isActive ? 'text-indigo-400' : 'text-slate-500')} strokeWidth={isActive ? 2.5 : 2} />
              <span className={cn('text-[10px] font-medium', isActive ? 'text-indigo-400 font-semibold' : 'text-slate-500')}>
                {link.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
