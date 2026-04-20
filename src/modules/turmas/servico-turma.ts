import { RepositorioTurma, CriarTurmaDTO } from './repositorio-turma';
import { ErroRegraNegocio } from '@/lib/erros';

const repositorio = new RepositorioTurma();

const CAPACIDADE_PADRAO: Record<string, number> = {
  'INFANTIL': 20,
  'FUNDAMENTAL_I': 30,
  'FUNDAMENTAL_II': 35,
  'MEDIO': 40
};

export class ServicoTurma {
  async criarTurma(dados: CriarTurmaDTO) {
    const serie = await repositorio.buscarSeriePorId(dados.serieId);
    if (!serie) {
      throw new ErroRegraNegocio('Série não encontrada.');
    }

    // Se a capacidade não for informada, usa o padrão do nível de ensino
    const capacidadeSugerida = CAPACIDADE_PADRAO[serie.nivel.nome] || 30;
    const capacidadeFinal = dados.capacidadeMax || capacidadeSugerida;

    return await repositorio.criar({
      ...dados,
      capacidadeMax: capacidadeFinal
    });
  }

  async listarTurmas() {
    const turmas = await repositorio.listarTodas();
    
    // Adiciona flags de alerta visual com base na ocupação real
    return turmas.map(turma => {
      const totalAlunos = turma._count.alunos;
      const ocupacao = (totalAlunos / turma.capacidadeMax) * 100;
      
      return {
        ...turma,
        alertaOcupacao: ocupacao >= 80,
        lotada: ocupacao >= 100,
        percentualOcupacao: Math.round(ocupacao)
      };
    });
  }

  async validarIdadeAlunoParaSerie(serieId: string, dataNascimento: Date) {
    const serie = await repositorio.buscarSeriePorId(serieId);
    if (!serie) throw new ErroRegraNegocio('Série não encontrada.');

    const hoje = new Date();
    const idade = hoje.getFullYear() - dataNascimento.getFullYear();

    if (idade < serie.idadeMin || idade > serie.idadeMax) {
      throw new ErroRegraNegocio(
        `Idade inadequada para esta série (${serie.nome}). Faixa permitida: ${serie.idadeMin} a ${serie.idadeMax} anos. O aluno tem ${idade} anos.`
      );
    }

    return true;
  }

  async obterDetalhes(id: string) {
    const turma = await repositorio.buscarPorId(id);
    if (!turma) throw new ErroRegraNegocio('Turma não encontrada.');
    return turma;
  }

  async editarTurma(id: string, dados: Partial<CriarTurmaDTO>) {
    await this.obterDetalhes(id);
    
    const turmaAtualizada = await repositorio.atualizar(id, dados);
    
    // Adicionar as flags visuais para retorno imediato
    const totalAlunos = turmaAtualizada._count.alunos;
    const ocupacao = (totalAlunos / turmaAtualizada.capacidadeMax) * 100;
    
    return {
      ...turmaAtualizada,
      alertaOcupacao: ocupacao >= 80,
      lotada: ocupacao >= 100,
      percentualOcupacao: Math.round(ocupacao)
    };
  }

  async excluirTurma(id: string) {
    const turma = await this.obterDetalhes(id);
    
    if (turma._count.alunos > 0) {
      throw new ErroRegraNegocio('Não é possível desativar uma turma que possui alunos matriculados.');
    }

    return await repositorio.excluir(id);
  }
}
