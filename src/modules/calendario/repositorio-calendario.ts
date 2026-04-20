import prisma from '@/lib/prisma';
import { TipoEvento } from '@prisma/client';

export interface CriarEventoDTO {
  anoLetivoId: string;
  data: Date;
  tipo: TipoEvento;
  descricao: string;
  ehLetivo: boolean;
}

export class RepositorioCalendario {
  async buscarAnoLetivoAtual() {
    return await prisma.anoLetivo.findFirst({
      orderBy: { nome: 'desc' }
    });
  }

  async criarEvento(dados: CriarEventoDTO) {
    return await prisma.eventoCalendario.create({
      data: dados
    });
  }

  async listarEventos(anoLetivoId: string) {
    return await prisma.eventoCalendario.findMany({
      where: { anoLetivoId },
      orderBy: { data: 'asc' }
    });
  }

  async contarDiasLetivos(anoLetivoId: string) {
    return await prisma.eventoCalendario.count({
      where: {
        anoLetivoId,
        ehLetivo: true
      }
    });
  }

  async buscarAnoLetivoComResumo(id: string) {
    return await prisma.anoLetivo.findUnique({
      where: { id },
      include: {
        eventos: true
      }
    });
  }
}
