'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  User, 
  BookOpen, 
  Plus,
  Filter,
  Download,
  AlertCircle,
  X,
  GripVertical
} from 'lucide-react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  useDraggable,
  useDroppable,
  DragEndEvent
} from '@dnd-kit/core';

// --- COMPONENTES AUXILIARES ---

function DraggableAlocacao({ item }: { item: any }) {
  const {attributes, listeners, setNodeRef, transform, isDragging} = useDraggable({
    id: item.id,
    data: item
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`p-4 bg-white dark:bg-slate-800 rounded-2xl border-2 shadow-sm flex items-center gap-4 group cursor-grab active:cursor-grabbing hover:border-brand-blue transition-colors ${isDragging ? 'opacity-50 ring-2 ring-brand-blue' : ''}`}
      style={{ ...style, borderLeft: `6px solid ${item.disciplina.cor || '#1D70B8'}` }}
    >
      <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100">
        {item.professor.pessoa.avatarUrl ? (
           <img src={item.professor.pessoa.avatarUrl} className="w-full h-full object-cover" />
        ) : <User size={14} className="text-slate-400 m-auto" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-black uppercase truncate" style={{ color: item.disciplina.cor || '#1D70B8' }}>{item.disciplina.nome}</p>
        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{item.professor.pessoa.nome}</p>
      </div>
      <GripVertical size={16} className="text-slate-300 group-hover:text-brand-blue" />
    </div>
  );
}

function TimeSlot({ dia, hora, aula, onRemove }: { dia: any, hora: string, aula: any, onRemove: (id: string) => void }) {
  const {isOver, setNodeRef} = useDroppable({
    id: `${dia.id}-${hora}`,
    data: { dia: dia.id, hora }
  });

  return (
    <div 
      ref={setNodeRef}
      className={`p-2 relative min-h-[120px] transition-all border-r border-slate-100/50 dark:border-slate-800/50 ${
        isOver ? 'bg-blue-50 dark:bg-blue-900/20 ring-2 ring-inset ring-brand-blue z-10' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/20'
      }`}
    >
       {aula ? (
         <motion.div 
            layoutId={aula.id}
            className="h-full w-full bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between relative overflow-hidden group"
            style={{ borderLeft: `6px solid ${aula.alocacao.disciplina.cor || '#1D70B8'}` }}
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-brand-blue hidden" />
            
            <button 
              onClick={() => onRemove(aula.id)}
              className="absolute top-2 right-2 p-1.5 bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all z-20"
            >
              <X size={14} />
            </button>

            <div>
               <p className="text-[9px] font-black uppercase tracking-widest mb-1 italic line-clamp-1" style={{ color: aula.alocacao.disciplina.cor || '#1D70B8' }}>{aula.alocacao.disciplina.nome}</p>
               <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase leading-tight tracking-tighter">{aula.turma.codigo}</h4>
            </div>

            <div className="mt-4 flex items-center gap-2">
               <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-100 ring-2 ring-white dark:ring-slate-900">
                  <img src={aula.alocacao.professor.pessoa.avatarUrl || null} className="w-full h-full object-cover" />
               </div>
               <p className="text-[9px] font-bold text-slate-500 truncate">{aula.alocacao.professor.pessoa.nome.split(' ')[0]}</p>
            </div>
         </motion.div>
       ) : (
         <div className={`h-full w-full border-2 border-dashed rounded-[2rem] flex items-center justify-center transition-all ${
           isOver ? 'border-brand-blue border-opacity-50' : 'border-slate-100 dark:border-slate-800 opacity-0 group-hover:opacity-100'
         }`}>
            <Plus size={20} className={isOver ? 'text-brand-blue animate-bounce' : 'text-slate-200'} />
         </div>
       )}
    </div>
  );
}

// --- PÁGINA PRINCIPAL ---

const DIAS_SEMANA = [
  { id: 1, nome: 'Segunda-feira', sigla: 'SEG' },
  { id: 2, nome: 'Terça-feira', sigla: 'TER' },
  { id: 3, nome: 'Quarta-feira', sigla: 'QUA' },
  { id: 4, nome: 'Quinta-feira', sigla: 'QUI' },
  { id: 5, nome: 'Sexta-feira', sigla: 'SEX' },
];

const SLOTS_HORARIO = [
  '07:30', '08:20', '09:10', '10:00', '10:50', '11:40',
  '13:30', '14:20', '15:10', '16:00', '16:50', '17:40'
];

export default function CronogramaPage() {
  const [grade, setGrade] = useState<any[]>([]);
  const [alocacoesDisponiveis, setAlocacoesDisponiveis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroTurma, setFiltroTurma] = useState<string>('');
  const [turmas, setTurmas] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [errorContext, setErrorContext] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const fetchData = async () => {
    try {
      const query = filtroTurma ? `?turmaId=${filtroTurma}` : '';
      const [resGrade, resTurmas] = await Promise.all([
        fetch('/api/cronograma' + query),
        fetch('/api/turmas')
      ]);
      
      const gradeDados = await resGrade.json();
      setGrade(gradeDados);
      setTurmas(await resTurmas.json());

      // Se houver turma selecionada, buscar alocações dela para o sidebar
      if (filtroTurma) {
        const resAloc = await fetch(`/api/alocacoes?turmaId=${filtroTurma}`);
        setAlocacoesDisponiveis(await resAloc.json());
      } else {
        setAlocacoesDisponiveis([]);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filtroTurma]);

  const handleDragEnd = async (event: DragEndEvent) => {
    const {active, over} = event;
    setActiveId(null);

    if (over && active.data.current) {
      const [dia, hora] = (over.id as string).split('-');
      const alocacao = active.data.current;

      try {
        const resp = await fetch('/api/cronograma', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            turmaId: filtroTurma,
            alocacaoId: alocacao.id,
            diaSemana: Number(dia),
            horaInicio: hora
          })
        });

        if (resp.ok) {
          fetchData();
        } else {
          const err = await resp.json();
          setErrorContext(err.erro || 'Falha ao salvar horário');
          setTimeout(() => setErrorContext(null), 5000); // Auto-close em 5s
        }
      } catch (e) {
        setErrorContext('Erro de conexão ao salvar');
        setTimeout(() => setErrorContext(null), 5000);
      }
    }
  };

  const removerHorario = async (id: string) => {
    try {
      const resp = await fetch(`/api/cronograma?id=${id}`, { method: 'DELETE' });
      if (resp.ok) fetchData();
    } catch (e) {
      alert('Erro ao remover');
    }
  };

  const gradeMap = grade.reduce((acc: any, item: any) => {
    if (!acc[item.diaSemana]) acc[item.diaSemana] = {};
    acc[item.diaSemana][item.horaInicio] = item;
    return acc;
  }, {});

  return (
    <div className="space-y-8 pb-20 relative">
      {/* Alerta de Conflito Flutuante */}
      <AnimatePresence>
        {errorContext && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md"
          >
             <div className="bg-red-500 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-4 ring-4 ring-white dark:ring-slate-900">
                <AlertCircle size={24} className="shrink-0" />
                <div className="flex-1">
                  <h4 className="font-black text-xs uppercase tracking-widest italic">Aviso de Conflito</h4>
                  <p className="text-sm font-bold opacity-90">{errorContext}</p>
                </div>
                <button onClick={() => setErrorContext(null)} className="p-1 hover:bg-white/20 rounded-full transition-colors">
                  <X size={18} />
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white uppercase italic">
            Cronograma <span className="text-brand-blue">Interativo</span>
          </h1>
          <p className="text-slate-500 font-medium">Monte a grade horária arrastando os professores para os slots.</p>
        </div>
        
        <div className="flex gap-4">
           <div className="relative group">
              <div className="absolute inset-y-0 left-4 flex items-center text-slate-400 group-focus-within:text-brand-blue transition-colors">
                <Filter size={18} />
              </div>
              <select 
                value={filtroTurma}
                onChange={(e) => setFiltroTurma(e.target.value)}
                className="pl-12 pr-8 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-2 focus:ring-brand-blue font-bold text-sm text-slate-700 dark:text-slate-300 appearance-none shadow-sm"
              >
                <option value="">Selecione uma Turma para Montar</option>
                {turmas.map(t => <option key={t.id} value={t.id}>{t.codigo}</option>)}
              </select>
           </div>
        </div>
      </div>

      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={(e) => setActiveId(e.active.id as string)}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar de Alocações Pendentes */}
          <div className="lg:col-span-3 space-y-6 sticky top-8">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white">
               <h3 className="text-xs font-black uppercase tracking-[0.2em] opacity-50 mb-6">Disponíveis para Turma</h3>
               <div className="space-y-3">
                  {!filtroTurma ? (
                    <div className="py-10 text-center opacity-30 border-2 border-dashed border-white/10 rounded-2xl">
                       <p className="text-[10px] font-black uppercase">Selecione uma turma primeiro</p>
                    </div>
                  ) : alocacoesDisponiveis.length === 0 ? (
                    <p className="text-xs text-slate-400">Nenhum professor alocado nesta turma.</p>
                  ) : alocacoesDisponiveis.map(aloc => (
                    <DraggableAlocacao key={aloc.id} item={aloc} />
                  ))}
               </div>
               <div className="mt-8 pt-8 border-t border-white/10 flex items-center gap-2">
                 <AlertCircle size={14} className="text-brand-blue" />
                 <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">Arraste para a grade ao lado</p>
               </div>
            </div>
          </div>

          {/* Grade Principal */}
          <div className="lg:col-span-9">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm relative">
              {/* Header dos Dias */}
              <div className="grid grid-cols-[80px_repeat(5,1fr)] bg-slate-50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                <div className="p-6 border-r border-slate-100 dark:border-slate-800 flex items-center justify-center">
                   <Clock size={18} className="text-slate-300" />
                </div>
                {DIAS_SEMANA.map(dia => (
                  <div key={dia.id} className="p-6 text-center border-r border-slate-100/50 dark:border-slate-800/50">
                    <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">{dia.nome}</h3>
                  </div>
                ))}
              </div>

              {/* Grade de Horários */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                 {SLOTS_HORARIO.map(hora => (
                   <div key={hora} className="grid grid-cols-[80px_repeat(5,1fr)] group">
                      <div className="p-6 flex items-start justify-center border-r border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20">
                         <span className="text-[10px] font-black text-slate-400 font-mono italic">{hora}</span>
                      </div>

                      {DIAS_SEMANA.map(dia => (
                        <TimeSlot 
                          key={`${dia.id}-${hora}`} 
                          dia={dia} 
                          hora={hora} 
                          aula={gradeMap[dia.id]?.[hora]} 
                          onRemove={removerHorario}
                        />
                      ))}
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>

        <DragOverlay>
           {activeId && alocacoesDisponiveis.find(a => a.id === activeId) ? (
             <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl border-2 border-brand-blue shadow-2xl flex items-center gap-4 w-64 opacity-80 rotate-3">
               <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100">
                 <img src={alocacoesDisponiveis.find(a => a.id === activeId)?.professor.pessoa.avatarUrl || null} className="w-full h-full object-cover" />
               </div>
               <div className="flex-1 min-w-0">
                 <p className="text-[10px] font-black text-brand-blue uppercase">{alocacoesDisponiveis.find(a => a.id === activeId)?.disciplina.nome}</p>
                 <p className="text-xs font-bold text-slate-700">{alocacoesDisponiveis.find(a => a.id === activeId)?.professor.pessoa.nome}</p>
               </div>
             </div>
           ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
