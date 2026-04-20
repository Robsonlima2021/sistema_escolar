'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Layers, Clock, Users, ShieldAlert, X, ChevronRight } from 'lucide-react';

export default function TurmasPage() {
  const [turmas, setTurmas] = useState<any[]>([]);
  const [niveis, setNiveis] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [turmaEditando, setTurmaEditando] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
  
  const [formTurma, setFormTurma] = useState({
    codigo: '',
    serieId: '',
    turno: 'Manhã',
    capacidadeMax: 0
  });

  const carregarDados = async () => {
    try {
      const [respTurmas, respNiveis] = await Promise.all([
        fetch('/api/turmas'),
        fetch('/api/turmas/niveis')
      ]);
      const turmasDados = await respTurmas.json();
      // Filtrar apenas as ATIVAS
      const ativas = (turmasDados || []).filter((t: any) => t.status !== 'INATIVO');
      setTurmas(ativas);
      setNiveis(await respNiveis.json());
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const abrirModalCriar = () => {
    setTurmaEditando(null);
    setFormTurma({ codigo: '', serieId: '', turno: 'Manhã', capacidadeMax: 0 });
    setModalAberto(true);
  };

  const abrirModalEditar = (turma: any) => {
    setTurmaEditando(turma);
    setFormTurma({
      codigo: turma.codigo,
      serieId: turma.serieId,
      turno: turma.turno,
      capacidadeMax: turma.capacidadeMax
    });
    setModalAberto(true);
  };

  const handleExcluir = async (id: string, codigo: string) => {
    if (!confirm(`Deseja realmente desativar a turma "${codigo}"?\nNota: Turmas com alunos matriculados não podem ser desativadas.`)) return;

    try {
      const resp = await fetch(`/api/turmas?id=${id}`, { method: 'DELETE' });
      if (resp.ok) {
        carregarDados();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao desativar turma');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const handleSalvarTurma = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = turmaEditando ? `/api/turmas?id=${turmaEditando.id}` : '/api/turmas';
      const method = turmaEditando ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formTurma)
      });
      if (resp.ok) {
        setModalAberto(false);
        carregarDados();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao salvar turma');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gestão de Turmas</h1>
          <p className="text-slate-500 text-sm">Organize as séries, códigos de turmas e ocupação física.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={abrirModalCriar}
          className="bg-[#1D70B8] hover:bg-[#15558c] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20"
        >
          <Plus size={20} />
          Criar Nova Turma
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {carregando ? (
          <p className="col-span-full text-center py-10 text-slate-400">Carregando estruturas...</p>
        ) : (
          turmas.map((turma) => (
            <motion.div
              key={turma.id}
              layoutId={turma.id}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
            >
              {turma.lotada && <div className="absolute top-0 right-0 left-0 h-1 bg-red-500" />}
              {turma.alertaOcupacao && !turma.lotada && <div className="absolute top-0 right-0 left-0 h-1 bg-orange-500" />}

              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-500">
                  <Layers size={24} />
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <div className="flex gap-2">
                     <button 
                      onClick={() => abrirModalEditar(turma)}
                      className="p-1.5 text-slate-400 hover:text-brand-blue hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                    >
                      <Layers size={16} />
                    </button>
                    <button 
                      onClick={() => handleExcluir(turma.id, turma.codigo)}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 block uppercase tracking-widest">{turma.serie.nivel.nome}</span>
                    <span className="font-bold text-lg text-slate-900 dark:text-white">{turma.codigo}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Série</span>
                  <span className="font-medium text-slate-900 dark:text-white">{turma.serie.nome}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Turno</span>
                  <div className="flex items-center gap-1">
                    <Clock size={14} className="text-slate-400" />
                    <span className="font-medium text-slate-900 dark:text-white">{turma.turno}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-end mb-1">
                  <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                    <Users size={14} />
                    <span>OCUPAÇÃO</span>
                  </div>
                  <span className={`text-sm font-bold ${turma.lotada ? 'text-red-500' : turma.alertaOcupacao ? 'text-orange-500' : 'text-slate-900 dark:text-white'}`}>
                    {turma._count.alunos} / {turma.capacidadeMax}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${turma.percentualOcupacao}%` }}
                    className={`h-full rounded-full ${turma.lotada ? 'bg-red-500' : turma.alertaOcupacao ? 'bg-orange-500' : 'bg-[#1D70B8]'}`}
                  />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-1">
                  {turma.alertaOcupacao && (
                    <ShieldAlert size={14} className={turma.lotada ? 'text-red-500' : 'text-orange-500'} />
                  )}
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {turma.lotada ? 'MATRÍCULAS BLOQUEADAS' : turma.alertaOcupacao ? 'VAGAS LIMITADAS' : 'VAGAS DISPONÍVEIS'}
                  </span>
                </div>
                <button className="text-[#1D70B8] hover:translate-x-1 transition-transform">
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AnimatePresence>
        {modalAberto && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               onClick={() => setModalAberto(false)} 
               className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }} 
               animate={{ opacity: 1, scale: 1 }} 
               exit={{ opacity: 0, scale: 0.95 }}
               className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-8 space-y-6"
             >
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {turmaEditando ? 'Editar Turma' : 'Configurar Nova Turma'}
                  </h3>
                  <button className="text-slate-400 hover:text-red-500 transition-colors" onClick={() => setModalAberto(false)}><X size={24} /></button>
                </div>
                
                <form onSubmit={handleSalvarTurma} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Código Identificador (Ex: 9A, 1EM-MAT)</label>
                    <input required className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" value={formTurma.codigo} onChange={e => setFormTurma({...formTurma, codigo: e.target.value})} />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Série / Nível</label>
                    <select required className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none text-slate-900 dark:text-white" value={formTurma.serieId} onChange={e => setFormTurma({...formTurma, serieId: e.target.value})}>
                      <option value="">Selecione a série...</option>
                      {niveis.map(n => (
                        <optgroup key={n.id} label={n.nome} className="italic text-slate-400">
                          {n.series.map((s: any) => (
                            <option key={s.id} value={s.id} className="not-italic text-slate-900 dark:text-white">{s.nome} ({s.idadeMin}-{s.idadeMax} anos)</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Turno</label>
                      <select className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none text-slate-900 dark:text-white" value={formTurma.turno} onChange={e => setFormTurma({...formTurma, turno: e.target.value})}>
                        <option>Manhã</option>
                        <option>Tarde</option>
                        <option>Noite</option>
                        <option>Integral</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Capacidade (0 = Padrão)</label>
                      <input type="number" className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" value={formTurma.capacidadeMax} onChange={e => setFormTurma({...formTurma, capacidadeMax: Number(e.target.value)})} />
                    </div>
                  </div>

                  <button className="w-full py-4 bg-[#1D70B8] text-white font-bold rounded-xl mt-6">
                    {turmaEditando ? 'Salvar Alterações' : 'Criar Turma'}
                  </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
