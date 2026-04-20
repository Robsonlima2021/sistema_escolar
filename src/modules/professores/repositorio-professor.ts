import prisma from '@/lib/prisma';

export interface CriarProfessorDTO {
  nome: string;
  email: string;
  cpf?: string;
  dataNascimento: Date;
  titulacao: string;
  cargaHorariaMax: number;
  tipoContrato: string;
  avatarUrl?: string;
  disciplinasIds?: string[];
}

export interface CriarOcorrenciaDTO {
  professorId?: string;
  funcionarioId?: string;
  tipo: string;
  documento?: string;
  descricao?: string;
  data: Date;
  bloqueiaAlocacao?: boolean;
}

export class RepositorioProfessor {
  async criar(dados: CriarProfessorDTO) {
    return await prisma.professor.create({
      data: {
        titulacao: dados.titulacao,
        cargaHorariaMax: dados.cargaHorariaMax,
        tipoContrato: dados.tipoContrato,
        disciplinas: dados.disciplinasIds ? {
          connect: dados.disciplinasIds.map(id => ({ id }))
        } : undefined,
        pessoa: {
          create: {
            cpf: dados.cpf,
            dataNascimento: dados.dataNascimento,
            usuario: {
              create: {
                nome: dados.nome,
                email: dados.email,
                senha: 'mudar123',
                cargo: {
                  connect: { nome: 'Professor' }
                }
              }
            },
            avatarUrl: dados.avatarUrl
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

  async listarTodos() {
    return await prisma.professor.findMany({
      include: {
        pessoa: {
          include: {
            usuario: true
          }
        },
        disciplinas: true,
        ocorrencias: {
          orderBy: { data: 'desc' },
          take: 1
        }
      }
    });
  }

  async buscarPorId(id: string) {
    return await prisma.professor.findUnique({
      where: { id },
      include: {
        pessoa: {
          include: {
            usuario: true
          }
        },
        disciplinas: true,
        ocorrencias: {
          orderBy: { data: 'desc' }
        },
        alocacoes: {
          include: {
            turma: true,
            disciplina: true
          }
        }
      }
    });
  }

  async atualizarStatus(id: string, status: string) {
    return await prisma.professor.update({
      where: { id },
      data: { status }
    });
  }

  async atualizar(id: string, dados: Partial<CriarProfessorDTO>) {
    const professor = await this.buscarPorId(id);
    if (!professor) throw new Error('Professor não encontrado');

    return await prisma.professor.update({
      where: { id },
      data: {
        titulacao: dados.titulacao,
        cargaHorariaMax: dados.cargaHorariaMax,
        tipoContrato: dados.tipoContrato,
        disciplinas: dados.disciplinasIds ? {
          set: dados.disciplinasIds.map(id => ({ id }))
        } : undefined,
        pessoa: {
          update: {
            cpf: dados.cpf,
            dataNascimento: dados.dataNascimento,
            usuario: {
              update: {
                nome: dados.nome,
                email: dados.email
              }
            },
            avatarUrl: dados.avatarUrl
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

  async registrarOcorrencia(dados: CriarOcorrenciaDTO) {
    return await prisma.ocorrenciaFuncional.create({
      data: {
        tipo: dados.tipo,
        documento: dados.documento,
        descricao: dados.descricao,
        data: dados.data,
        bloqueiaAlocacao: dados.bloqueiaAlocacao ?? true,
        professorId: dados.professorId,
        funcionarioId: dados.funcionarioId
      }
    });
  }

  async listarOcorrencias(filtros: { professorId?: string, funcionarioId?: string }) {
    return await prisma.ocorrenciaFuncional.findMany({
      where: filtros,
      orderBy: { data: 'desc' }
    });
  }
}
