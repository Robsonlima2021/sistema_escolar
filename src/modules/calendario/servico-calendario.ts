import { RepositorioCalendario, CriarEventoDTO } from './repositorio-calendario';
import { ErroRegraNegocio } from '@/lib/erros';

const repositorio = new RepositorioCalendario();

export class ServicoCalendario {
  async registrarEvento(dados: CriarEventoDTO) {
    // Regra: Bloqueio de agendamento em dias não letivos se for aula regular
    if (dados.tipo === 'AULA' && !dados.ehLetivo) {
      throw new ErroRegraNegocio('Não é possível registrar aula em um dia não letivo.');
    }

    return await repositorio.criarEvento(dados);
  }

  async obterEstadoCalendario() {
    const anoAtivo = await repositorio.buscarAnoLetivoAtual();
    if (!anoAtivo) throw new ErroRegraNegocio('Nenhum ano letivo configurado.');

    const diasLetivosCumpridos = await repositorio.contarDiasLetivos(anoAtivo.id);
    const eventos = await repositorio.listarEventos(anoAtivo.id);

    return {
      anoLetivo: anoAtivo.nome,
      metaDias: anoAtivo.metaDiasLetivos,
      cumpridos: diasLetivosCumpridos,
      faltam: Math.max(0, anoAtivo.metaDiasLetivos - diasLetivosCumpridos),
      percentual: (diasLetivosCumpridos / anoAtivo.metaDiasLetivos) * 100,
      eventos: eventos,
      estaEmConformidadeLDB: diasLetivosCumpridos >= 200
    };
  }

  async validarAnoLetivo(id: string) {
    const resumo = await repositorio.buscarAnoLetivoComResumo(id);
    if (!resumo) throw new ErroRegraNegocio('Ano letivo não encontrado.');

    const diasLetivos = resumo.eventos.filter(e => e.ehLetivo).length;
    
    return {
      valido: diasLetivos >= 200,
      totalDias: diasLetivos,
      mensagem: diasLetivos < 200 
        ? `Alerta: O calendário atual possui apenas ${diasLetivos} dias letivos. O mínimo exigido pela LDB é 200.` 
        : 'Calendário em conformidade com a LDB.'
    };
  }
}
