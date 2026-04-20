import { NextResponse } from 'next/server';
import { ServicoAluno } from '@/modules/alunos/servico-aluno';
import { AppError } from '@/lib/erros';

const servico = new ServicoAluno();

export async function GET() {
  try {
    const alunos = await servico.listarAlunos();
    return NextResponse.json(alunos);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar alunos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    
    // Converte datas string para Date
    if (corpo.dataNascimento) {
      corpo.dataNascimento = new Date(corpo.dataNascimento);
    }

    const aluno = await servico.matricularAluno(corpo);
    return NextResponse.json(aluno, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao matricular aluno' }, { status: 500 });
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
    
    if (corpo.dataNascimento) {
      corpo.dataNascimento = new Date(corpo.dataNascimento);
    }

    const aluno = await servico.editarAluno(id, corpo);
    return NextResponse.json(aluno);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao atualizar aluno' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });
    }

    await servico.excluirAluno(id);
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao excluir aluno' }, { status: 500 });
  }
}
