import prisma from '@/lib/prisma';

export interface CriarInstituicaoDTO {
  nome: string;
  codigoINEP?: string;
  tipo: string;
  isTempoIntegral: boolean;
  endereco?: string;
  email?: string;
  telefone?: string;
  logoUrl?: string;
}

export class RepositorioInstituicao {
  async criar(dados: CriarInstituicaoDTO) {
    return await prisma.instituicao.create({
      data: dados
    });
  }

  async listarTodas() {
    return await prisma.instituicao.findMany({
      include: {
        _count: {
          select: { turmas: true, professores: true, funcionarios: true }
        }
      }
    });
  }

  async buscarPorId(id: string) {
    return await prisma.instituicao.findUnique({
      where: { id },
      include: {
        turmas: { include: { serie: true } },
        professores: { include: { pessoa: { include: { usuario: true } } } },
        funcionarios: { include: { pessoa: { include: { usuario: true } } } }
      }
    });
  }

  async atualizar(id: string, dados: Partial<CriarInstituicaoDTO>) {
    return await prisma.instituicao.update({
      where: { id },
      data: dados
    });
  }

  async excluir(id: string) {
    // Nota: Por enquanto exclusão real, 
    // mas pode ser alterado para lógica (status: INATIVO) se adicionarmos o campo no schema.
    return await prisma.instituicao.delete({
      where: { id }
    });
  }
}
