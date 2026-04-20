import { NextResponse } from 'next/server';
import { ServicoEvento } from '@/modules/eventos/servico-evento';
import { AppError } from '@/lib/erros';

const servico = new ServicoEvento();

export async function GET() {
  try {
    const eventos = await servico.listarEventos();
    return NextResponse.json(eventos);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar eventos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    
    if (corpo.dataInicio) corpo.dataInicio = new Date(corpo.dataInicio);
    if (corpo.dataFim) corpo.dataFim = new Date(corpo.dataFim);

    const evento = await servico.criarEvento(corpo);
    return NextResponse.json(evento, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ erro: 'Erro ao criar evento' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });
    }

    const corpo = await request.json();
    
    if (corpo.dataInicio) corpo.dataInicio = new Date(corpo.dataInicio);
    if (corpo.dataFim) corpo.dataFim = new Date(corpo.dataFim);

    const evento = await servico.editarEvento(id, corpo);
    return NextResponse.json(evento);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ erro: 'Erro ao atualizar evento' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });
    }

    await servico.cancelarEvento(id);
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ erro: 'Erro ao excluir evento' }, { status: 500 });
  }
}
