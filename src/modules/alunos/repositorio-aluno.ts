import prisma from '@/lib/prisma';
import { StatusAluno } from '@prisma/client';

export interface CriarAlunoDTO {
  nome: string;
  cpf?: string;
  rg?: string;
  dataNascimento: Date;
  telefone?: string;
  endereco?: string;
  genero?: string;
  matricula: string;
  turmaId: string;
}

export class RepositorioAluno {
  async criar(dados: CriarAlunoDTO) {
    return await prisma.aluno.create({
      data: {
        matricula: dados.matricula,
        turma: { connect: { id: dados.turmaId } },
        pessoa: {
          create: {
            cpf: dados.cpf,
            rg: dados.rg,
            dataNascimento: dados.dataNascimento,
            telefone: dados.telefone,
            endereco: dados.endereco,
            genero: dados.genero,
            usuario: {
              create: {
                nome: dados.nome,
                email: `${dados.matricula.toLowerCase()}@escola.com`,
                senha: 'mudar123', // Senha padrão inicial
                cargo: {
                  connect: { nome: 'Aluno' }
                }
              }
            }
          }
        }
      },
      include: {
        pessoa: {
          include: {
            usuario: true
          }
        }
      }
    });
  }

  async buscarPorId(id: string) {
    return await prisma.aluno.findUnique({
      where: { id },
      include: {
        pessoa: {
          include: {
            usuario: true
          }
        },
        turma: true
      }
    });
  }

  async listarTodos() {
    return await prisma.aluno.findMany({
      include: {
        pessoa: {
          include: {
            usuario: true
          }
        },
        turma: true
      },
      orderBy: { dataMatricula: 'desc' }
    });
  }

  async contarTotal() {
    return await prisma.aluno.count();
  }

  async obterUltimaMatricula() {
    return await prisma.aluno.findFirst({
      orderBy: { matricula: 'desc' },
      select: { matricula: true }
    });
  }

  async atualizar(id: string, dados: Partial<CriarAlunoDTO>) {
    return await prisma.aluno.update({
      where: { id },
      data: {
        matricula: dados.matricula,
        turmaId: dados.turmaId,
        pessoa: {
          update: {
            cpf: dados.cpf,
            rg: dados.rg,
            dataNascimento: dados.dataNascimento,
            telefone: dados.telefone,
            endereco: dados.endereco,
            genero: dados.genero,
            usuario: {
              update: {
                nome: dados.nome
              }
            }
          }
        }
      },
      include: {
        pessoa: {
          include: {
            usuario: true
          }
        }
      }
    });
  }

  async excluir(id: string) {
    return await prisma.aluno.update({
      where: { id },
      data: { status: 'INATIVO' }
    });
  }
}
