import { NextResponse } from 'next/server';
import { ServicoProfessor } from '@/modules/professores/servico-professor';
import { RepositorioProfessor } from '@/modules/professores/repositorio-professor';
import { AppError } from '@/lib/erros';

const servico = new ServicoProfessor();
const repositorio = new RepositorioProfessor();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const professorId = searchParams.get('professorId');
    const funcionarioId = searchParams.get('funcionarioId');
    
    const filtros: any = {};
    if (professorId) filtros.professorId = professorId;
    if (funcionarioId) filtros.funcionarioId = funcionarioId;

    const ocorrencias = await repositorio.listarOcorrencias(filtros);
    return NextResponse.json(ocorrencias);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ erro: 'Erro ao buscar ocorrências' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    // Normalizar data
    if (corpo.data) corpo.data = new Date(corpo.data);
    
    const ocorrencia = await repositorio.registrarOcorrencia(corpo);
    
    // Se a ocorrência bloqueia alocação, garantimos que o status do professor seja atualizado
    if (corpo.bloqueiaAlocacao && corpo.professorId) {
      const statusSugerido = corpo.tipo === 'EXONERACAO' ? 'EXONERADO' : 'AFASTADO';
      await repositorio.atualizarStatus(corpo.professorId, statusSugerido);
    }

    return NextResponse.json(ocorrencia, { status: 201 });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json({ erro: error.message }, { status: error.codigo });
    }
    console.error(error);
    return NextResponse.json({ erro: 'Erro ao registrar ocorrência' }, { status: 500 });
  }
}
