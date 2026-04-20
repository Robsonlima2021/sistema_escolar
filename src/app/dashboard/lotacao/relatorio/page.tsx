'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  Building2, 
  UserCheck, 
  AlertTriangle, 
  MapPin,
  Calendar,
  FileText
} from 'lucide-react';

export default function RelatorioLotacao() {
  const [analise, setAnalise] = useState<any>(null);
  const [analisePedagogica, setAnalisePedagogica] = useState<any[]>([]);
  const [instituicao, setInstituicao] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resList = await fetch('/api/instituicoes');
        const escolas = await resList.json();
        const main = escolas[0];
        setInstituicao(main);

        const [resA, resP] = await Promise.all([
          fetch(`/api/instituicoes/${main.id}/carencias`),
          fetch(`/api/instituicoes/${main.id}/carencias-pedagogicas`)
        ]);

        setAnalise(await resA.json());
        setAnalisePedagogica(await resP.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-10">Gerando Relatório...</div>;
  if (!instituicao) return <div className="p-10 text-red-500">Erro: Instituição não encontrada.</div>;

  return (
    <div className="bg-white min-h-screen p-8 md:p-16 max-w-5xl mx-auto print:p-0 print:m-0">
      {/* Botão de Impressão (Fica oculto na impressão) */}
      <div className="mb-10 flex justify-between items-center print:hidden bg-slate-50 p-6 rounded-2xl border border-slate-200">
        <div>
          <h2 className="font-bold text-slate-700">Relatório de Lotação Caucaia 2026</h2>
          <p className="text-sm text-slate-500">Visualização prévia do documento oficial.</p>
        </div>
        <button 
          onClick={() => window.print()}
          className="bg-brand-blue text-white px-8 py-3 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-brand-blue-hover transition-colors shadow-lg shadow-blue-500/20"
        >
          Imprimir / Salvar PDF
        </button>
      </div>

      {/* CABEÇALHO OFICIAL */}
      <div className="border-b-4 border-slate-900 pb-8 flex justify-between items-start">
        <div className="flex gap-6 items-center">
          <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center border-2 border-slate-200">
            <Building2 size={40} className="text-slate-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
              Secretaria Municipal de Educação de Caucaia
            </h1>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">
              Diretoria de Recursos Humanos - Relatório de Lotação 2026
            </p>
            <div className="mt-2 flex gap-4 text-xs font-bold text-slate-400">
              <span className="flex items-center gap-1"><MapPin size={12} /> {instituicao.endereco}</span>
              <span>INEP: {instituicao.codigoINEP}</span>
            </div>
          </div>
        </div>
        <div className="text-right">
           <div className="text-3xl font-black text-slate-900 italic">2026.1</div>
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Ano Letivo</p>
        </div>
      </div>

      {/* CORPO DO RELATÓRIO */}
      <div className="mt-12 space-y-12">
        
        {/* Identificação da Unidade */}
        <section>
          <div className="bg-slate-900 text-white px-6 py-2 uppercase text-xs font-black tracking-widest inline-block mb-4 italic">
            1. Identificação da Unidade Escolar
          </div>
          <div className="grid grid-cols-2 gap-8 border-2 border-slate-100 p-6 rounded-xl">
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome da Instituição</p>
                <p className="font-bold text-slate-900 uppercase">{instituicao.nome}</p>
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Regime de Ensino</p>
                <p className="font-bold text-slate-900 uppercase">{instituicao.isTempoIntegral ? 'Tempo Integral' : 'Parcial'}</p>
             </div>
          </div>
        </section>

        {/* Quadro Q2 Analysis */}
        <section className="break-inside-avoid">
          <div className="bg-slate-900 text-white px-6 py-2 uppercase text-xs font-black tracking-widest inline-block mb-4 italic">
            2. Análise do Quadro de Apoio (Q2)
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b-2 border-slate-200">
                <th className="px-4 py-3 text-left text-[10px] font-black text-slate-500 uppercase">Função</th>
                <th className="px-4 py-3 text-center text-[10px] font-black text-slate-500 uppercase">Necessário</th>
                <th className="px-4 py-3 text-center text-[10px] font-black text-slate-500 uppercase">Existente</th>
                <th className="px-4 py-3 text-center text-[10px] font-black text-slate-500 uppercase">Saldo (Carência)</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(analise?.carencias?.carencias || {}).map(([key, valor]: [string, any]) => {
                const atual = (analise?.carencias?.atual as any)?.[key] || 0;
                const saldo = valor - atual;
                return (
                  <tr key={key} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="px-4 py-4 text-xs font-bold text-slate-700 uppercase">{key.replace(/([A-Z])/g, ' $1')}</td>
                    <td className="px-4 py-4 text-center text-xs font-bold text-slate-900">{valor}</td>
                    <td className="px-4 py-4 text-center text-xs font-bold text-slate-900">{atual}</td>
                    <td className={`px-4 py-4 text-center text-xs font-black ${saldo > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {saldo > 0 ? `- ${saldo}` : 'OK'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        {/* Quadro de Carências Pedagógicas */}
        <section className="break-inside-avoid">
          <div className="bg-slate-900 text-white px-6 py-2 uppercase text-xs font-black tracking-widest inline-block mb-4 italic">
            3. Carências Pedagógicas e Afastamentos (Sala de Aula)
          </div>
          {analisePedagogica.length > 0 ? (
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b-2 border-slate-200">
                  <th className="px-4 py-3 text-left text-[10px] font-black text-slate-500 uppercase">Turma</th>
                  <th className="px-4 py-3 text-left text-[10px] font-black text-slate-500 uppercase">Disciplina</th>
                  <th className="px-4 py-3 text-center text-[10px] font-black text-slate-500 uppercase">Motivo</th>
                  <th className="px-4 py-3 text-right text-[10px] font-black text-slate-500 uppercase">Déficit h/a</th>
                </tr>
              </thead>
              <tbody>
                {analisePedagogica.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-100">
                    <td className="px-4 py-4 text-xs font-bold text-slate-900">{item.turma}</td>
                    <td className="px-4 py-4 text-xs font-bold text-slate-700 uppercase">{item.disciplina}</td>
                    <td className="px-4 py-4 text-center">
                      <span className={`px-3 py-1 rounded text-[9px] font-black uppercase ${item.motivo === 'CARGA INCOMPLETA' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'}`}>
                        {item.motivo}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right text-xs font-black text-red-600">
                      {item.cargaObrigatoria - item.cargaAlocada}h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 border-2 border-emerald-100 bg-emerald-50 rounded-xl text-center">
              <p className="text-xs font-bold text-emerald-700 uppercase">Nenhuma carência direta detectada nesta unidade.</p>
            </div>
          )}
        </section>

        {/* CAMPO DE ASSINATURAS */}
        <section className="pt-20 break-inside-avoid">
           <div className="grid grid-cols-2 gap-20">
              <div className="text-center space-y-2">
                 <div className="border-t-2 border-slate-300 pt-3">
                    <p className="text-[10px] font-black text-slate-900 uppercase">Diretor(a) da Unidade Escolar</p>
                    <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Assinatura e Carimbo</p>
                 </div>
              </div>
              <div className="text-center space-y-2">
                 <div className="border-t-2 border-slate-300 pt-3">
                    <p className="text-[10px] font-black text-slate-900 uppercase">Coordenadoria de RH - SME Caucaia</p>
                    <p className="text-[8px] text-slate-400 uppercase tracking-widest font-bold">Assinatura e Carimbo</p>
                 </div>
              </div>
           </div>
           
           <div className="mt-20 text-center">
              <p className="text-[10px] font-black text-slate-300 uppercase italic">
                Documento gerado eletronicamente em {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}
              </p>
           </div>
        </section>

      </div>
    </div>
  );
}
