'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Building2, 
  ClipboardList, 
  AlertTriangle, 
  CheckCircle2, 
  Briefcase, 
  UserPlus, 
  Search,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Info,
  FileText
} from 'lucide-react';

export default function LotacaoDashboard() {
  const [analise, setAnalise] = useState<any>(null);
  const [analisePedagogica, setAnalisePedagogica] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [instituicao, setInstituicao] = useState<any>(null);

  useEffect(() => {
    const inicializar = async () => {
      try {
        // Buscar a primeira (e única) instituição
        const resList = await fetch('/api/instituicoes');
        const escolas = await resList.json();
        
        if (escolas && escolas.length > 0) {
          const mainEscola = escolas[0];
          setInstituicao(mainEscola);
          
          // Buscar carências da escola
          const resAnalise = await fetch(`/api/instituicoes/${mainEscola.id}/carencias`);
          const data = await resAnalise.json();
          setAnalise(data);

          // Buscar carências pedagógicas
          const resPedagogica = await fetch(`/api/instituicoes/${mainEscola.id}/carencias-pedagogicas`);
          const dataPedagogica = await resPedagogica.json();
          setAnalisePedagogica(dataPedagogica);
        }
      } catch (error) {
        console.error('Erro ao inicializar dashboard:', error);
      } finally {
        setCarregando(false);
      }
    };

    inicializar();
  }, []);

  if (carregando) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-bold animate-pulse uppercase tracking-[0.2em] text-xs">Analizando Matriz Pedagógica...</p>
      </div>
    );
  }

  if (!instituicao) {
    return (
      <div className="bg-red-50 p-10 rounded-[2.5rem] border border-red-100 text-center space-y-4">
        <AlertTriangle size={48} className="text-red-500 mx-auto" />
        <h2 className="text-xl font-black text-red-900 uppercase">Instituição não encontrada</h2>
        <p className="text-red-600">Por favor, execute o seed do sistema para criar a unidade principal.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white uppercase italic">
            Lotação <span className="text-brand-blue">Caucaia 2026</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">Unidade: {instituicao.nome}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ano Letivo</p>
          <p className="text-2xl font-black text-brand-blue italic border-b-2 border-brand-blue/10">2026.1</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Header da Escola */}
        <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="flex gap-8 items-center">
             <div className="w-20 h-20 bg-brand-blue-soft rounded-3xl flex items-center justify-center group">
               {instituicao.logoUrl ? (
                 <img src={instituicao.logoUrl} className="w-full h-full object-cover rounded-3xl" />
               ) : (
                 <Building2 size={40} className="text-brand-blue group-hover:scale-110 transition-transform" />
               )}
             </div>
             <div>
               <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                 {instituicao.nome}
               </h2>
               <div className="flex items-center gap-4 mt-3">
                 <span className="flex items-center gap-2 text-xs font-bold text-slate-400">
                   <Users size={16} className="text-brand-blue/40" /> {analise?.carencias?.totalAlunos || 0} Estudantes Matriculados
                 </span>
                 <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${instituicao.isTempoIntegral ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-100 text-slate-400'}`}>
                   {instituicao.isTempoIntegral ? 'Regime Integral' : 'Regime Parcial'}
                 </span>
               </div>
             </div>
           </div>

           <div className="flex gap-4">
              <div className="px-8 py-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                 <p className="text-2xl font-black text-slate-900 dark:text-white">{instituicao.professores?.length || 2}</p>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Docentes</p>
              </div>
              <div className="px-8 py-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                 <p className="text-2xl font-black text-brand-blue">{instituicao.turmas?.length || 1}</p>
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Turmas</p>
              </div>
           </div>
        </div>

        {/* Painel de Análise Full Width */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quadro 02: Pessoal de Apoio (Mais Largo) */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 space-y-8">
             <div className="flex items-center justify-between">
               <div>
                  <h3 className="font-black text-lg uppercase tracking-tighter text-slate-900 dark:text-white italic">Quadro Geral de Apoio <span className="text-brand-blue">Q2</span></h3>
                  <p className="text-xs text-slate-400 font-medium">Dimensionamento obrigatório baseado no porte da unidade.</p>
               </div>
               <Info size={20} className="text-brand-blue/20" />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(analise?.carencias?.carencias || {}).map(([key, valor]: [string, any]) => {
                   const atual = (analise?.carencias?.atual as any)?.[key] || 0;
                   const falta = Math.max(0, valor - atual);
                   
                   return (
                     <div key={key} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl group hover:bg-white dark:hover:bg-slate-800 transition-all border border-transparent hover:border-slate-100 dark:hover:border-slate-700 hover:shadow-xl hover:shadow-slate-200/20">
                       <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{key.replace(/([A-Z])/g, ' $1')}</p>
                         <p className="text-base font-bold text-slate-900 dark:text-white">Necessário: <span className="text-brand-blue">{valor}</span></p>
                       </div>
                       <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className={`text-2xl font-black ${falta > 0 ? 'text-red-500' : 'text-emerald-500'}`}>{atual}</p>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">Atuais</p>
                          </div>
                          {falta > 0 && (
                            <div className="w-10 h-10 bg-red-50 dark:bg-red-950/30 rounded-2xl flex items-center justify-center text-red-500 shadow-sm">
                              <AlertTriangle size={18} />
                            </div>
                          )}
                       </div>
                     </div>
                   )
                })}
             </div>
          </div>

          {/* Carências Pedagógicas (Vagas em Sala) */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 space-y-8">
             <div className="flex items-center justify-between">
               <div>
                  <h3 className="font-black text-lg uppercase tracking-tighter text-slate-900 dark:text-white italic">Vagas em Sala de Aula <span className="text-red-500">Urgente</span></h3>
                  <p className="text-xs text-slate-400 font-medium">Docentes faltantes ou em afastamento legal que precisam de substituição.</p>
               </div>
               <div className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100">
                  <AlertTriangle size={14} /> {analisePedagogica.length} Carências Detectadas
               </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {analisePedagogica.map((item, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-700 relative overflow-hidden group hover:border-red-200 transition-all shadow-sm hover:shadow-xl hover:shadow-red-500/5"
                  >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                      <Briefcase size={60} />
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">Turma: {item.turma}</p>
                    <h4 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-4">{item.disciplina}</h4>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-bold uppercase">Carga Matriz</span>
                        <span className="font-black text-slate-900 dark:text-white">{item.cargaObrigatoria}h/a</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-bold uppercase">Carga Alocada</span>
                        <span className={`font-black ${item.cargaAlocada < item.cargaObrigatoria ? 'text-red-500' : 'text-emerald-500'}`}>{item.cargaAlocada}h/a</span>
                      </div>
                    </div>

                    <div className={`mt-6 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest text-center ${item.motivo === 'CARGA INCOMPLETA' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'}`}>
                      {item.motivo}
                    </div>

                    {item.professoresAtuais.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Professor(es)</p>
                        <ul className="space-y-1">
                          {item.professoresAtuais.map((nome: string, i: number) => (
                            <li key={i} className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-2">
                              <div className="w-1.5 h-1.5 bg-brand-blue rounded-full" /> {nome}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                ))}
             </div>

             {analisePedagogica.length === 0 && (
               <div className="py-20 text-center space-y-4">
                  <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                    <CheckCircle2 size={40} />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Matriz 100% Coberta</h4>
                  <p className="text-slate-500 text-sm">Não foram detectadas carências pedagógicas para as turmas com matriz configurada.</p>
               </div>
             )}
          </div>

          <div className="space-y-8">
             {/* Limit Cards */}
             <div className="bg-slate-900 dark:bg-brand-blue p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                   <TrendingUp size={100} />
                </div>
                <h3 className="font-black text-sm uppercase tracking-[0.2em] opacity-50 mb-8">Limite de Readaptados (Q1)</h3>
                <div className="flex items-end gap-3">
                   <span className="text-6xl font-black italic tracking-tighter leading-none">{analise?.readaptados?.atual || 0}</span>
                   <span className="text-2xl font-bold opacity-30 mb-1">/ {analise?.readaptados?.limite || 2}</span>
                </div>
                <div className="mt-8 flex items-center gap-3">
                   {analise?.readaptados?.permitido ? (
                     <div className="w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center">
                        <CheckCircle2 size={16} />
                     </div>
                   ) : (
                     <div className="w-8 h-8 bg-red-500 rounded-xl flex items-center justify-center">
                        <AlertTriangle size={16} />
                     </div>
                   )}
                   <p className="text-xs font-bold uppercase tracking-widest text-blue-100">
                      {analise?.readaptados?.permitido ? "Status Regular" : "Excesso Detectado"}
                   </p>
                </div>
             </div>

             {/* Pedagogical Summary */}
             <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800">
                <h3 className="font-black text-sm uppercase tracking-[0.2em] text-slate-400 mb-8">Perfil Docente</h3>
                <div className="space-y-4">
                   <div className="flex justify-between items-center p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                      <span className="text-xs font-black text-slate-500 uppercase">Habilitados AEE</span>
                      <span className="text-lg font-black text-emerald-500 italic">01</span>
                   </div>
                   <div className="flex justify-between items-center p-5 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                      <span className="text-xs font-black text-slate-500 uppercase">Categoria P1</span>
                      <span className="text-lg font-black text-slate-900 dark:text-white italic">02</span>
                   </div>
                </div>
                
                <button className="w-full mt-8 py-5 bg-brand-blue hover:bg-brand-blue-hover text-white rounded-[1.5rem] font-black uppercase text-xs tracking-[0.2em] flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20 transition-all group">
                   <UserPlus size={20} className="group-hover:rotate-12 transition-transform" /> Projetar Lotação
                </button>

                <a 
                   href="/dashboard/lotacao/relatorio" 
                   target="_blank"
                   className="w-full mt-4 py-5 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 rounded-[1.5rem] font-black uppercase text-xs tracking-[0.2em] flex items-center justify-center gap-3 transition-all"
                 >
                    <FileText size={20} className="text-brand-blue" /> Exportar Relatório
                 </a>
             </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
