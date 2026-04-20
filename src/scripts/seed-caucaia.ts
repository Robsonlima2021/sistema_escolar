import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Limpando e populando foco em unidade única (Lar de Clara)...');

  const senhaHash = await bcrypt.hash('admin123', 10);

  // 1. Cargos e Admin
  const cargoAdmin = await prisma.cargo.upsert({
    where: { nome: 'Administrador' },
    update: {},
    create: { nome: 'Administrador' }
  });

  await prisma.usuario.upsert({
    where: { email: 'admin@lardclara.org' },
    update: { senha: senhaHash },
    create: {
      email: 'admin@lardclara.org',
      senha: senhaHash,
      nome: 'Administração Lar',
      cargoId: cargoAdmin.id
    }
  });

  // 2. Instituição Única: Lar de Clara
  const larDeClara = await prisma.instituicao.upsert({
    where: { codigoINEP: '00000001' },
    update: {
      nome: 'Instituição Lar de Clara',
      tipo: 'REGULAR',
      isTempoIntegral: true,
      endereco: 'Caucaia, Ceará',
      email: 'contato@lardclara.org'
    },
    create: {
      nome: 'Instituição Lar de Clara',
      codigoINEP: '00000001',
      tipo: 'REGULAR',
      isTempoIntegral: true,
      endereco: 'Caucaia, Ceará',
      email: 'contato@lardclara.org'
    }
  });

  // 3. Série e Turma de Teste
  const nivel = await prisma.nivelEnsino.upsert({
    where: { nome: 'Ensino Fundamental' },
    update: {},
    create: { nome: 'Ensino Fundamental' }
  });

  const serie = await prisma.serie.create({
    data: {
      nivelId: nivel.id,
      nome: '5º Ano',
      idadeMin: 9,
      idadeMax: 11
    }
  });

  const turma = await prisma.turma.create({
    data: {
      codigo: '5ANO-A-2026',
      turno: 'MANHA',
      capacidadeMax: 30,
      serieId: serie.id,
      instituicaoId: larDeClara.id,
      isTempoIntegral: true
    }
  });

  // 4. Professores Metadados Caucaia (Todos no Lar de Clara)
  const p1 = await prisma.pessoa.create({
    data: {
      nome: 'Maria Silva (Pedagoga)',
      dataNascimento: new Date(1985, 4, 15),
      professor: {
        create: {
          titulacao: 'MESTRADO',
          cargaHorariaMax: 2400, // 40h semanal
          tipoContrato: 'EFETIVO',
          categoriaP: 'P1',
          dataAdmissaoRede: new Date(2010, 2, 1),
          dataAdmissaoInstituicao: new Date(2012, 1, 1),
          instituicaoId: larDeClara.id
        }
      }
    }
  });

  const p2 = await prisma.pessoa.create({
    data: {
      nome: 'João Santos (AEE)',
      dataNascimento: new Date(1990, 8, 22),
      professor: {
        create: {
          titulacao: 'ESPECIALIZACAO',
          cargaHorariaMax: 1200, // 20h semanal
          tipoContrato: 'EFETIVO',
          categoriaP: 'P1',
          possuiFormacaoAEE: true,
          dataAdmissaoRede: new Date(2018, 5, 20),
          instituicaoId: larDeClara.id
        }
      }
    }
  });

  // 5. Alunos para gerar carências (Quadro 02)
  for (let i = 0; i < 250; i++) {
    await prisma.pessoa.create({
      data: {
        nome: `Aluno ${i + 1}`,
        dataNascimento: new Date(2015, 0, 1),
        aluno: {
          create: {
            matricula: `LC-2026-${String(i+1).padStart(3, '0')}`,
            turmaId: turma.id
          }
        }
      }
    });
  }

  console.log('Seed simplificado Lar de Clara concluído!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
