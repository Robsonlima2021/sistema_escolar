'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, User, Briefcase, Building2, Clock, MoreVertical, X } from 'lucide-react';

export default function FuncionariosPage() {
  const [funcionarios, setFuncionarios] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [funcionarioEditando, setFuncionarioEditando] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
  
  const [formFuncionario, setFormFuncionario] = useState({
    nome: '',
    email: '',
    cargo: '',
    departamento: 'Administrativo',
    turno: 'Manhã'
  });

  const carregarFuncionarios = async () => {
    try {
      const resp = await fetch('/api/funcionarios');
      const dados = await resp.json();
      setFuncionarios(dados);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarFuncionarios();
  }, []);

  const abrirModalCriar = () => {
    setFuncionarioEditando(null);
    setFormFuncionario({ nome: '', email: '', cargo: '', departamento: 'Administrativo', turno: 'Manhã' });
    setModalAberto(true);
  };

  const abrirModalEditar = (func: any) => {
    setFuncionarioEditando(func);
    setFormFuncionario({
      nome: func.pessoa.usuario.nome,
      email: func.pessoa.usuario.email,
      cargo: func.cargo,
      departamento: func.departamento,
      turno: func.turno
    });
    setModalAberto(true);
  };

  const handleExcluir = async (id: string, nome: string) => {
    if (!confirm(`Deseja realmente desativar o registro de "${nome}"?`)) return;

    try {
      const resp = await fetch(`/api/funcionarios?id=${id}`, { method: 'DELETE' });
      if (resp.ok) {
        carregarFuncionarios();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao desativar funcionário');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = funcionarioEditando ? `/api/funcionarios?id=${funcionarioEditando.id}` : '/api/funcionarios';
      const method = funcionarioEditando ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formFuncionario)
      });
      if (resp.ok) {
        setModalAberto(false);
        carregarFuncionarios();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao salvar funcionário');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Colaboradores</h1>
          <p className="text-slate-500 text-sm">Gestão de administrativos, limpeza, segurança e TI.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={abrirModalCriar}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <Plus size={20} />
          Admitir Colaborador
        </motion.button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-xs uppercase font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4">Colaborador</th>
              <th className="px-6 py-4">Cargo / Departamento</th>
              <th className="px-6 py-4">Turno</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {carregando ? (
               <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400">Carregando colaboradores...</td></tr>
            ) : funcionarios.length === 0 ? (
               <tr><td colSpan={4} className="px-6 py-10 text-center text-slate-400">Nenhum registro.</td></tr>
            ) : funcionarios.map((func) => (
              <tr key={func.id} className="hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg flex items-center justify-center">
                      <User size={16} className="text-emerald-500" />
                    </div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{func.pessoa.usuario.nome}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-slate-900 dark:text-white">{func.cargo}</div>
                  <div className="text-xs text-slate-400">{func.departamento}</div>
                </td>
                <td className="px-6 py-4 text-sm font-medium text-slate-500">{func.turno}</td>
                <td className="px-6 py-4 text-right">
                   <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => abrirModalEditar(func)}
                      className="p-2 text-slate-400 hover:text-brand-blue hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                    >
                      <User size={18} />
                    </button>
                    <button 
                      onClick={() => handleExcluir(func.id, func.pessoa.usuario.nome)}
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
                  {funcionarioEditando ? 'Editar Cadastro' : 'Admitir Colaborador'}
                </h3>
                <button onClick={() => setModalAberto(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
              </div>
              
              <form onSubmit={handleSalvar} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Nome Completo</label>
                  <input required className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" value={formFuncionario.nome} onChange={e => setFormFuncionario({...formFuncionario, nome: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">E-mail</label>
                  <input required type="email" className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" value={formFuncionario.email} onChange={e => setFormFuncionario({...formFuncionario, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Cargo</label>
                  <input required placeholder="ex: Auxiliar de TI" className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white" value={formFuncionario.cargo} onChange={e => setFormFuncionario({...formFuncionario, cargo: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Departamento</label>
                    <select className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none text-slate-900 dark:text-white" value={formFuncionario.departamento} onChange={e => setFormFuncionario({...formFuncionario, departamento: e.target.value})}>
                      <option>Administrativo</option>
                      <option>TI</option>
                      <option>Segurança</option>
                      <option>Limpeza</option>
                      <option>Cozinha</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Turno</label>
                    <select className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none text-slate-900 dark:text-white" value={formFuncionario.turno} onChange={e => setFormFuncionario({...formFuncionario, turno: e.target.value})}>
                      <option>Manhã</option>
                      <option>Tarde</option>
                      <option>Noite</option>
                      <option>Integral</option>
                    </select>
                  </div>
                </div>
                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setModalAberto(false)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl text-slate-600 dark:text-slate-400">Cancelar</button>
                  <button type="submit" className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20">
                    {funcionarioEditando ? 'Salvar Alterações' : 'Admitir Colaborador'}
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
