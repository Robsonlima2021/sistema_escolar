'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Plus, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export default function CalendarioPage() {
  const [dados, setDados] = useState<any>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [carregando, setCarregando] = useState(true);

  const carregarCalendario = async () => {
    try {
      const resp = await fetch('/api/calendario');
      const json = await resp.json();
      setDados(json);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarCalendario();
  }, []);

  if (carregando) return <div className="p-10 text-center">Carregando calendário...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Calendário Acadêmico {dados?.anoLetivo}</h1>
          <p className="text-slate-500 text-sm">Controle de dias letivos e conformidade com a LDB 9.394/96.</p>
        </div>
        <button 
          onClick={() => setModalAberto(true)}
          className="bg-[#1D70B8] hover:bg-[#15558c] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"
        >
          <Plus size={20} />
          Registrar Evento
        </button>
      </div>

      {/* LDB Progress Card */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1 space-y-4 w-full">
            <div className="flex justify-between items-end">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Progresso LDB</span>
                <h3 className="text-3xl font-bold text-[#1D70B8]">{dados?.cumpridos} <span className="text-slate-400 text-lg font-medium">/ {dados?.metaDias} dias</span></h3>
              </div>
              <div className="text-right">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${dados?.estaEmConformidadeLDB ? 'bg-blue-50 text-[#1D70B8]' : 'bg-orange-100 text-orange-600'}`}>
                  {dados?.estaEmConformidadeLDB ? 'CONFORMIDADE ATINGIDA' : 'EM PROGRESSO'}
                </span>
              </div>
            </div>

            <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${dados?.percentual}%` }}
                className="h-full bg-[#1D70B8] rounded-full"
              />
            </div>
            
            <p className="text-sm text-slate-500">
              {dados?.estaEmConformidadeLDB 
                ? 'Sua instituição já atingiu os 200 dias letivos exigidos.' 
                : `Faltam ${dados?.faltam} dias letivos para atingir a meta mínima legal.`}
            </p>
          </div>

          <div className="w-px h-24 bg-slate-100 dark:bg-slate-800 hidden md:block" />

          <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
             <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl text-center">
                <p className="text-xs font-bold text-slate-400 mb-1">FERIADOS</p>
                <p className="font-bold text-lg">{dados?.eventos.filter((e: any) => e.tipo === 'FERIADO').length}</p>
             </div>
             <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl text-center">
                <p className="text-xs font-bold text-slate-400 mb-1">REUNIOES</p>
                <p className="font-bold text-lg">{dados?.eventos.filter((e: any) => e.tipo === 'REUNIAO_PEDAGOGICA').length}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Events Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <h3 className="text-xl font-bold mb-6">Próximos Eventos</h3>
          <div className="space-y-6">
            {dados?.eventos.length === 0 ? (
              <p className="text-slate-400 text-center py-10">Nenhum evento registrado.</p>
            ) : dados?.eventos.map((evento: any) => (
              <div key={evento.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${evento.ehLetivo ? 'bg-blue-50 text-[#1D70B8]' : 'bg-slate-50 text-slate-400'}`}>
                    <CalendarIcon size={20} />
                  </div>
                  <div className="flex-1 w-0.5 bg-slate-100 dark:bg-slate-800 my-2" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {new Date(evento.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                  </p>
                  <p className="font-bold text-slate-900 dark:text-white">{evento.descricao}</p>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-500 uppercase">
                    {evento.tipo} {evento.ehLetivo ? '• LETIVO' : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[#1D70B8] p-8 rounded-3xl text-white shadow-xl shadow-blue-500/20">
            <h3 className="text-xl font-bold mb-2">Resumo de Carga Horária</h3>
            <p className="text-blue-100 text-sm mb-6">Acompanhamento baseado na LDB (Mínimo 800h).</p>
            <div className="flex justify-between items-end mb-2">
              <span className="text-xs font-bold text-blue-100">Carga Cumprida</span>
              <span className="text-2xl font-bold">568h / 800h</span>
            </div>
            <div className="h-2 w-full bg-blue-600 rounded-full overflow-hidden">
               <div className="h-full bg-white rounded-full w-[71%]" />
            </div>
          </div>
          
          <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
             <div className="flex gap-4">
                <div className="w-12 h-12 bg-orange-100 text-orange-500 rounded-2xl flex items-center justify-center">
                   <AlertTriangle size={24} />
                </div>
                <div>
                   <p className="font-bold">Atenção ao Recesso</p>
                   <p className="text-sm text-slate-500">Restam apenas 2 períodos de recesso disponíveis para não comprometer a carga mínima de 200 dias.</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
