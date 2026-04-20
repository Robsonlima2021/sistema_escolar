'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, BookOpen, Clock, Tag, MoreVertical, X, Hash } from 'lucide-react';

export default function DisciplinasPage() {
  const [disciplinas, setDisciplinas] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [disciplinaEditando, setDisciplinaEditando] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
  
  // Form state
  const [formDisciplina, setFormDisciplina] = useState({
    nome: '',
    codigo: '',
    areaConhecimento: 'Linguagens',
    cargaHoraria: 120,
    cor: '#1D70B8'
  });

  const carregarDisciplinas = async () => {
    try {
      const resp = await fetch('/api/disciplinas');
      const dados = await resp.json();
      // Filtrar apenas as ATIVAS para a listagem principal
      const ativas = (dados || []).filter((d: any) => d.status !== 'INATIVO');
      setDisciplinas(ativas);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDisciplinas();
  }, []);

  const abrirModalCriar = () => {
    setDisciplinaEditando(null);
    setFormDisciplina({ nome: '', codigo: '', areaConhecimento: 'Linguagens', cargaHoraria: 120, cor: '#1D70B8' });
    setModalAberto(true);
  };

  const abrirModalEditar = (disciplina: any) => {
    setDisciplinaEditando(disciplina);
    setFormDisciplina({
      nome: disciplina.nome,
      codigo: disciplina.codigo,
      areaConhecimento: disciplina.areaConhecimento,
      cargaHoraria: disciplina.cargaHoraria,
      cor: disciplina.cor || '#1D70B8'
    });
    setModalAberto(true);
  };

  const handleExcluir = async (id: string, nome: string) => {
    if (!confirm(`Deseja realmente desativar a disciplina "${nome}"?`)) return;

    try {
      const resp = await fetch(`/api/disciplinas?id=${id}`, { method: 'DELETE' });
      if (resp.ok) {
        carregarDisciplinas();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao excluir');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = disciplinaEditando 
        ? `/api/disciplinas?id=${disciplinaEditando.id}` 
        : '/api/disciplinas';
      
      const method = disciplinaEditando ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({...formDisciplina, cargaHoraria: Number(formDisciplina.cargaHoraria)})
      });

      if (resp.ok) {
        setModalAberto(false);
        carregarDisciplinas();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao salvar disciplina');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center text-slate-900 dark:text-white">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Matriz Curricular</h1>
          <p className="text-slate-500 font-medium text-sm">Gerencie as disciplinas e componentes da sua instituição.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={abrirModalCriar}
          className="bg-[#1D70B8] hover:bg-[#15558c] text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all"
        >
          <Plus size={20} />
          Cadastrar Disciplina
        </motion.button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
          <div className="relative w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Pesquisar por nome ou código..." 
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 rounded-xl text-sm outline-none border border-slate-100 dark:border-slate-700 focus:ring-2 focus:ring-brand-blue/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-black tracking-[0.2em] border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-8 py-5">Identificação</th>
                <th className="px-8 py-5">Área de Conhecimento</th>
                <th className="px-8 py-5">Carga Horária</th>
                <th className="px-8 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {carregando ? (
                 <tr><td colSpan={4} className="px-8 py-16 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Sincronizando dados...</td></tr>
              ) : disciplinas.length === 0 ? (
                <tr><td colSpan={4} className="px-8 py-16 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">Nenhuma disciplina na matriz.</td></tr>
              ) : disciplinas.map((disciplina) => (
                <tr key={disciplina.id} className="hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg"
                        style={{ backgroundColor: `${disciplina.cor}15`, color: disciplina.cor }}
                      >
                        <BookOpen size={24} />
                      </div>
                      <div>
                        <p className="font-black text-slate-900 dark:text-white">{disciplina.nome}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Hash size={12} className="text-slate-300" />
                          <p className="text-xs font-mono text-slate-400 font-bold">{disciplina.codigo}</p>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <Tag size={16} className="text-slate-300" />
                      <span className="text-sm font-bold text-slate-600 dark:text-slate-400">{disciplina.areaConhecimento}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-slate-300" />
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{disciplina.cargaHoraria / 60}h/semana</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => abrirModalEditar(disciplina)}
                        className="p-2 text-slate-400 hover:text-brand-blue hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                      >
                        <Tag size={18} />
                      </button>
                      <button 
                        onClick={() => handleExcluir(disciplina.id, disciplina.nome)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Nova Disciplina */}
      <AnimatePresence>
        {modalAberto && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalAberto(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden border border-white/20"
            >
              <div className="p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/30">
                <div className="space-y-1">
                   <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                     {disciplinaEditando ? 'Editar Disciplina' : 'Nova Disciplina'}
                   </h3>
                   <p className="text-slate-500 text-sm font-medium">
                     {disciplinaEditando ? 'Atualize as informações da disciplina.' : 'Configure as atribuições legais da matéria.'}
                   </p>
                </div>
                <button onClick={() => setModalAberto(false)} className="w-10 h-10 flex items-center justify-center bg-white dark:bg-slate-800 rounded-xl text-slate-400 hover:text-red-500 transition-colors shadow-sm"><X size={24} /></button>
              </div>

              <form onSubmit={handleSalvar} className="p-10 space-y-8">
                <div className="grid grid-cols-2 gap-8">
                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome da Disciplina</label>
                    <input 
                      required
                      type="text" 
                      placeholder="Ex: Física Aplicada"
                      value={formDisciplina.nome}
                      onChange={(e) => setFormDisciplina({...formDisciplina, nome: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all font-bold"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Código (Sigla)</label>
                    <input 
                      required
                      type="text" 
                      placeholder="Ex: FIS-01"
                      value={formDisciplina.codigo}
                      onChange={(e) => setFormDisciplina({...formDisciplina, codigo: e.target.value.toUpperCase()})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all font-mono font-bold"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Carga Horária (Minutos/Semana)</label>
                    <input 
                      required
                      type="number" 
                      value={formDisciplina.cargaHoraria}
                      onChange={(e) => setFormDisciplina({...formDisciplina, cargaHoraria: Number(e.target.value)})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all font-bold"
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Área de Conhecimento</label>
                    <select 
                      value={formDisciplina.areaConhecimento}
                      onChange={(e) => setFormDisciplina({...formDisciplina, areaConhecimento: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all font-bold"
                    >
                      <option>Linguagens</option>
                      <option>Matemática</option>
                      <option>Ciências da Natureza</option>
                      <option>Ciências Humanas</option>
                      <option>Técnico/Profissionalizante</option>
                      <option>Diversificadas</option>
                    </select>
                  </div>

                  <div className="col-span-2 space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cor de Identificação (Cronograma)</label>
                    <div className="flex flex-wrap gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-3xl">
                      {['#1D70B8', '#D4351C', '#00703C', '#F49027', '#8561C5', '#28A197', '#FFDD00', '#003078', '#FF69B4', '#000000'].map(color => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setFormDisciplina({...formDisciplina, cor: color})}
                          className={`w-10 h-10 rounded-full transition-all ${formDisciplina.cor === color ? 'ring-4 ring-white dark:ring-slate-700 scale-110 shadow-lg' : 'opacity-60 hover:opacity-100'}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                      <input 
                        type="color"
                        value={formDisciplina.cor}
                        onChange={(e) => setFormDisciplina({...formDisciplina, cor: e.target.value})}
                        className="w-10 h-10 rounded-full overflow-hidden border-none cursor-pointer bg-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setModalAberto(false)}
                    className="flex-1 py-5 bg-slate-100 dark:bg-slate-800 text-slate-500 font-black rounded-2xl uppercase tracking-widest text-xs"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-5 bg-brand-blue hover:bg-brand-blue-hover text-white font-black rounded-2xl shadow-2xl shadow-blue-500/30 uppercase tracking-widest text-xs"
                  >
                    Salvar Disciplina
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
