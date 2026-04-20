import prisma from '@/lib/prisma';

export interface CriarDisciplinaDTO {
  nome: string;
  codigo: string;
  areaConhecimento: string;
  cargaHoraria: number; // em minutos por semana
  cor?: string;
}

export class RepositorioDisciplina {
  async criar(dados: CriarDisciplinaDTO) {
    return await prisma.disciplina.create({
      data: dados
    });
  }

  async listarTodas() {
    return await prisma.disciplina.findMany({
      orderBy: { nome: 'asc' }
    });
  }

  async buscarPorCodigo(codigo: string) {
    return await prisma.disciplina.findUnique({
      where: { codigo }
    });
  }

  async buscarPorId(id: string) {
    return await prisma.disciplina.findUnique({
      where: { id },
      include: {
        professores: {
          include: {
            pessoa: {
              include: {
                usuario: true
              }
            }
          }
        }
      }
    });
  }

  async atualizar(id: string, dados: Partial<CriarDisciplinaDTO>) {
    return await prisma.disciplina.update({
      where: { id },
      data: dados
    });
  }

  async excluir(id: string) {
    return await prisma.disciplina.update({
      where: { id },
      data: { status: 'INATIVO' }
    });
  }
}
