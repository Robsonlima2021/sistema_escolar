import prisma from '@/lib/prisma';

export class RepositorioCargo {
  async criar(nome: string, permissoesIds: string[]) {
    return await prisma.cargo.create({
      data: {
        nome,
        permissoes: {
          connect: permissoesIds.map(id => ({ id }))
        }
      },
      include: { permissoes: true }
    });
  }

  async buscarPorNome(nome: string) {
    return await prisma.cargo.findUnique({
      where: { nome },
      include: { permissoes: true }
    });
  }

  async listarTodos() {
    return await prisma.cargo.findMany({
      include: { permissoes: true }
    });
  }

  async atualizar(id: string, nome: string, permissoesIds: string[]) {
    return await prisma.cargo.update({
      where: { id },
      data: {
        nome,
        permissoes: {
          set: permissoesIds.map(id => ({ id }))
        }
      },
      include: { permissoes: true }
    });
  }
}
