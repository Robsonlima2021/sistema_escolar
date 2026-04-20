import prisma from '@/lib/prisma';
import { ErroRegraNegocio } from '@/lib/erros';

export interface CriarFuncionarioDTO {
  nome: string;
  email: string;
  cargo: string;
  departamento: string;
  turno: string;
}

export class RepositorioFuncionario {
  async criar(dados: CriarFuncionarioDTO) {
    return await prisma.funcionario.create({
      data: {
        cargo: dados.cargo,
        departamento: dados.departamento,
        turno: dados.turno,
        pessoa: {
          create: {
            dataNascimento: new Date(1990, 0, 1),
            usuario: {
              create: {
                nome: dados.nome,
                email: dados.email,
                senha: 'mudar123',
                cargo: {
                  connect: { nome: 'Funcionário' }
                }
              }
            }
          }
        }
      },
      include: {
        pessoa: { include: { usuario: true } }
      }
    });
  }

  async listarTodos() {
    return await prisma.funcionario.findMany({
      include: {
        pessoa: { include: { usuario: true } }
      }
    });
  }

  async buscarPorId(id: string) {
    return await prisma.funcionario.findUnique({
      where: { id },
      include: {
        pessoa: { include: { usuario: true } }
      }
    });
  }

  async atualizar(id: string, dados: Partial<CriarFuncionarioDTO>) {
    return await prisma.funcionario.update({
      where: { id },
      data: {
        cargo: dados.cargo,
        departamento: dados.departamento,
        turno: dados.turno,
        pessoa: {
          update: {
            usuario: {
              update: {
                nome: dados.nome,
                email: dados.email
              }
            }
          }
        }
      },
      include: {
        pessoa: { include: { usuario: true } }
      }
    });
  }

  async atualizarStatus(id: string, status: string) {
    return await prisma.funcionario.update({
      where: { id },
      data: { status }
    });
  }
}

export class ServicoFuncionario {
  private repositorio = new RepositorioFuncionario();

  async admitirFuncionario(dados: CriarFuncionarioDTO) {
    return await this.repositorio.criar(dados);
  }

  async listarFuncionarios() {
    // Filtrar apenas ATIVOS por padrão ou gerenciar no UI
    const todos = await this.repositorio.listarTodos();
    return todos.filter(f => f.status === 'ATIVO');
  }

  async obterDetalhesFuncionario(id: string) {
    const funcionario = await this.repositorio.buscarPorId(id);
    if (!funcionario) throw new ErroRegraNegocio('Funcionário não encontrado');
    return funcionario;
  }

  async editarFuncionario(id: string, dados: Partial<CriarFuncionarioDTO>) {
    await this.obterDetalhesFuncionario(id);
    return await this.repositorio.atualizar(id, dados);
  }

  async excluirFuncionario(id: string) {
    // Soft delete
    return await this.repositorio.atualizarStatus(id, 'INATIVO');
  }
}
