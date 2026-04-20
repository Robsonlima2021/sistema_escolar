'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Plus, 
  Search, 
  MoreHorizontal, 
  Mail, 
  Phone, 
  MapPin, 
  Trash2, 
  Edit3,
  X,
  Check,
  AlertCircle
} from 'lucide-react';

export default function GestaoInstituicoes() {
  const [instituicoes, setInstituicoes] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<any>(null);
  const [busca, setBusca] = useState('');
  
  // Form State
  const [formData, setFormData] = useState({
    nome: '',
    codigoINEP: '',
    tipo: 'REGULAR',
    isTempoIntegral: false,
    endereco: '',
    email: '',
    telefone: '',
    logoUrl: ''
  });

  const carregarInstituicoes = async () => {
    setCarregando(true);
    const res = await fetch('/api/instituicoes');
    const data = await res.json();
    setInstituicoes(Array.isArray(data) ? data : []);
    setCarregando(false);
  };

  useEffect(() => {
    carregarInstituicoes();
  }, []);

  const abrirModal = (escola: any = null) => {
    if (escola) {
      setEditando(escola);
      setFormData({
        nome: escola.nome,
        codigoINEP: escola.codigoINEP || '',
        tipo: escola.tipo,
        isTempoIntegral: escola.isTempoIntegral,
        endereco: escola.endereco || '',
        email: escola.email || '',
        telefone: escola.telefone || '',
        logoUrl: escola.logoUrl || ''
      });
    } else {
      setEditando(null);
      setFormData({
        nome: '',
        codigoINEP: '',
        tipo: 'REGULAR',
        isTempoIntegral: false,
        endereco: '',
        email: '',
        telefone: '',
        logoUrl: ''
      });
    }
    setModalAberto(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editando ? `/api/instituicoes/${editando.id}` : '/api/instituicoes';
    const method = editando ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      setModalAberto(false);
      carregarInstituicoes();
    }
  };

  const handlesTableDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta instituição?')) {
      const res = await fetch(`/api/instituicoes/${id}`, { method: 'DELETE' });
      if (res.ok) carregarInstituicoes();
    }
  };

  const filteredEscolas = instituicoes.filter(e => 
    e.nome.toLowerCase().includes(busca.toLowerCase()) || 
    e.codigoINEP?.includes(busca)
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white uppercase italic">
            Gestão de <span className="text-brand-blue">Instituições</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">Administração centralizada da rede escolar municipal.</p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => abrirModal()}
          className="px-8 py-4 bg-brand-blue hover:bg-brand-blue-hover text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all"
        >
          <Plus size={20} /> Cadastrar Nova Unidade
        </motion.button>
      </div>

      {/* Barra de Busca */}
      <div className="relative max-w-xl">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text"
          placeholder="Buscar por nome ou código INEP..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="w-full pl-16 pr-6 py-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm focus:ring-4 focus:ring-brand-blue/10 outline-none transition-all"
        />
      </div>

      {/* Grid de Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {carregando ? (
           [1,2,3,4,5,6].map(i => (
             <div key={i} className="h-64 bg-slate-100 dark:bg-slate-900 animate-pulse rounded-[2.5rem]" />
           ))
        ) : filteredEscolas.map((escola) => (
          <motion.div
            key={escola.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 hover:shadow-2xl hover:shadow-slate-200/50 dark:hover:shadow-none transition-all duration-500 relative overflow-hidden"
          >
            {/* Logo/Icon Area */}
            <div className="flex justify-between items-start mb-8">
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                {escola.logoUrl ? (
                  <img src={escola.logoUrl} alt={escola.nome} className="w-full h-full object-cover rounded-3xl" />
                ) : (
                  <Building2 size={32} className="text-brand-blue" />
                )}
              </div>
              <div className="flex gap-2">
                 <button onClick={() => abrirModal(escola)} className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-brand-blue hover:bg-brand-blue/5 rounded-2xl transition-all">
                    <Edit3 size={18} />
                 </button>
                 <button onClick={() => handlesTableDelete(escola.id)} className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all">
                    <Trash2 size={18} />
                 </button>
              </div>
            </div>

            {/* Info */}
            <div className="space-y-4">
              <div>
                <div className="flex gap-2 mb-2">
                   <span className="px-3 py-1 bg-brand-blue-soft text-brand-blue text-[10px] font-black uppercase tracking-widest rounded-full">
                     {escola.tipo}
                   </span>
                   {escola.isTempoIntegral && (
                     <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-full">
                        Integral
                     </span>
                   )}
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight uppercase italic tracking-tighter group-hover:text-brand-blue transition-colors">
                  {escola.nome}
                </h3>
                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">INEP: {escola.codigoINEP || 'N/A'}</p>
              </div>

              <div className="pt-6 border-t border-slate-50 dark:border-slate-800 space-y-3">
                 {escola.endereco && (
                   <div className="flex items-center gap-3 text-slate-500 text-xs font-medium">
                     <MapPin size={14} className="text-slate-300" /> {escola.endereco}
                   </div>
                 )}
                 {escola.email && (
                   <div className="flex items-center gap-3 text-slate-500 text-xs font-medium">
                     <Mail size={14} className="text-slate-300" /> {escola.email}
                   </div>
                 )}
                 {escola.telefone && (
                   <div className="flex items-center gap-3 text-slate-500 text-xs font-medium">
                     <Phone size={14} className="text-slate-300" /> {escola.telefone}
                   </div>
                 )}
              </div>
            </div>

            {/* Decorative background element */}
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-500">
               <Building2 size={160} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal de Cadastro/Edição */}
      <AnimatePresence>
        {modalAberto && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-950 w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden border border-white/20"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <div>
                    <h2 className="text-3xl font-black tracking-tighter uppercase italic text-slate-900 dark:text-white">
                      {editando ? 'Editar' : 'Nova'} <span className="text-brand-blue">Instituição</span>
                    </h2>
                    <p className="text-sm text-slate-500 font-medium">Preencha os dados oficiais da unidade escolar.</p>
                  </div>
                  <button 
                    onClick={() => setModalAberto(false)}
                    className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-red-500 transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome da Instituição</label>
                       <input 
                         required
                         type="text"
                         value={formData.nome}
                         onChange={(e) => setFormData({...formData, nome: e.target.value})}
                         className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all"
                         placeholder="Ex: Escola Municipal..."
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Código INEP</label>
                       <input 
                         type="text"
                         value={formData.codigoINEP}
                         onChange={(e) => setFormData({...formData, codigoINEP: e.target.value})}
                         className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all"
                         placeholder="00000000"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tipo de Unidade</label>
                       <select 
                         value={formData.tipo}
                         onChange={(e) => setFormData({...formData, tipo: e.target.value})}
                         className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all"
                       >
                         <option value="REGULAR">Regular</option>
                         <option value="INDIGENA">Indígena</option>
                         <option value="QUILOMBOLA">Quilombola</option>
                         <option value="CAMPO">Escola do Campo</option>
                       </select>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">E-mail de Contato</label>
                       <input 
                         type="email"
                         value={formData.email}
                         onChange={(e) => setFormData({...formData, email: e.target.value})}
                         className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all"
                         placeholder="escola@sme.caucaia.ce.gov.br"
                       />
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Telefone/WhatsApp</label>
                       <input 
                         type="text"
                         value={formData.telefone}
                         onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                         className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 outline-none focus:ring-4 focus:ring-brand-blue/10 transition-all"
                         placeholder="(85) 00000-0000"
                       />
                    </div>

                    <div className="md:col-span-2 p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center justify-between group cursor-pointer"
                         onClick={() => setFormData({...formData, isTempoIntegral: !formData.isTempoIntegral})}>
                       <div className="flex items-center gap-4">
                          <div className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all ${formData.isTempoIntegral ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300'}`}>
                            {formData.isTempoIntegral && <Check size={16} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">Unidade de Tempo Integral</p>
                            <p className="text-[10px] font-medium text-slate-400">Esta unidade segue a matriz curricular estendida.</p>
                          </div>
                       </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <button 
                      type="button"
                      onClick={() => setModalAberto(false)}
                      className="flex-1 py-5 bg-slate-100 dark:bg-slate-900 text-slate-500 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-200 transition-all"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit"
                      className="flex-[2] py-5 bg-brand-blue text-white font-black uppercase text-xs tracking-widest rounded-2xl shadow-xl shadow-blue-500/20 hover:bg-brand-blue-hover transition-all"
                    >
                      {editando ? 'Salvar Alterações' : 'Confirmar Cadastro'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
