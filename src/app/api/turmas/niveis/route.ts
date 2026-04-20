import { NextResponse } from 'next/server';
import { RepositorioTurma } from '@/modules/turmas/repositorio-turma';

const repositorio = new RepositorioTurma();

export async function GET() {
  const niveis = await repositorio.listarNiveis();
  return NextResponse.json(niveis);
}
