import type {Metadata} from 'next';
import './globals.css';
import { Navigation } from '@/components/Navigation';
import { DataInitializer } from '@/components/DataInitializer';

export const metadata: Metadata = {
  title: 'Yield Optimizer Keju',
  description: 'Prediksi dan optmialisasi yield keju.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className="h-full">
      <body className="bg-[#0A0A0B] text-slate-300 font-sans h-full flex overflow-hidden" suppressHydrationWarning>
        <DataInitializer />
        <div className="flex h-full w-full overflow-hidden">
          <Navigation />
          <main className="flex-1 flex flex-col bg-[#0A0A0B] min-h-0">
            <header className="h-20 shrink-0 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 bg-[#0F0F12]/50 backdrop-blur-xl">
              <div className="flex flex-col"> 
                <h2 className="text-white font-semibold text-lg">Platform Prediksi</h2>
                <p className="text-xs text-slate-500">Optimisasi yield keju</p>
              </div>
              <div className="flex items-center gap-3 bg-white/5 py-1.5 pl-1.5 pr-4 rounded-full border border-white/10">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500"></div>
                <span className="text-xs font-medium text-slate-300">Admin</span>
              </div>
            </header>
            <div className="flex-1 overflow-y-auto p-6 lg:p-10 pb-24 lg:pb-10">
              <div className="max-w-7xl mx-auto space-y-8">
                {children}
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
