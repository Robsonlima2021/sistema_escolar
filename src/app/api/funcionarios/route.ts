import { NextResponse } from 'next/server';
import { ServicoFuncionario } from '@/modules/funcionarios/servico-funcionario';
import { AppError } from '@/lib/erros';

const servico = new ServicoFuncionario();

export async function GET() {
  try {
    const funcionarios = await servico.listarFuncionarios();
    return NextResponse.json(funcionarios);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar funcionários' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    const funcionario = await servico.admitirFuncionario(corpo);
    return NextResponse.json(funcionario, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro ao admitir funcionário' }, { status: 500 });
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
    const funcionario = await servico.editarFuncionario(id, corpo);
    return NextResponse.json(funcionario);
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro ao atualizar funcionário' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });
    }

    await servico.excluirFuncionario(id);
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    return NextResponse.json({ erro: 'Erro ao excluir funcionário' }, { status: 500 });
  }
}
