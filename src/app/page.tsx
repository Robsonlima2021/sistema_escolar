'use client';

import { motion } from 'framer-motion';
import { LogIn, ShieldCheck, Heart, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/brand/logo';

export default function Home() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.erro || 'Erro ao realizar login');
      }

      // Redirecionar para o dashboard
      router.push('/dashboard');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro inesperado ao realizar login');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-slate-950 overflow-hidden font-sans">
      {/* Left Side: Branding and Hero */}
      <div className="hidden lg:flex flex-col justify-center p-24 bg-brand-blue relative">
        <div className="absolute top-0 right-0 bottom-0 left-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-[100px]" />
        
        <motion.div 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="relative z-10 space-y-8"
        >
          <div className="flex items-center gap-6">
            <div className="p-4 bg-white rounded-3xl shadow-2xl">
              <Logo size={100} />
            </div>
            <div className="text-white">
              <h1 className="text-5xl font-black tracking-tighter uppercase leading-tight">Lar de Clara</h1>
              <p className="text-xl font-medium text-blue-100 uppercase tracking-[0.2em] mt-1">Paz e Bem</p>
            </div>
          </div>
          
          <h2 className="text-4xl font-bold text-white/90 leading-tight max-w-lg">
            Gestão Escolar com Amor e <span className="text-white underline decoration-white/30">Eficiência</span>.
          </h2>
          
          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-white/20">
            <div>
              <p className="text-3xl font-black text-white">200+</p>
              <p className="text-sm text-blue-100 font-bold uppercase tracking-wider">Dias Letivos/Ano</p>
            </div>
            <div>
              <p className="text-3xl font-black text-white">100%</p>
              <p className="text-sm text-blue-100 font-bold uppercase tracking-wider">Conformidade LDB</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex items-center justify-center p-8 relative">
        <div className="absolute top-0 right-0 p-8 flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
           <Heart size={14} className="text-red-500" /> Institucional Lar de Clara
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-md space-y-12"
        >
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">Seja bem-vindo</h3>
            <p className="text-slate-500 font-medium">Insira seus dados para acessar o portal administrativo.</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {erro && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-3"
              >
                <AlertCircle size={16} />
                {erro}
              </motion.div>
            )}
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">E-mail Corporativo</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@lardclara.org"
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 focus:ring-4 focus:ring-brand-blue/10 focus:border-brand-blue outline-none transition-all duration-300"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Sua Senha</label>
                <a href="#" className="text-xs font-bold text-brand-blue hover:underline">Esqueceu?</a>
              </div>
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 focus:ring-4 focus:ring-brand-blue/10 focus:border-brand-blue outline-none transition-all duration-300"
              />
            </div>

            <motion.button
              type="submit"
              disabled={carregando}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full py-5 bg-brand-blue hover:bg-brand-blue-hover text-white font-black rounded-2xl shadow-2xl shadow-blue-500/30 flex items-center justify-center gap-3 transition-all duration-300 uppercase tracking-widest text-sm ${
                carregando ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {carregando ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <LogIn size={20} />
              )}
              {carregando ? 'Verificando...' : 'Entrar no Lar de Clara'}
            </motion.button>
          </form>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-900 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            <span>© 2026 LAR DE CLARA</span>
            <span className="flex items-center gap-2"><ShieldCheck size={14} /> Sistema Criptografado</span>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
