import { NextResponse } from 'next/server';
import { ServicoCalendario } from '@/modules/calendario/servico-calendario';
import { AppError } from '@/lib/erros';

const servico = new ServicoCalendario();

export async function GET() {
  try {
    const estado = await servico.obterEstadoCalendario();
    return NextResponse.json(estado);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro ao buscar calendário' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    
    if (corpo.data) {
      corpo.data = new Date(corpo.data);
    }

    const evento = await servico.registrarEvento(corpo);
    return NextResponse.json(evento, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro interno ao registrar evento' }, { status: 500 });
  }
}
