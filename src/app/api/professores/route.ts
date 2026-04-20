import { NextResponse } from 'next/server';
import { ServicoProfessor } from '@/modules/professores/servico-professor';
import { AppError } from '@/lib/erros';

const servico = new ServicoProfessor();

export async function GET() {
  try {
    const professores = await servico.listarProfessores();
    return NextResponse.json(professores);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar professores' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    
    if (corpo.dataNascimento) {
      corpo.dataNascimento = new Date(corpo.dataNascimento);
    }

    const professor = await servico.contratarProfessor(corpo);
    return NextResponse.json(professor, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao contratar professor' }, { status: 500 });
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

    const professor = await servico.editarProfessor(id, corpo);
    return NextResponse.json(professor);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao atualizar professor' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });
    }

    await servico.excluirProfessor(id);
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao excluir professor' }, { status: 500 });
  }
}
