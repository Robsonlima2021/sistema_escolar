import { NextResponse } from 'next/server';
import { ServicoTurma } from '@/modules/turmas/servico-turma';
import { AppError } from '@/lib/erros';

const servico = new ServicoTurma();

export async function GET() {
  try {
    const turmas = await servico.listarTurmas();
    return NextResponse.json(turmas);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar turmas' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    const turma = await servico.criarTurma(corpo);
    return NextResponse.json(turma, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro interno ao criar turma' }, { status: 500 });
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
    const turma = await servico.editarTurma(id, corpo);
    return NextResponse.json(turma);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro interno ao atualizar turma' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });
    }

    await servico.excluirTurma(id);
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro interno ao excluir turma' }, { status: 500 });
  }
}
