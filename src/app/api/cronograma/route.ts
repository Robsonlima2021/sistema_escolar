import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const turmaId = searchParams.get('turmaId');
    const professorId = searchParams.get('professorId');

    const grade = await prisma.gradeHoraria.findMany({
      where: {
        ...(turmaId && { turmaId }),
        ...(professorId && { alocacao: { professorId } })
      },
      include: {
        turma: true,
        alocacao: {
          include: {
            professor: {
              include: {
                pessoa: true
              }
            },
            disciplina: true
          }
        }
      },
      orderBy: [
        { diaSemana: 'asc' },
        { horaInicio: 'asc' }
      ]
    });

    return NextResponse.json(grade);
  } catch (error) {
    console.error('Erro ao buscar grade:', error);
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { turmaId, alocacaoId, diaSemana, horaInicio } = await request.json();

    // 1. Buscar a Alocação para obter Info do Professor e Disciplina
    const alocacao = await prisma.alocacao.findUnique({
      where: { id: alocacaoId },
      include: {
        professor: {
          include: {
            pessoa: true,
            disciplinas: true
          }
        },
        disciplina: true
      }
    });

    if (!alocacao) {
      return NextResponse.json({ erro: 'Alocação não encontrada' }, { status: 404 });
    }

    // 2. Validação de Habilitação (O professor pode ensinar essa matéria?)
    const habilitado = alocacao.professor.disciplinas.some(d => d.id === alocacao.disciplinaId);
    if (!habilitado) {
      return NextResponse.json({ 
        erro: `Conflito de Habilitação: O(A) professor(a) ${alocacao.professor.pessoa.nome} não possui habilitação cadastrada para lecionar ${alocacao.disciplina.nome}.` 
      }, { status: 400 });
    }

    // 3. Validação de Choque de Horário (O professor já está em aula em outro lugar?)
    const conflitoHorario = await prisma.gradeHoraria.findFirst({
      where: {
        diaSemana,
        horaInicio,
        alocacao: {
          professorId: alocacao.professorId
        }
      },
      include: {
        turma: true
      }
    });

    if (conflitoHorario && conflitoHorario.turmaId !== turmaId) {
      return NextResponse.json({ 
        erro: `Choque de Horário: ${alocacao.professor.pessoa.nome} já possui aula na turma ${conflitoHorario.turma.nome} neste horário.` 
      }, { status: 400 });
    }

    // 4. Calcular horaFim (padrão 50 min)
    const [h, m] = horaInicio.split(':').map(Number);
    const totalMin = h * 60 + m + 50;
    const hFim = Math.floor(totalMin / 60).toString().padStart(2, '0');
    const mFim = (totalMin % 60).toString().padStart(2, '0');
    const horaFim = `${hFim}:${mFim}`;

    // Upsert na grade (substitui se já houver algo no mesmo horário da turma)
    const item = await prisma.gradeHoraria.upsert({
      where: {
        id: (await prisma.gradeHoraria.findFirst({
          where: { turmaId, diaSemana, horaInicio }
        }))?.id || 'new-uuid'
      },
      update: {
        alocacaoId,
        horaFim
      },
      create: {
        turmaId,
        diaSemana,
        horaInicio,
        horaFim,
        alocacaoId
      }
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('Erro ao salvar grade:', error);
    return NextResponse.json({ erro: 'Erro ao salvar horário' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ erro: 'ID necessário' }, { status: 400 });

    await prisma.gradeHoraria.delete({ where: { id } });

    return NextResponse.json({ sucesso: true });
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao remover horário' }, { status: 500 });
  }
}
