import { NextResponse } from 'next/server';
import { ServicoInstituicao } from '@/modules/instituicao/servico-instituicao';

const servico = new ServicoInstituicao();

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const instituicao = await servico.repositorio.buscarPorId(params.id);
    if (!instituicao) {
      return NextResponse.json({ erro: 'Instituição não encontrada' }, { status: 404 });
    }
    return NextResponse.json(instituicao);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar instituição' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const corpo = await request.json();
    const instituicao = await servico.atualizarInstituicao(params.id, corpo);
    return NextResponse.json(instituicao);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao atualizar instituição' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await servico.excluirInstituicao(params.id);
    return NextResponse.json({ mensagem: 'Instituição excluída com sucesso' });
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao excluir instituição' }, { status: 500 });
  }
}
