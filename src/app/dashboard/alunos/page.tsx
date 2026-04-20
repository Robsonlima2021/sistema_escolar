'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, User, Mail, Calendar, Hash, MoreVertical, X } from 'lucide-react';

export default function AlunosPage() {
  const [alunos, setAlunos] = useState<any[]>([]);
  const [turmas, setTurmas] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [alunoEditando, setAlunoEditando] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
  
  // Form state
  const [formAluno, setFormAluno] = useState({
    nome: '',
    dataNascimento: '',
    cpf: '',
    genero: 'M',
    turmaId: ''
  });

  const carregarDados = async () => {
    try {
      setCarregando(true);
      const [respAlunos, respTurmas] = await Promise.all([
        fetch('/api/alunos'),
        fetch('/api/turmas')
      ]);
      const dados = await respAlunos.json();
      // Filtrar apenas ATIVOS
      setAlunos((dados || []).filter((a: any) => a.status !== 'INATIVO'));
      setTurmas(await respTurmas.json());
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
    setAlunoEditando(null);
    setFormAluno({ nome: '', dataNascimento: '', cpf: '', genero: 'M', turmaId: '' });
    setModalAberto(true);
  };

  const abrirModalEditar = (aluno: any) => {
    setAlunoEditando(aluno);
    setFormAluno({
      nome: aluno.pessoa.usuario.nome,
      dataNascimento: aluno.pessoa.dataNascimento ? new Date(aluno.pessoa.dataNascimento).toISOString().split('T')[0] : '',
      cpf: aluno.pessoa.cpf || '',
      genero: aluno.pessoa.genero || 'M',
      turmaId: aluno.turmaId || ''
    });
    setModalAberto(true);
  };

  const handleExcluir = async (id: string, nome: string) => {
    if (!confirm(`Deseja realmente desativar a matrícula de "${nome}"?`)) return;

    try {
      const resp = await fetch(`/api/alunos?id=${id}`, { method: 'DELETE' });
      if (resp.ok) {
        carregarDados();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao desativar aluno');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = alunoEditando ? `/api/alunos?id=${alunoEditando.id}` : '/api/alunos';
      const method = alunoEditando ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formAluno)
      });
      if (resp.ok) {
        setModalAberto(false);
        carregarDados();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao salvar aluno');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Gestão de Alunos</h1>
          <p className="text-slate-500 text-sm">Visualize e gerencie as matrículas da sua instituição.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={abrirModalCriar}
          className="bg-[#1D70B8] hover:bg-[#15558c] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20"
        >
          <Plus size={20} />
          Nova Matrícula
        </motion.button>
      </div>

      {/* Tabela de Alunos */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar aluno..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-xs uppercase font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4">Aluno</th>
              <th className="px-6 py-4">Matrícula</th>
              <th className="px-6 py-4">Turma / Série</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Data Matrícula</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {carregando ? (
               <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-400">Carregando alunos...</td></tr>
            ) : alunos.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-400">Nenhum aluno cadastrado.</td></tr>
            ) : alunos.map((aluno) => (
              <tr key={aluno.id} className="hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                      <User size={20} className="text-slate-500" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{aluno.pessoa.usuario.nome}</p>
                      <p className="text-xs text-slate-400">{aluno.pessoa.usuario.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-mono text-slate-500">{aluno.matricula}</td>
                <td className="px-6 py-4">
                  {aluno.turma ? (
                    <div>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{aluno.turma.codigo}</p>
                      <p className="text-[10px] text-slate-400 uppercase font-black">{aluno.turma.serie.nome}</p>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-300 italic">Não enturmado</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-md text-[10px] font-bold uppercase">
                    {aluno.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">
                  {new Date(aluno.dataMatricula).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-6 py-4 text-right">
                   <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => abrirModalEditar(aluno)}
                      className="p-2 text-slate-400 hover:text-brand-blue hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                    >
                      <User size={18} />
                    </button>
                    <button 
                      onClick={() => handleExcluir(aluno.id, aluno.pessoa.usuario.nome)}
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

      {/* Modal de Matrícula */}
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
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="text-xl font-bold">
                  {alunoEditando ? 'Editar Matrícula' : 'Nova Matrícula'}
                </h3>
                <button onClick={() => setModalAberto(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
              </div>

              <form onSubmit={handleSalvar} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-2">Nome Completo</label>
                    <input 
                      required
                      type="text" 
                      value={formAluno.nome}
                      onChange={(e) => setFormAluno({...formAluno, nome: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Data Nascimento</label>
                    <input 
                      required
                      type="date" 
                      value={formAluno.dataNascimento}
                      onChange={(e) => setFormAluno({...formAluno, dataNascimento: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Turma / Série</label>
                    <select 
                      value={formAluno.turmaId}
                      onChange={(e) => setFormAluno({...formAluno, turmaId: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                    >
                      <option value="">Apenas Matrícula (Sem Turma)</option>
                      {turmas.map(t => (
                        <option key={t.id} value={t.id}>{t.codigo} - {t.serie.nome} ({t.turno})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">CPF (Opcional)</label>
                    <input 
                      type="text" 
                      value={formAluno.cpf}
                      onChange={(e) => setFormAluno({...formAluno, cpf: e.target.value})}
                      placeholder="000.000.000-00"
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setModalAberto(false)}
                    className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-[#1D70B8] hover:bg-[#15558c] text-white font-bold rounded-xl shadow-lg shadow-blue-500/20"
                  >
                    {alunoEditando ? 'Salvar Alterações' : 'Confirmar Matrícula'}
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
