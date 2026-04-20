import prisma from '@/lib/prisma';

export interface CriarAlocacaoDTO {
  professorId: string;
  turmaId: string;
  disciplinaId: string;
  anoLetivoId: string;
}

export class RepositorioAlocacao {
  async criar(dados: CriarAlocacaoDTO) {
    return await prisma.alocacao.create({
      data: dados,
      include: {
        professor: { include: { pessoa: { include: { usuario: true } } } },
        turma: { include: { serie: true } },
        disciplina: true
      }
    });
  }

  async listarPorTurma(turmaId: string) {
    return await prisma.alocacao.findMany({
      where: { turmaId },
      include: {
        professor: { include: { pessoa: { include: { usuario: true } } } },
        disciplina: true
      }
    });
  }

  async listarPorProfessor(professorId: string) {
    return await prisma.alocacao.findMany({
      where: { professorId },
      include: {
        turma: { include: { serie: { include: { nivel: true } } } },
        disciplina: true
      }
    });
  }

  async remover(id: string) {
    return await prisma.alocacao.delete({
      where: { id }
    });
  }

  async buscarConflito(professorId: string, turmaId: string, disciplinaId: string) {
    return await prisma.alocacao.findFirst({
      where: {
        OR: [
          { professorId, turmaId, disciplinaId }, // Duplicata exata
          { turmaId, disciplinaId } // Outro professor já alocado para esta disciplina nesta turma
        ]
      }
    });
  }
}
