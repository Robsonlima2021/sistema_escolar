import prisma from '@/lib/prisma';

export interface CriarTurmaDTO {
  serieId: string;
  codigo: string;
  turno: string;
  capacidadeMax: number;
  salaId?: string;
}

export class RepositorioTurma {
  async listarNiveis() {
    return await prisma.nivelEnsino.findMany({
      include: { series: true }
    });
  }

  async buscarSeriePorId(id: string) {
    return await prisma.serie.findUnique({
      where: { id },
      include: { nivel: true }
    });
  }

  async criar(dados: CriarTurmaDTO) {
    return await prisma.turma.create({
      data: dados,
      include: { 
        serie: { include: { nivel: true } },
        _count: { select: { alunos: true } }
      }
    });
  }

  async listarTodas() {
    return await prisma.turma.findMany({
      include: {
        serie: { include: { nivel: true } },
        _count: { select: { alunos: true } },
        sala: true
      }
    });
  }

  async buscarPorId(id: string) {
    return await prisma.turma.findUnique({
      where: { id },
      include: {
        serie: { include: { nivel: true } },
        alunos: { include: { pessoa: { include: { usuario: true } } } },
        _count: { select: { alunos: true } }
      }
    });
  }

  async atualizar(id: string, dados: Partial<CriarTurmaDTO>) {
    return await prisma.turma.update({
      where: { id },
      data: dados,
      include: {
        serie: { include: { nivel: true } },
        _count: { select: { alunos: true } }
      }
    });
  }

  async excluir(id: string) {
    return await prisma.turma.update({
      where: { id },
      data: { status: 'INATIVO' }
    });
  }
}
