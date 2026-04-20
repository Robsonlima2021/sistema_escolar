import prisma from '@/lib/prisma';

export interface CriarEventoInstitucionalDTO {
  titulo: string;
  descricao?: string;
  tipo: string;
  dataInicio: Date;
  dataFim: Date;
  local?: string;
  responsavelId?: string;
}

export class RepositorioEventoInstitucional {
  async criar(dados: CriarEventoInstitucionalDTO) {
    return await prisma.eventoInstitucional.create({
      data: dados
    });
  }

  async listarTodos() {
    return await prisma.eventoInstitucional.findMany({
      orderBy: { dataInicio: 'asc' }
    });
  }

  async buscarPorId(id: string) {
    return await prisma.eventoInstitucional.findUnique({
      where: { id }
    });
  }

  async atualizar(id: string, dados: Partial<CriarEventoInstitucionalDTO>) {
    return await prisma.eventoInstitucional.update({
      where: { id },
      data: dados
    });
  }

  async atualizarStatus(id: string, status: string) {
    return await prisma.eventoInstitucional.update({
      where: { id },
      data: { status }
    });
  }

  async registrarPresenca(eventoId: string, pessoaId: string, presente: boolean) {
    return await prisma.participanteEvento.upsert({
      where: { id: `${eventoId}_${pessoaId}` },
      update: { presente },
      create: { 
        id: `${eventoId}_${pessoaId}`,
        eventoId, 
        pessoaId, 
        presente 
      }
    });
  }
}

export class ServicoEvento {
  private repositorio = new RepositorioEventoInstitucional();

  async criarEvento(dados: CriarEventoInstitucionalDTO) {
    return await this.repositorio.criar(dados);
  }

  async listarEventos() {
    const todos = await this.repositorio.listarTodos();
    return todos.filter(e => e.status !== 'CANCELADO');
  }

  async obterDetalhesEvento(id: string) {
    const evento = await this.repositorio.buscarPorId(id);
    if (!evento) throw new Error('Evento não encontrado');
    return evento;
  }

  async editarEvento(id: string, dados: Partial<CriarEventoInstitucionalDTO>) {
    await this.obterDetalhesEvento(id);
    return await this.repositorio.atualizar(id, dados);
  }

  async cancelarEvento(id: string) {
    await this.obterDetalhesEvento(id);
    return await this.repositorio.atualizarStatus(id, 'CANCELADO');
  }
}
