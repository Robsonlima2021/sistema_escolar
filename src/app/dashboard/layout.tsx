import Sidebar from '@/components/layout/sidebar';
import { Search, Bell, User } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC] dark:bg-slate-950 font-sans selection:bg-brand-blue/10 selection:text-brand-blue">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 pr-6">
        {/* Modern Top Header */}
        <header className="h-28 px-10 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <div className="flex items-center bg-white dark:bg-slate-900 px-6 py-3 rounded-2xl w-[28rem] shadow-sm border border-slate-100 dark:border-slate-800 focus-within:ring-2 focus-within:ring-brand-blue/20 transition-all duration-300">
              <Search size={18} className="text-slate-400" />
              <input 
                type="text" 
                placeholder="Pesquisar por aluno, disciplina ou evento..." 
                className="bg-transparent border-none outline-none ml-4 text-sm w-full placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative w-12 h-12 flex items-center justify-center bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-400 hover:text-brand-blue hover:shadow-md transition-all">
              <Bell size={20} />
              <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" />
            </button>
            
            <div className="flex items-center gap-4 p-1.5 pl-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm ml-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-slate-800 dark:text-white leading-tight">Admin Lar</p>
                <p className="text-[10px] font-black text-brand-blue uppercase tracking-widest leading-tight">Diretoria</p>
              </div>
              <div className="w-10 h-10 bg-brand-blue-soft text-brand-blue rounded-xl flex items-center justify-center font-black text-sm border border-brand-blue/10">
                AL
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Main Content Area */}
        <main className="flex-1 px-10 pb-10">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
