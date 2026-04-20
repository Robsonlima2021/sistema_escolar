'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, MapPin, Clock, Users, Tags, X, Calendar, Edit3, Trash2 } from 'lucide-react';

export default function EventosPage() {
  const [eventos, setEventos] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
  
  const [formEvento, setFormEvento] = useState({
    titulo: '',
    descricao: '',
    tipo: 'Pedagógico',
    dataInicio: '',
    dataFim: '',
    local: ''
  });

  const carregarEventos = async () => {
    try {
      const resp = await fetch('/api/eventos');
      const dados = await resp.json();
      setEventos(dados);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarEventos();
  }, []);

  const abrirModalCriar = () => {
    setEventoEditando(null);
    setFormEvento({ titulo: '', descricao: '', tipo: 'Pedagógico', dataInicio: '', dataFim: '', local: '' });
    setModalAberto(true);
  };

  const abrirModalEditar = (evento: any) => {
    setEventoEditando(evento);
    setFormEvento({
      titulo: evento.titulo,
      descricao: evento.descricao || '',
      tipo: evento.tipo,
      dataInicio: new Date(evento.dataInicio).toISOString().slice(0, 16),
      dataFim: new Date(evento.dataFim).toISOString().slice(0, 16),
      local: evento.local || ''
    });
    setModalAberto(true);
  };

  const handleExcluir = async (id: string, titulo: string) => {
    if (!confirm(`Deseja realmente cancelar o evento "${titulo}"?`)) return;

    try {
      const resp = await fetch(`/api/eventos?id=${id}`, { method: 'DELETE' });
      if (resp.ok) {
        carregarEventos();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao cancelar evento');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = eventoEditando ? `/api/eventos?id=${eventoEditando.id}` : '/api/eventos';
      const method = eventoEditando ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formEvento)
      });
      if (resp.ok) {
        setModalAberto(false);
        carregarEventos();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao salvar evento');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Eventos da Instituição</h1>
          <p className="text-slate-500 text-sm">Planeje reuniões, eventos culturais e atividades extracurriculares.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={abrirModalCriar}
          className="bg-[#1D70B8] hover:bg-[#15558c] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20"
        >
          <Plus size={20} />
          Agendar Evento
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {carregando ? (
          <p className="col-span-full text-center py-10 text-slate-400">Carregando eventos...</p>
        ) : eventos.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
             <Calendar className="mx-auto text-slate-200 mb-4" size={48} />
             <p className="text-slate-500">Nenhum evento agendado para os próximos dias.</p>
          </div>
        ) : eventos.map((evento) => (
          <motion.div
            key={evento.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all flex gap-6 relative group"
          >
            <div className="w-20 flex flex-col items-center justify-center border-r border-slate-100 dark:border-slate-800 pr-6">
               <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {new Date(evento.dataInicio).toLocaleDateString('pt-BR', { month: 'short' })}
               </span>
               <span className="text-3xl font-black text-slate-900 dark:text-white">
                  {new Date(evento.dataInicio).getDate()}
               </span>
            </div>

            <div className="flex-1 space-y-3">
               <div className="flex justify-between items-start">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded text-[10px] font-bold uppercase tracking-wider">
                    {evento.tipo}
                  </span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => abrirModalEditar(evento)}
                      className="p-1 px-2 text-slate-400 hover:text-brand-blue hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-all text-xs flex items-center gap-1"
                    >
                      <Edit3 size={14} /> Editar
                    </button>
                    <button 
                      onClick={() => handleExcluir(evento.id, evento.titulo)}
                      className="p-1 px-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded transition-all text-xs flex items-center gap-1"
                    >
                      <Trash2 size={14} /> Cancelar
                    </button>
                  </div>
               </div>
               <h3 className="font-bold text-lg text-slate-900 dark:text-white">{evento.titulo}</h3>
               <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={14} />
                    <span>{new Date(evento.dataInicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} - {new Date(evento.dataFim).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin size={14} />
                    <span>{evento.local || 'Local não definido'}</span>
                  </div>
               </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {modalAberto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalAberto(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-8 space-y-6">
                <div className="flex justify-between items-center">
                   <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {eventoEditando ? 'Editar Evento' : 'Agendar Novo Evento'}
                   </h3>
                   <button onClick={() => setModalAberto(false)} className="text-slate-400 hover:text-red-500 transition-colors"><X size={24} /></button>
                </div>
                
                <form onSubmit={handleSalvar} className="space-y-4">
                   <div>
                     <label className="text-xs font-bold text-slate-400 mb-1 block uppercase tracking-widest">Título</label>
                     <input required placeholder="Título do Evento" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white" value={formEvento.titulo} onChange={e => setFormEvento({...formEvento, titulo: e.target.value})} />
                   </div>
                   <div>
                     <label className="text-xs font-bold text-slate-400 mb-1 block uppercase tracking-widest">Descrição</label>
                     <textarea placeholder="Descrição (opcional)" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none h-20 text-slate-900 dark:text-white" value={formEvento.descricao} onChange={e => setFormEvento({...formEvento, descricao: e.target.value})} />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-400 mb-1 block uppercase tracking-widest">Início</label>
                        <input type="datetime-local" required className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white" value={formEvento.dataInicio} onChange={e => setFormEvento({...formEvento, dataInicio: e.target.value})} />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 mb-1 block uppercase tracking-widest">Fim</label>
                        <input type="datetime-local" required className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white" value={formEvento.dataFim} onChange={e => setFormEvento({...formEvento, dataFim: e.target.value})} />
                      </div>
                   </div>

                   <div>
                     <label className="text-xs font-bold text-slate-400 mb-1 block uppercase tracking-widest">Local</label>
                     <input placeholder="Local (ex: Auditório, Quadra)" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white" value={formEvento.local} onChange={e => setFormEvento({...formEvento, local: e.target.value})} />
                   </div>
                   
                   <button className="w-full py-4 bg-[#1D70B8] text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 mt-4">
                     {eventoEditando ? 'Salvar Alterações' : 'Criar Evento'}
                   </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
