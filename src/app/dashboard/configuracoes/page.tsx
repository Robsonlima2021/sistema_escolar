'use client';

import { motion } from 'framer-motion';
import { Settings, Shield, Bell, Users, Database, Globe, Palette, Info } from 'lucide-react';

const sections = [
  {
    title: 'Geral',
    icon: Settings,
    items: [
      { label: 'Informações da Instituição', desc: 'Nome, CNPJ, Endereço e Logotipo', icon: Info },
      { label: 'Ano Letivo', desc: 'Configurar datas e metas de dias letivos', icon: Database },
      { label: 'Localização', desc: 'Fuso horário, Região e Moeda', icon: Globe },
    ]
  },
  {
    title: 'Segurança e Acesso',
    icon: Shield,
    items: [
      { label: 'Cargos e Permissões', desc: 'Gerenciar níveis de acesso administrativo', icon: Shield },
      { label: 'Usuários do Sistema', desc: 'Controle de login e logs de auditoria', icon: Users },
      { label: 'Notificações', desc: 'Alertas de sistema e e-mails automáticos', icon: Bell },
    ]
  },
  {
    title: 'Personalização',
    icon: Palette,
    items: [
      { label: 'Tema Visual', desc: 'Cores da marca (Modo Escuro/Claro)', icon: Palette },
    ]
  }
];

export default function ConfiguracoesPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Configurações</h1>
        <p className="text-slate-500 font-medium text-sm">Ajuste os parâmetros básicos e avançados da sua plataforma.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {sections.map((section, idx) => (
          <motion.div 
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 px-2">
              <section.icon className="text-brand-blue" size={20} />
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">{section.title}</h2>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] overflow-hidden">
              {section.items.map((item, i) => (
                <button 
                  key={item.label}
                  className={`w-full p-8 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-950 transition-all group text-left ${
                    i !== section.items.length - 1 ? 'border-b border-slate-50 dark:border-slate-800/50' : ''
                  }`}
                >
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-brand-blue group-hover:bg-brand-blue-soft transition-all">
                      <item.icon size={22} />
                    </div>
                    <div>
                      <p className="font-black text-slate-900 dark:text-white text-sm">{item.label}</p>
                      <p className="text-xs text-slate-400 font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-300 group-hover:bg-brand-blue group-hover:text-white group-hover:border-brand-blue transition-all">
                    <Settings size={14} />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="p-10 bg-brand-blue-soft/30 rounded-[3rem] border border-brand-blue/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6 text-center md:text-left">
           <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-[1.5rem] flex items-center justify-center text-brand-blue shadow-sm border border-brand-blue/10">
              <Info size={32} />
           </div>
           <div>
              <p className="text-lg font-black text-slate-900 dark:text-white">Versão do Sistema 0.1.0-alpha</p>
              <p className="text-sm text-slate-500 font-medium">Lar de Clara - Gestão Acadêmica Integrada</p>
           </div>
        </div>
        <button className="px-8 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none hover:translate-y-[-2px] transition-all">
           Manual do Gestor
        </button>
      </div>
    </div>
  );
}
