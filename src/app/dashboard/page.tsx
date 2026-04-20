'use client';

import { motion } from 'framer-motion';
import { Users, GraduationCap, Calendar, TrendingUp, AlertCircle, ArrowUpRight, Clock, Star } from 'lucide-react';

const stats = [
  { label: 'Matrículas Ativas', value: '1,284', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+12.5%' },
  { label: 'Corpo Docente', value: '86', icon: GraduationCap, color: 'text-indigo-600', bg: 'bg-indigo-50', trend: 'Estável' },
  { label: 'Turmas em Curso', value: '42', icon: TrendingUp, color: 'text-brand-blue', bg: 'bg-brand-blue-soft', trend: '+4' },
  { label: 'Dias Letivos', value: '142 / 200', icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-50', trend: '71%' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-12 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand-blue font-black text-[10px] uppercase tracking-[0.3em]">
            <Star size={12} fill="currentColor" /> Portal Gestor
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Bom dia, Administrador</h1>
          <p className="text-slate-500 font-medium">Aqui está a visão consolidada da sua instituição hoje.</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
           <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs font-black text-slate-400">ABRIL 2026</div>
           <Clock size={20} className="text-slate-300 mr-2" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="premium-card p-8 group overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowUpRight size={18} className="text-slate-300" />
            </div>
            
            <div className="flex items-center gap-5 mb-6">
              <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-inner transition-transform duration-500 group-hover:scale-110`}>
                <stat.icon size={28} strokeWidth={2.5} />
              </div>
              <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
              }`}>
                {stat.trend}
              </span>
            </div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{stat.label}</h3>
            <p className="text-3xl font-black text-slate-900 dark:text-white leading-tight">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Grid: LDB and Action Central */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LDB Conformity - Large Section */}
        <div className="lg:col-span-8 premium-card p-10">
          <div className="flex items-center justify-between mb-10">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight">Estado de Conformidade LDB</h3>
              <p className="text-sm text-slate-500 font-medium">Meta obrigatória: 200 dias letivos e 800 horas anuais.</p>
            </div>
            <button className="px-6 py-3 bg-brand-blue-soft text-brand-blue font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-brand-blue hover:text-white transition-all">
              Relatório Completo
            </button>
          </div>
          
          <div className="space-y-8">
            <div className="flex gap-6 p-6 rounded-3xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/30">
              <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-brand-blue shadow-sm border border-blue-100 dark:border-blue-800">
                <Calendar size={24} />
              </div>
              <div className="flex-1 space-y-4">
                <div className="flex justify-between items-end">
                  <p className="font-black text-sm text-blue-900 dark:text-blue-400 uppercase tracking-wide">Dias Letivos 2026</p>
                  <span className="text-xs font-black text-blue-600">71% CONCLUÍDO</span>
                </div>
                <div className="h-3 w-full bg-blue-100 dark:bg-blue-900/30 rounded-full overflow-hidden">
                   <motion.div 
                     initial={{ width: 0 }}
                     animate={{ width: '71%' }}
                     className="h-full bg-brand-blue rounded-full"
                   />
                </div>
                <p className="text-xs text-blue-700/70 dark:text-blue-500/80 font-medium">Estamos com 142 dias letivos registrados. Faltam 58 dias para atingir a conformidade legal.</p>
              </div>
            </div>

            <div className="flex gap-6 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-100 dark:border-slate-700">
                <AlertCircle size={24} />
              </div>
              <div className="flex-1">
                <p className="font-black text-sm text-slate-700 dark:text-slate-300 uppercase tracking-wide">Capacidade Crítica (80%)</p>
                <p className="text-sm text-slate-500 mt-1">Atenção: 03 turmas do Fundamental II operando acima da margem de segurança de lotação.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-10">
          <div className="bg-brand-blue p-10 rounded-[3rem] text-white shadow-2xl shadow-blue-500/40 relative overflow-hidden group">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-[50px] group-hover:scale-150 transition-transform duration-700" />
            
            <div className="relative z-10 space-y-8">
              <div className="space-y-2">
                <h3 className="text-2xl font-black leading-tight">Secretaria Digital</h3>
                <p className="text-blue-100 text-sm font-medium leading-relaxed">Gerencie matrículas e contratos de forma ágil e centralizada.</p>
              </div>
              
              <div className="space-y-4">
                <button className="w-full py-5 bg-white text-brand-blue font-black rounded-[1.5rem] hover:bg-blue-50 transition-all shadow-xl text-xs uppercase tracking-widest">
                  Nova Matrícula
                </button>
                <button className="w-full py-5 bg-blue-700/50 border border-white/20 text-white font-black rounded-[1.5rem] hover:bg-blue-700 transition-all text-xs uppercase tracking-widest">
                  Emitir Documentação
                </button>
              </div>
            </div>
          </div>

          <div className="premium-card p-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400">
                <Star size={20} />
              </div>
              <div>
                <p className="text-sm font-black uppercase tracking-tight">Atalhos</p>
                <p className="text-xs text-slate-500">Configurações globais</p>
              </div>
            </div>
            <ArrowUpRight className="text-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
