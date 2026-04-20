import { NextResponse } from 'next/server';
import { ServicoInstituicao } from '@/modules/instituicao/servico-instituicao';

const servico = new ServicoInstituicao();

export async function GET() {
  try {
    const instituicoes = await servico.listarInstituicoes();
    return NextResponse.json(instituicoes);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar instituições' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    const instituicao = await servico.cadastrarInstituicao(corpo);
    return NextResponse.json(instituicao, { status: 201 });
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao cadastrar instituição' }, { status: 500 });
  }
}
