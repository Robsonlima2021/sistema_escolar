import { RepositorioInstituicao, CriarInstituicaoDTO } from './repositorio-instituicao';
import prisma from '@/lib/prisma';

export class ServicoInstituicao {
  private repositorio = new RepositorioInstituicao();

  async cadastrarInstituicao(dados: CriarInstituicaoDTO) {
    return await this.repositorio.criar(dados);
  }

  async listarInstituicoes() {
    return await this.repositorio.listarTodas();
  }

  async atualizarInstituicao(id: string, dados: Partial<CriarInstituicaoDTO>) {
    return await this.repositorio.atualizar(id, dados);
  }

  async excluirInstituicao(id: string) {
    return await this.repositorio.excluir(id);
  }

  /**
   * Calcula as carências de pessoal de apoio baseada no Quadro 02 das diretrizes
   */
  async calcularCarenciasApoio(id: string) {
    const instituicao = await this.repositorio.buscarPorId(id);
    if (!instituicao) throw new Error('Instituição não encontrada');

    // Contagem de alunos total da escola
    const totalAlunos = await prisma.aluno.count({
      where: { turma: { instituicaoId: id } }
    });

    const carencias = {
      auxiliarAdministrativo: this.getLimiteAuxiliarAdmin(totalAlunos),
      vigias: 2, // Fixo conforme Quadro 02
      porteiros: 1, // Fixo conforme Quadro 02
      merendeiras: 1, // Fixo conforme Quadro 02
      auxiliaresGerais: this.getLimiteAuxiliaresGerais(totalAlunos)
    };

    return {
      totalAlunos,
      carencias,
      atual: {
        auxiliarAdministrativo: instituicao.funcionarios.filter(f => f.cargo.includes('Administrativo')).length,
        vigias: instituicao.funcionarios.filter(f => f.cargo.includes('Vigia')).length,
        porteiros: instituicao.funcionarios.filter(f => f.cargo.includes('Porteiro')).length,
        merendeiras: instituicao.funcionarios.filter(f => f.cargo.includes('Merendeira')).length,
        auxiliaresGerais: instituicao.funcionarios.filter(f => f.cargo.includes('Serviços Gerais')).length
      }
    };
  }

  private getLimiteAuxiliarAdmin(alunos: number): number {
    if (alunos < 200) return 1;
    if (alunos < 400) return 2;
    if (alunos < 600) return 3;
    if (alunos < 800) return 4;
    return 5;
  }

  private getLimiteAuxiliaresGerais(alunos: number): number {
     if (alunos <= 100) return 1;
     if (alunos <= 200) return 2;
     if (alunos <= 450) return 3;
     if (alunos <= 700) return 4;
     if (alunos <= 950) return 5;
     if (alunos <= 1200) return 6;
     return 7;
  }

  /**
   * Valida o limite de professores readaptados conforme Quadro 01
   */
  async validarLimiteReadaptados(id: string) {
    const instituicao = await this.repositorio.buscarPorId(id);
    if (!instituicao) throw new Error('Instituição não encontrada');

    const totalAlunos = await prisma.aluno.count({
       where: { turma: { instituicaoId: id } }
    });

    const readaptadosAtuais = instituicao.professores.filter(p => p.isReadaptado).length;
    let limite = 1;
    if (totalAlunos > 1000) limite = 8;
    else if (totalAlunos > 700) limite = 6;
    else if (totalAlunos > 400) limite = 4;
    else if (totalAlunos >= 100) limite = 2;

    return {
      limite,
      atual: readaptadosAtuais,
      permitido: readaptadosAtuais < limite
    };
  }

  /**
   * Calcula as carências pedagógicas (professores por disciplina)
   */
  async calcularCarenciasDocentes(id: string) {
    const turmas = await prisma.turma.findMany({
      where: { instituicaoId: id },
      include: {
        serie: {
          include: { matriz: { include: { disciplina: true } } }
        },
        alocacoes: {
          include: { professor: { include: { pessoa: true } }, disciplina: true }
        }
      }
    });

    const carenciasDisciplinares: any[] = [];

    for (const turma of turmas) {
      const matriz = turma.serie.matriz;
      
      for (const itemMatriz of matriz) {
        const alocacoesNoItem = turma.alocacoes.filter(
          a => a.disciplinaId === itemMatriz.disciplinaId
        );

        const horasAlocadas = alocacoesNoItem.reduce((acc, a) => acc + a.cargaHoraria, 0);
        
        // Verificar se há professores afastados/licença nesta disciplina
        const temAfastado = alocacoesNoItem.some(a => 
          a.professor.status !== 'ATIVO' || 
          (a.professor.observacoes?.toLowerCase().includes('licença') ?? false)
        );

        if (horasAlocadas < itemMatriz.cargaHoraria || temAfastado) {
          carenciasDisciplinares.push({
            turma: turma.codigo,
            disciplina: itemMatriz.disciplina.nome,
            cargaObrigatoria: itemMatriz.cargaHoraria,
            cargaAlocada: horasAlocadas,
            motivo: temAfastado ? 'PROFESSOR AFASTADO' : 'CARGA INCOMPLETA',
            professoresAtuais: alocacoesNoItem.map(a => a.professor.pessoa.nome)
          });
        }
      }
    }

    return carenciasDisciplinares;
  }
}
