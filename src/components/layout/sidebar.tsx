'use client';

import { motion } from 'framer-motion';
import { 
  Users, 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  LayoutDashboard, 
  Settings, 
  Bell, 
  LogOut,
  Layers,
  Briefcase,
  Building2,
  ClipboardList
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/brand/logo';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: ClipboardList, label: 'Lotação SME', href: '/dashboard/lotacao' },
  { icon: Calendar, label: 'Cronograma', href: '/dashboard/cronograma' },
  { icon: Users, label: 'Alunos', href: '/dashboard/alunos' },
  { icon: GraduationCap, label: 'Professores', href: '/dashboard/professores' },
  { icon: Layers, label: 'Turmas', href: '/dashboard/turmas' },
  { icon: Briefcase, label: 'Alocações', href: '/dashboard/alocacoes' },
  { icon: BookOpen, label: 'Disciplinas', href: '/dashboard/disciplinas' },
  { icon: Calendar, label: 'Calendário', href: '/dashboard/calendario' },
  { icon: Bell, label: 'Eventos', href: '/dashboard/eventos' },
  { icon: Briefcase, label: 'Colaboradores', href: '/dashboard/funcionarios' },
  { icon: Settings, label: 'Configurações', href: '/dashboard/configuracoes' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-80 h-screen p-6 sticky top-0 flex flex-col z-50">
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex-1 glass rounded-[2.5rem] p-8 flex flex-col shadow-2xl"
      >
        <div className="flex items-center gap-4 mb-12 px-2 group cursor-pointer">
          <Logo size={48} className="transition-all duration-500 group-hover:rotate-12" />
          <div>
            <span className="font-black text-xl tracking-tighter block text-brand-blue uppercase">Lar de Clara</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] block -mt-1">Paz e Bem</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className="block">
                <motion.div
                  whileHover={{ x: 5 }}
                  className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 ${
                    isActive 
                      ? 'bg-brand-blue text-white shadow-xl shadow-blue-500/30 font-bold' 
                      : 'text-slate-500 hover:bg-white/80 dark:hover:bg-slate-800/50 hover:text-brand-blue'
                  }`}
                >
                  <item.icon size={22} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-brand-blue'} />
                  <span className="text-sm tracking-wide">{item.label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="active-pill"
                      className="ml-auto w-1.5 h-1.5 bg-white rounded-full" 
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-200/50 dark:border-slate-800/50">
          <button className="flex items-center gap-4 px-5 py-4 w-full text-slate-400 hover:text-red-500 transition-all uppercase text-[10px] font-black tracking-widest">
            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg group-hover:bg-red-50 transition-colors">
              <LogOut size={16} />
            </div>
            Sair do Portal
          </button>
        </div>
      </motion.div>
    </aside>
  );
}
