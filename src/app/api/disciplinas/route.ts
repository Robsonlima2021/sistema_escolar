import { NextResponse } from 'next/server';
import { ServicoDisciplina } from '@/modules/disciplinas/servico-disciplina';
import { AppError } from '@/lib/erros';

const servico = new ServicoDisciplina();

export async function GET() {
  try {
    const disciplinas = await servico.listarDisciplinas();
    return NextResponse.json(disciplinas);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar disciplinas' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    const disciplina = await servico.criarDisciplina(corpo);
    return NextResponse.json(disciplina, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao cadastrar disciplina' }, { status: 500 });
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
    const disciplina = await servico.editarDisciplina(id, corpo);
    return NextResponse.json(disciplina);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao atualizar disciplina' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });
    }

    await servico.excluirDisciplina(id);
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao excluir disciplina' }, { status: 500 });
  }
}
