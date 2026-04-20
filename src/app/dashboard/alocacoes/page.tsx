'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Briefcase, 
  GraduationCap, 
  Layers, 
  BookOpen, 
  FileText, 
  AlertCircle, 
  X, 
  Clock, 
  CheckCircle2,
  Trash2,
  AlertTriangle
} from 'lucide-react';

export default function AlocacoesPage() {
  const [abaAtiva, setAbaAtiva] = useState<'alocacoes' | 'ocorrencias'>('alocacoes');
  const [alocacoes, setAlocacoes] = useState<any[]>([]);
  const [ocorrencias, setOcorrencias] = useState<any[]>([]);
  const [professores, setProfessores] = useState<any[]>([]);
  const [turmas, setTurmas] = useState<any[]>([]);
  const [disciplinas, setDisciplinas] = useState<any[]>([]);
  
  const [carregando, setCarregando] = useState(true);
  const [modalAlocacao, setModalAlocacao] = useState(false);
  const [modalOcorrencia, setModalOcorrencia] = useState(false);

  // Form states
  const [novaAlocacao, setNovaAlocacao] = useState({ professorId: '', turmaId: '', disciplinaId: '' });
  const [novaOcorrencia, setNovaOcorrencia] = useState({ 
    professorId: '', 
    tipo: 'EXONERACAO', 
    documento: '', 
    descricao: '', 
    data: new Date().toISOString().split('T')[0],
    bloqueiaAlocacao: true 
  });

  const carregarDados = async () => {
    setCarregando(true);
    try {
      const [resP, resT, resD, resO] = await Promise.all([
        fetch('/api/professores'),
        fetch('/api/turmas'),
        fetch('/api/disciplinas'),
        fetch('/api/ocorrencias')
      ]);
      
      const [professoresDados, turmasDados, disciplinasDados, ocorrenciasDados] = await Promise.all([
        resP.json(),
        resT.json(),
        resD.json(),
        resO.json()
      ]);
      
      setProfessores(professoresDados);
      setTurmas(turmasDados);
      setDisciplinas(disciplinasDados);
      setOcorrencias(ocorrenciasDados);
      
      // Carregar alocações da primeira turma por padrão se houver
      if (turmasDados.length > 0) {
        const resA = await fetch(`/api/alocacoes?turmaId=${turmasDados[0].id}`);
        setAlocacoes(await resA.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  const carregarAlocacoesTurma = async (id: string) => {
    try {
      const res = await fetch(`/api/alocacoes?turmaId=${id}`);
      setAlocacoes(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const handleAlocar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const resp = await fetch('/api/alocacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novaAlocacao)
      });
      if (resp.ok) {
        setModalAlocacao(false);
        carregarAlocacoesTurma(novaAlocacao.turmaId);
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao realizar alocação');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const handleOcorrencia = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const resp = await fetch('/api/ocorrencias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novaOcorrencia)
      });
      if (resp.ok) {
        setModalOcorrencia(false);
        const resO = await fetch('/api/ocorrencias');
        setOcorrencias(await resO.json());
        // Recarregar professores para atualizar status visual
        const resP = await fetch('/api/professores');
        setProfessores(await resP.json());
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao registrar ocorrência');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const excluirAlocacao = async (id: string, turmaId: string) => {
    if (!confirm('Deseja remover esta alocação?')) return;
    try {
      const resp = await fetch(`/api/alocacoes?id=${id}`, { method: 'DELETE' });
      if (resp.ok) carregarAlocacoesTurma(turmaId);
    } catch (err) {
      alert('Erro ao excluir');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Alocações de Professores</h1>
          <p className="text-slate-500 font-medium">Gestão de disciplinas, turmas e histórico legal (Portarias/Decretos).</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setModalOcorrencia(true)}
            className="px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl flex items-center gap-2 hover:bg-slate-50 transition-all"
          >
            <AlertCircle size={18} />
            Registrar Ocorrência
          </button>
          <button 
            onClick={() => setModalAlocacao(true)}
            className="px-6 py-3 bg-brand-blue text-white font-bold rounded-2xl flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:scale-[1.02] transition-all"
          >
            <Plus size={18} />
            Nova Alocação
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl w-fit">
        <button 
          onClick={() => setAbaAtiva('alocacoes')}
          className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
            abaAtiva === 'alocacoes' ? 'bg-white dark:bg-slate-800 text-brand-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Alocações Ativas
        </button>
        <button 
          onClick={() => setAbaAtiva('ocorrencias')}
          className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
            abaAtiva === 'ocorrencias' ? 'bg-white dark:bg-slate-800 text-brand-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Histórico Legal & Portarias
        </button>
      </div>

      {abaAtiva === 'alocacoes' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Turmas Selector */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Selecione a Turma</h3>
            <div className="space-y-2">
              {turmas.map(t => (
                <button 
                  key={t.id}
                  onClick={() => carregarAlocacoesTurma(t.id)}
                  className="w-full text-left p-4 rounded-3xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 hover:bg-white dark:hover:bg-slate-900 transition-all group"
                >
                  <p className="font-black text-slate-900 dark:text-white group-hover:text-brand-blue">{t.codigo}</p>
                  <p className="text-xs text-slate-400 uppercase font-bold">{t.serie.nome} • {t.turno}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Allocations Table */}
          <div className="lg:col-span-9">
            <div className="premium-card p-0 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-950/50">
                  <tr>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Disciplina</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Professor Responsável</th>
                    <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Carga</th>
                    <th className="px-8 py-5"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {alocacoes.length === 0 ? (
                    <tr><td colSpan={4} className="px-8 py-20 text-center text-slate-400">Selecione uma turma ou adicione uma alocação.</td></tr>
                  ) : alocacoes.map(a => (
                    <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl flex items-center justify-center text-emerald-600">
                            <BookOpen size={18} />
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white">{a.disciplina.nome}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-400">
                            <GraduationCap size={16} />
                          </div>
                          <div>
                            <p className="font-bold text-sm">{a.professor.pessoa.nome}</p>
                            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                              a.professor.status === 'ATIVO' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                            }`}>
                              {a.professor.status}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm font-medium text-slate-500">
                         {a.disciplina.cargaHoraria / 60}h
                      </td>
                      <td className="px-8 py-6 text-right">
                        <button 
                          onClick={() => excluirAlocacao(a.id, a.turmaId)}
                          className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Ocorrencias Tab */
        <div className="premium-card p-0 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-950/50">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Data</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Tipo</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Servidor</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Documento/Portaria</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Impacto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ocorrencias.length === 0 ? (
                <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400">Nenhum registro legal encontrado.</td></tr>
              ) : ocorrencias.map(o => (
                <tr key={o.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                  <td className="px-8 py-6 text-sm font-medium text-slate-900 dark:text-white">
                    {new Date(o.data).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                      o.tipo === 'EXONERACAO' ? 'bg-red-50 text-red-600' : 
                      o.tipo === 'PAD' ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {o.tipo}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-sm font-bold">
                    {o.professor?.pessoa.nome || o.funcionario?.pessoa.nome}
                  </td>
                  <td className="px-8 py-6 text-sm text-slate-500 italic">
                    {o.documento || '-'}
                  </td>
                  <td className="px-8 py-6">
                    {o.bloqueiaAlocacao ? (
                      <div className="flex items-center gap-2 text-red-600 font-black text-[10px] uppercase">
                        <AlertTriangle size={14} /> Bloqueado
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase">
                        <CheckCircle2 size={14} /> Normal
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Nova Alocação */}
      <AnimatePresence>
        {modalAlocacao && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalAlocacao(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden p-10">
              <h2 className="text-2xl font-black mb-8">Nova Alocação</h2>
              <form onSubmit={handleAlocar} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 mb-2 block">Professor</label>
                    <select 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-blue"
                      value={novaAlocacao.professorId}
                      onChange={e => setNovaAlocacao({...novaAlocacao, professorId: e.target.value})}
                    >
                      <option value="">Selecione um professor</option>
                      {professores.map(p => (
                        <option key={p.id} value={p.id} disabled={p.status !== 'ATIVO'}>
                          {p.pessoa.nome} ({p.status})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 mb-2 block">Turma</label>
                      <select 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-blue"
                        value={novaAlocacao.turmaId}
                        onChange={e => setNovaAlocacao({...novaAlocacao, turmaId: e.target.value})}
                      >
                        <option value="">Selecione</option>
                        {turmas.map(t => <option key={t.id} value={t.id}>{t.codigo}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 mb-2 block">Disciplina</label>
                      <select 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-blue"
                        value={novaAlocacao.disciplinaId}
                        onChange={e => setNovaAlocacao({...novaAlocacao, disciplinaId: e.target.value})}
                      >
                        <option value="">Selecione</option>
                        {disciplinas.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setModalAlocacao(false)} className="flex-1 py-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Cancelar</button>
                  <button type="submit" className="flex-1 py-4 bg-brand-blue text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-blue-500/20">Confirmar Alocação</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Nova Ocorrência */}
      <AnimatePresence>
        {modalOcorrencia && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOcorrencia(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden p-10">
              <h2 className="text-2xl font-black mb-8">Registrar Documento Legal</h2>
              <form onSubmit={handleOcorrencia} className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 mb-2 block">Servidor (Professor)</label>
                    <select 
                      required 
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-blue"
                      onChange={e => setNovaOcorrencia({...novaOcorrencia, professorId: e.target.value})}
                    >
                      <option value="">Selecione o servidor</option>
                      {professores.map(p => <option key={p.id} value={p.id}>{p.pessoa.nome}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 mb-2 block">Tipo de Ato</label>
                      <select 
                        required 
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-blue"
                        value={novaOcorrencia.tipo}
                        onChange={e => setNovaOcorrencia({...novaOcorrencia, tipo: e.target.value})}
                      >
                        <option value="EXONERACAO">EXONERAÇÃO</option>
                        <option value="PAD">PAD / ABANDONO</option>
                        <option value="AFASTAMENTO">AFASTAMENTO</option>
                        <option value="LICENCA">LICENÇA</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 mb-2 block">Data do Ato</label>
                      <input 
                        required 
                        type="date" 
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-blue"
                        value={novaOcorrencia.data}
                        onChange={e => setNovaOcorrencia({...novaOcorrencia, data: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4 mb-2 block">Portaria / Edital / Decreto</label>
                    <input 
                      required 
                      placeholder="Ex: Portaria Nº 983/2025"
                      className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-blue"
                      value={novaOcorrencia.documento}
                      onChange={e => setNovaOcorrencia({...novaOcorrencia, documento: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-6">
                  <button type="button" onClick={() => setModalOcorrencia(false)} className="flex-1 py-4 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Cancelar</button>
                  <button type="submit" className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-red-500/20">Efetivar Registro</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
