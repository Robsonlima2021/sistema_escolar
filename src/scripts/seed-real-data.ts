import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando importação do Quadro Real de Professores 2026 - Lar de Clara...');

  // 1. Garantir Ano Letivo 2026
  const anoLetivo = await prisma.anoLetivo.upsert({
    where: { nome: '2026' },
    update: {},
    create: {
      nome: '2026',
      dataInicio: new Date(2026, 0, 20),
      dataFim: new Date(2026, 11, 20),
      metaDiasLetivos: 200
    }
  });

  // 2. Garantir Instituição Lar de Clara
  const larDeClara = await prisma.instituicao.upsert({
    where: { codigoINEP: '23012345' },
    update: {},
    create: {
      nome: 'Lar de Clara',
      codigoINEP: '23012345',
      tipo: 'REGULAR',
      isTempoIntegral: true,
      endereco: 'Caucaia, CE'
    }
  });

  // 3. Garantir Níveis e Séries
  const nivelInfantil = await prisma.nivelEnsino.upsert({
    where: { nome: 'Educação Infantil' },
    update: {},
    create: { nome: 'Educação Infantil' }
  });

  const nivelFundamental = await prisma.nivelEnsino.upsert({
    where: { nome: 'Ensino Fundamental' },
    update: {},
    create: { nome: 'Ensino Fundamental' }
  });

  const seriesNomes = [
    'INF 2 A', 'INF 3 A', 'IV A', 'IV B', 'V A', 'V B',
    '1º A', '1º B', '1º C', '1º D',
    '2º A', '2º B', '2º C', '2º D',
    '3º A', '3º B', '3º C', '3º D', '3º E',
    '4º A', '4º B', '4º C', '4º D',
    '5º A', '5º B', '5º C', '5º D'
  ];

  const turmasMap: Record<string, any> = {};

  for (const sNome of seriesNomes) {
    const isInfantil = sNome.includes('INF') || sNome.includes('IV') || sNome.includes('V');
    const serie = await prisma.serie.upsert({
      where: { id: `serie-${sNome.replace(/ /g, '-')}` }, // Usando ID fixo para o upsert funcionar melhor no seed
      update: { nome: sNome },
      create: {
        id: `serie-${sNome.replace(/ /g, '-')}`,
        nome: sNome,
        nivelId: isInfantil ? nivelInfantil.id : nivelFundamental.id,
        idadeMin: 4,
        idadeMax: 14
      }
    });

    const turma = await prisma.turma.upsert({
      where: { codigo: sNome },
      update: {},
      create: {
        codigo: sNome,
        serieId: serie.id,
        turno: 'INTEGRAL',
        capacidadeMax: 25,
        instituicaoId: larDeClara.id,
        isTempoIntegral: true
      }
    });
    turmasMap[sNome] = turma;
  }

  // 4. Disciplinas e Cores
  const coresMaterias: Record<string, { nome: string, cor: string }> = {
    'LP': { nome: 'Língua Portuguesa', cor: '#1D70B8' },
    'AOLP': { nome: 'Atividade Orientada LP', cor: '#62A3D8' },
    'MA': { nome: 'Matemática', cor: '#D4351C' },
    'AOM': { nome: 'Atividade Orientada MAT', cor: '#EB7D6B' },
    'CI': { nome: 'Ciências', cor: '#00703C' },
    'H': { nome: 'História', cor: '#8561C5' },
    'G': { nome: 'Geografia', cor: '#F49027' },
    'ER': { nome: 'Ensino Religioso', cor: '#B1B4B6' },
    'TDIC': { nome: 'Tecnologias Digitais', cor: '#28A197' },
    'ELE': { nome: 'Eletiva', cor: '#6F72AF' },
    'LCI': { nome: 'Língua e Cultura Indígena', cor: '#4C2C92' },
    'CID': { nome: 'Cidadania e Ética', cor: '#003078' },
    'AR': { nome: 'Arte', cor: '#FFDD00' },
    'LAR': { nome: 'Literatura e Arte', cor: '#FFBC3D' },
    'EAM': { nome: 'Educação Ambiental', cor: '#005A30' },
    'RJP': { nome: 'Recreação e Jogos Pedagógicos', cor: '#F47738' },
    'EF': { nome: 'Educação Física', cor: '#28A197' },
    'TTC': { nome: 'Todos os Campos (Infantil)', cor: '#1D70B8' },
    'PROJETO': { nome: 'Projeto Institucional', cor: '#FF69B4' }
  };

  const discMap: Record<string, any> = {};
  for (const [codigo, data] of Object.entries(coresMaterias)) {
    const d = await prisma.disciplina.upsert({
      where: { codigo },
      update: { cor: data.cor },
      create: {
        nome: data.nome,
        codigo: codigo,
        areaConhecimento: 'Geral',
        cargaHoraria: 100,
        cor: data.cor
      }
    });
    discMap[codigo] = d;
  }

  // 5. Professores Reais
  const professoresDados = [
    { nome: 'Aiana Jessyca Marques Da Silva', vinculo: 'Efetiva', nivel: 'Especialista', turmas: ['IV A', 'IV B', '4º A', '4º B'], disciplinas: ['TTC', 'AOM', 'AR', 'LAR'] },
    { nome: 'Ana Patrícia Da Silva Crisostomo', vinculo: 'Efetiva', nivel: 'Especialista', turmas: ['4º B', '5º A'], disciplinas: ['LP', 'AOLP', 'CI', 'H', 'G', 'ER', 'TDIC', 'ELE', 'LCI', 'CID', 'LAR'] },
    { nome: 'Andrea Pimentel De Carvalho Gomes', vinculo: 'Efetiva', nivel: 'Especialista', turmas: ['2º D', '5º B'], disciplinas: ['LP', 'AOLP', 'CI', 'H', 'G', 'EAM', 'CID', 'TDIC', 'AR', 'LAR', 'RJP'] },
    { nome: 'Antônia Aparecida De Oliveira', vinculo: 'Efetiva', nivel: 'Especialista', turmas: ['1º C', '4º D'], disciplinas: ['LP', 'AOLP', 'CI', 'H', 'G', 'ER', 'AR', 'EAM', 'CID', 'TDIC'] },
    { nome: 'Antônio Alberto Peixoto Mota', vinculo: 'Efetivo', nivel: 'Especialista', turmas: ['5º A', '5º B', '5º C', '5º D', '4º A', '4º B', '4º C'], disciplinas: ['EF', 'RJP', 'PROJETO'] },
  ];

  for (const prof of professoresDados) {
    const p = await prisma.pessoa.create({
      data: {
        nome: prof.nome,
        dataNascimento: new Date(1985, 5, 15),
        avatarUrl: `https://i.pravatar.cc/150?u=${prof.nome.replace(/ /g, '')}`,
        professor: {
          create: {
            titulacao: prof.nivel,
            cargaHorariaMax: 2400,
            tipoContrato: prof.vinculo === 'Efetivo' || prof.vinculo === 'Efetiva' ? 'EFETIVO' : 'TEMPORARIO',
            categoriaP: prof.nivel === 'Especialista' ? 'P3' : 'P1',
            status: 'ATIVO',
            instituicaoId: larDeClara.id
          }
        }
      },
      include: { professor: true }
    });

    for (const tNome of prof.turmas) {
      const turma = turmasMap[tNome];
      if (!turma || !p.professor) continue;

      for (const dCod of prof.disciplinas) {
        const disc = discMap[dCod];
        if (!disc) continue;

        const aloc = await prisma.alocacao.create({
          data: {
            professorId: p.professor.id,
            turmaId: turma.id,
            disciplinaId: disc.id,
            cargaHoraria: 1,
            anoLetivoId: anoLetivo.id
          }
        });

        // Seed some schedule data for 5th Grade A
        if (tNome === '5º A') {
           const slot = dCod === 'LP' ? '07:30' : dCod === 'MA' ? '08:20' : dCod === 'EF' ? '09:10' : null;
           if (slot) {
              await prisma.gradeHoraria.create({
                data: {
                  turmaId: turma.id,
                  diaSemana: 1,
                  horaInicio: slot,
                  horaFim: '08:20',
                  alocacaoId: aloc.id
                }
              });
           }
        }
      }
    }
  }

  // Criar Usuário Admin se não existir
  await prisma.usuario.upsert({
    where: { email: 'admin@lardclara.org' },
    update: {},
    create: {
      email: 'admin@lardclara.org',
      nome: 'Administrador Lar de Clara',
      senha: 'admin123',
      cargo: {
        connectOrCreate: {
          where: { nome: 'Administrador' },
          create: { nome: 'Administrador' }
        }
      }
    }
  });

  console.log('Quadro Real de Professores 2026 importado com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
