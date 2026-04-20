import { NextResponse } from 'next/server';
import { ServicoAlocacao } from '@/modules/alocacoes/servico-alocacao';
import { AppError } from '@/lib/erros';

const servico = new ServicoAlocacao();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const turmaId = searchParams.get('turmaId');
    const professorId = searchParams.get('professorId');

    let alocacoes: any[] = [];
    if (turmaId) {
      alocacoes = await servico.listarAlocacoesTurma(turmaId);
    }
    return NextResponse.json(alocacoes);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar alocações' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    const alocacao = await servico.alocarProfessor(corpo);
    return NextResponse.json(alocacao, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro interno ao realizar alocação' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ erro: 'ID não fornecido' }, { status: 400 });

    await servico.removerAlocacao(id);
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ erro: 'Erro ao remover alocação' }, { status: 500 });
  }
}
