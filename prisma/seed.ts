import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const permissoesIniciais = [
  { nome: 'Visualizar Alunos', chave: 'alunos:ler' },
  { nome: 'Cadastrar Alunos', chave: 'alunos:criar' },
  { nome: 'Editar Alunos', chave: 'alunos:editar' },
  { nome: 'Visualizar Professores', chave: 'professores:ler' },
  { nome: 'Gerir Turmas', chave: 'turmas:gerir' },
  { nome: 'Gerir Calendário', chave: 'calendario:gerir' },
  { nome: 'Gerir Permissões', chave: 'admin:permissoes' },
];

async function main() {
  console.log('🌱 Iniciando seed de permissões...');

  for (const permissao of permissoesIniciais) {
    await prisma.permissao.upsert({
      where: { chave: permissao.chave },
      update: {},
      create: permissao,
    });
  }

  // Criar cargo Administrador com todas as permissões
  const todasAsPermissoes = await prisma.permissao.findMany();
  
  await prisma.cargo.upsert({
    where: { nome: 'Administrador' },
    update: {
      permissoes: {
        set: todasAsPermissoes.map(p => ({ id: p.id }))
      }
    },
    create: {
      nome: 'Administrador',
      permissoes: {
        connect: todasAsPermissoes.map(p => ({ id: p.id }))
      }
    }
  });

  // Criar outros cargos padrão
  const cargosPadrao = ['Aluno', 'Professor', 'Funcionário'];
  for (const cargoNome of cargosPadrao) {
    await prisma.cargo.upsert({
      where: { nome: cargoNome },
      update: {},
      create: { 
        nome: cargoNome,
        permissoes: {
          connect: todasAsPermissoes.filter(p => p.chave.includes(':ler')).map(p => ({ id: p.id }))
        }
      }
    });
  }

  // Estrutura Escolar
  const niveis = [
    { 
      nome: 'INFANTIL', 
      series: [
        { nome: 'Infantil 2', min: 2, max: 2 },
        { nome: 'Infantil 3', min: 3, max: 3 },
        { nome: 'Infantil 4', min: 4, max: 4 },
        { nome: 'Infantil 5', min: 5, max: 5 }
      ] 
    },
    { 
      nome: 'FUNDAMENTAL_I', 
      series: [
        { nome: '1º Ano', min: 6, max: 6 },
        { nome: '2º Ano', min: 7, max: 7 },
        { nome: '3º Ano', min: 8, max: 8 },
        { nome: '4º Ano', min: 9, max: 9 },
        { nome: '5º Ano', min: 10, max: 10 }
      ] 
    },
    { nome: 'FUNDAMENTAL_II', series: [{ nome: '6º Ano', min: 11, max: 11 }, { nome: '9º Ano', min: 14, max: 14 }] },
    { nome: 'MEDIO', series: [{ nome: '1ª Série', min: 15, max: 15 }, { nome: '3ª Série', min: 17, max: 17 }] }
  ];

  for (const n of niveis) {
    const nivel = await prisma.nivelEnsino.upsert({
      where: { nome: n.nome },
      update: {},
      create: { nome: n.nome }
    });

    for (const s of n.series) {
      await prisma.serie.upsert({
        where: { id: `${n.nome}_${s.nome}` }, // Usando id determinístico para seed
        update: {},
        create: {
          id: `${n.nome}_${s.nome}`,
          nome: s.nome,
          idadeMin: s.min,
          idadeMax: s.max,
          nivelId: nivel.id
        }
      });
    }
  }

  // Ano Letivo e Eventos Municipais
  const ano2026 = await prisma.anoLetivo.upsert({
    where: { nome: '2026' },
    update: {},
    create: {
      nome: '2026',
      dataInicio: new Date(2026, 1, 1), // Fev 2026
      dataFim: new Date(2026, 11, 20), // Dez 2026
      metaDiasLetivos: 200
    }
  });

  // Decreto 1.534 - Ponto Facultativo 02/01/2026
  await prisma.eventoCalendario.upsert({
    where: { id: 'decreto-1534-caucaia' },
    update: {},
    create: {
      id: 'decreto-1534-caucaia',
      anoLetivoId: ano2026.id,
      data: new Date(2026, 0, 2),
      tipo: 'RECESSO',
      descricao: 'Decreto 1.534 - Ponto Facultativo Municipal',
      ehLetivo: false
    }
  });

  // Professores das Portarias de Caucaia (Exemplo de Conformidade)
  const cargoDocente = await prisma.cargo.findUnique({ where: { nome: 'Professor' } });
  
  // 1. Elayne Azevedo Batista (Exonerada Portaria 983)
  const profElayne = await prisma.professor.create({
    data: {
      titulacao: 'Mestrado',
      cargaHorariaMax: 2400,
      tipoContrato: 'CONCURSADO',
      status: 'EXONERADO',
      pessoa: {
        create: {
          dataNascimento: new Date(1985, 5, 20),
          usuario: {
            create: {
              nome: 'Elayne Azevedo Batista',
              email: 'elayne.azevedo@caucaia.ce.gov.br',
              senha: 'mudar123',
              cargoId: cargoDocente!.id
            }
          }
        }
      },
      ocorrencias: {
        create: {
          data: new Date(2025, 11, 24),
          tipo: 'EXONERACAO',
          documento: 'Portaria Nº 983/2025',
          descricao: 'Exoneração a pedido/ofício conforme DOE.',
          bloqueiaAlocacao: true
        }
      }
    }
  });

  // 2. Francisco de Paula Rêgo Carvalho (PAD Abandono)
  const profFrancisco = await prisma.professor.create({
    data: {
      titulacao: 'Graduação',
      cargaHorariaMax: 2400,
      tipoContrato: 'EFETIVO',
      status: 'AFASTADO',
      pessoa: {
        create: {
          dataNascimento: new Date(1978, 10, 15),
          usuario: {
            create: {
              nome: 'Francisco de Paula Rêgo Carvalho',
              email: 'francisco.rego@caucaia.ce.gov.br',
              senha: 'mudar123',
              cargoId: cargoDocente!.id
            }
          }
        }
      },
      ocorrencias: {
        create: {
          data: new Date(2025, 11, 30),
          tipo: 'PAD',
          documento: 'Edital de Citação 30/12/2025',
          descricao: 'Instauração de PAD por abandono de cargo.',
          bloqueiaAlocacao: true
        }
      }
    }
  });

  console.log('✅ Seed finalizado com sucesso.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
