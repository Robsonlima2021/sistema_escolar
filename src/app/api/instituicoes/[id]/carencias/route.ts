import { NextResponse } from 'next/server';
import { ServicoInstituicao } from '@/modules/instituicao/servico-instituicao';

const servico = new ServicoInstituicao();

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const carencias = await servico.calcularCarenciasApoio(params.id);
    const readaptados = await servico.validarLimiteReadaptados(params.id);
    
    return NextResponse.json({
      carencias,
      readaptados
    });
  } catch (error: any) {
    return NextResponse.json({ erro: error.message }, { status: 500 });
  }
}
