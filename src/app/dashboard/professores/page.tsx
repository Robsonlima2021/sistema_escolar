'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, User, GraduationCap, Clock, Award, MoreVertical, X, Mail, Camera, Loader2 } from 'lucide-react';

export default function ProfessoresPage() {
  const [professores, setProfessores] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [professorEditando, setProfessorEditando] = useState<any>(null);
  const [carregando, setCarregando] = useState(true);
  const [todasDisciplinas, setTodasDisciplinas] = useState<any[]>([]);
  const [subindoImagem, setSubindoImagem] = useState(false);
  
  // Form state
  const [formProfessor, setFormProfessor] = useState({
    nome: '',
    email: '',
    dataNascimento: '',
    titulacao: 'Graduação',
    cargaHorariaMax: 2400, // 40h em minutos
    tipoContrato: 'CLT',
    avatarUrl: '',
    disciplinasIds: [] as string[]
  });

  const carregarProfessores = async () => {
    try {
      const resp = await fetch('/api/professores');
      const dados = await resp.json();
      // Filtrar apenas ATIVOS
      setProfessores((dados || []).filter((p: any) => p.status === 'ATIVO'));
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  };

  const carregarTodasDisciplinas = async () => {
    try {
      const resp = await fetch('/api/disciplinas');
      const dados = await resp.json();
      setTodasDisciplinas(dados || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    carregarProfessores();
    carregarTodasDisciplinas();
  }, []);

  const abrirModalCriar = () => {
    setProfessorEditando(null);
    setFormProfessor({ nome: '', email: '', dataNascimento: '', titulacao: 'Graduação', cargaHorariaMax: 2400, tipoContrato: 'CLT', avatarUrl: '', disciplinasIds: [] });
    setModalAberto(true);
  };

  const abrirModalEditar = (prof: any) => {
    setProfessorEditando(prof);
    setFormProfessor({
      nome: prof.pessoa.nome,
      email: prof.pessoa.usuario?.email || '',
      dataNascimento: prof.pessoa.dataNascimento ? new Date(prof.pessoa.dataNascimento).toISOString().split('T')[0] : '',
      titulacao: prof.titulacao,
      cargaHorariaMax: prof.cargaHorariaMax,
      tipoContrato: prof.tipoContrato,
      avatarUrl: prof.pessoa.avatarUrl || '',
      disciplinasIds: prof.disciplinas?.map((d: any) => d.id) || []
    });
    setModalAberto(true);
  };

  const handleExcluir = async (id: string, nome: string) => {
    if (!confirm(`Deseja realmente exonerar/desativar o professor "${nome}"?`)) return;

    try {
      const resp = await fetch(`/api/professores?id=${id}`, { method: 'DELETE' });
      if (resp.ok) {
        carregarProfessores();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao desativar professor');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubindoImagem(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const resp = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const dados = await resp.json();
      if (resp.ok) {
        setFormProfessor({ ...formProfessor, avatarUrl: dados.url });
      } else {
        alert(dados.erro || 'Erro no upload');
      }
    } catch (err) {
      alert('Erro ao conectar com o servidor de upload');
    } finally {
      setSubindoImagem(false);
    }
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = professorEditando ? `/api/professores?id=${professorEditando.id}` : '/api/professores';
      const method = professorEditando ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({...formProfessor, cargaHorariaMax: Number(formProfessor.cargaHorariaMax)})
      });
      if (resp.ok) {
        setModalAberto(false);
        carregarProfessores();
      } else {
        const err = await resp.json();
        alert(err.erro || 'Erro ao salvar professor');
      }
    } catch (err) {
      alert('Erro de conexão');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Corpo Docente</h1>
          <p className="text-slate-500 text-sm">Gerencie os professores e suas habilitações acadêmicas.</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={abrirModalCriar}
          className="bg-[#1D70B8] hover:bg-[#15558c] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20"
        >
          <Plus size={20} />
          Contratar Professor
        </motion.button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar professor..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 text-xs uppercase font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4">Professor</th>
              <th className="px-6 py-4">Titulação</th>
              <th className="px-6 py-4">Carga Horária</th>
              <th className="px-6 py-4">Contrato</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {carregando ? (
               <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-400">Carregando professores...</td></tr>
            ) : professores.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-10 text-center text-slate-400">Nenhum professor cadastrado.</td></tr>
            ) : professores.map((prof) => (
              <tr key={prof.id} className="hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/30 rounded-lg flex items-center justify-center overflow-hidden">
                      {prof.pessoa.avatarUrl ? (
                         <img src={prof.pessoa.avatarUrl || undefined} className="w-full h-full object-cover" />
                      ) : (
                         <GraduationCap size={20} className="text-[#1D70B8]" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{prof.pessoa.nome}</p>
                      <p className="text-xs text-slate-400">{prof.pessoa.usuario?.email || 'Sem conta vinculada'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Award size={14} className="text-slate-400" />
                    <span className="text-sm font-medium">{prof.titulacao}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-slate-400" />
                    <span className="text-sm">{prof.cargaHorariaMax / 60}h semanais</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md text-[10px] font-bold uppercase">
                    {prof.tipoContrato}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => abrirModalEditar(prof)}
                      className="p-2 text-slate-400 hover:text-brand-blue hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                    >
                      <User size={18} />
                    </button>
                    <button 
                      onClick={() => handleExcluir(prof.id, prof.pessoa.nome)}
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

      {/* Modal de Contratação */}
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
              className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h3 className="text-xl font-bold">
                  {professorEditando ? 'Editar Cadastro' : 'Contratar Professor'}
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
                      value={formProfessor.nome}
                      onChange={(e) => setFormProfessor({...formProfessor, nome: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">E-mail Corporativo</label>
                    <input 
                      required
                      type="email" 
                      value={formProfessor.email}
                      onChange={(e) => setFormProfessor({...formProfessor, email: e.target.value})}
                      placeholder="prof@escola.com"
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Data Nascimento</label>
                    <input 
                      required
                      type="date" 
                      value={formProfessor.dataNascimento}
                      onChange={(e) => setFormProfessor({...formProfessor, dataNascimento: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Titulação Acadêmica</label>
                    <select 
                      value={formProfessor.titulacao}
                      onChange={(e) => setFormProfessor({...formProfessor, titulacao: e.target.value})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option>Graduação</option>
                      <option>Especialização</option>
                      <option>Mestrado</option>
                      <option>Doutorado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Carga Horária (em mins/semana)</label>
                    <input 
                      type="number" 
                      value={formProfessor.cargaHorariaMax}
                      onChange={(e) => setFormProfessor({...formProfessor, cargaHorariaMax: Number(e.target.value)})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Foto do Professor</label>
                    <div className="flex items-center gap-6 p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-brand-blue transition-colors relative group">
                      <div className="w-24 h-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                        {subindoImagem ? (
                          <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
                        ) : formProfessor.avatarUrl ? (
                          <img src={formProfessor.avatarUrl} className="w-full h-full object-cover" />
                        ) : (
                          <Camera className="w-8 h-8 text-slate-300" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">Selecione uma imagem</p>
                        <p className="text-[10px] text-slate-400 font-medium mb-3">Formatos: JPG, PNG ou WEBP. Máx: 5MB.</p>
                        <label className="inline-flex items-center px-4 py-2 bg-white dark:bg-slate-900 text-brand-blue text-xs font-black uppercase tracking-widest rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-brand-blue hover:text-white hover:border-brand-blue transition-all shadow-sm">
                          {formProfessor.avatarUrl ? 'Trocar Imagem' : 'Escolher Arquivo'}
                          <input type="file" className="hidden" accept="image/*" onChange={handleUpload} disabled={subindoImagem} />
                        </label>
                      </div>

                      {formProfessor.avatarUrl && (
                        <button 
                          type="button"
                          onClick={() => setFormProfessor({...formProfessor, avatarUrl: ''})}
                          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 rounded-full hover:bg-red-50 dark:hover:bg-red-950/20 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="col-span-2 space-y-3">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Disciplinas de Habilitação</label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                      {todasDisciplinas.map((disc) => (
                        <label key={disc.id} className="flex items-center gap-3 p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl cursor-pointer transition-colors group">
                          <input 
                            type="checkbox"
                            checked={formProfessor.disciplinasIds.includes(disc.id)}
                            onChange={(e) => {
                              const ids = [...formProfessor.disciplinasIds];
                              if (e.target.checked) {
                                ids.push(disc.id);
                              } else {
                                const index = ids.indexOf(disc.id);
                                if (index > -1) ids.splice(index, 1);
                              }
                              setFormProfessor({...formProfessor, disciplinasIds: ids});
                            }}
                            className="w-4 h-4 rounded text-brand-blue focus:ring-brand-blue"
                          />
                          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 group-hover:text-brand-blue transition-colors">
                            {disc.nome} ({disc.codigo})
                          </span>
                        </label>
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium italic">Selecione todas as matérias que este docente está apto a lecionar.</p>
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
                    {professorEditando ? 'Salvar Alterações' : 'Confirmar Contratação'}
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
