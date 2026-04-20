import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const professoresEfetivos = [
  {
    nome: "Aiana Jessyca Marques Da Silva",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "IV A", serie: "Infantil 4", turno: "MANHA", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "IV B", serie: "Infantil 4", turno: "TARDE", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "4º A", serie: "4º Ano", turno: "MANHA", disciplinas: ["AOM"] },
      { turma: "4º B", serie: "4º Ano", turno: "TARDE", disciplinas: ["AR", "LAR"] }
    ]
  },
  {
    nome: "Ana Patrícia Da Silva Crisostomo",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "4º B", serie: "4º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "TDIC", "ELE", "LCI", "CID"] },
      { turma: "5º C", serie: "5º Ano", turno: "TARDE", disciplinas: ["ELE", "CID", "LAR"] }
    ]
  },
  {
    nome: "Andrea Pimentel De Carvalho Gomes",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "2º D", serie: "2º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "EAM", "CID", "TDIC", "AR", "LAR", "RJP"] },
      { turma: "5º B", serie: "5º Ano", turno: "TARDE", disciplinas: ["LP"] }
    ]
  },
  {
    nome: "Antônia Aparecida De Oliveira",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 195,
    alocacoes: [
      { turma: "1º C", serie: "1º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "AR", "EAM", "CID", "TDIC"] },
      { turma: "4º D", serie: "4º Ano", turno: "TARDE", disciplinas: ["ER"] }
    ]
  },
  {
    nome: "Antônio Alberto Peixoto Mota",
    formacao: "Especialista",
    base: "Ed Física",
    ch: 120, // Redução
    alocacoes: [
      { turma: "5º A", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["EF", "RJP"] },
      { turma: "5º B", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["EF", "RJP"] },
      { turma: "4º A", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["EF", "RJP"] },
      { turma: "2º A", serie: "2º Ano", turno: "INTEGRAL", disciplinas: ["EF", "RJP"] }
    ]
  },
  {
    nome: "Antonio Edson Alves Da Silva",
    formacao: "Doutor",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "2º C", serie: "2º Ano", turno: "MANHA", disciplinas: ["MA", "AOM"] },
      { turma: "5º C", serie: "5º Ano", turno: "TARDE", disciplinas: ["MA", "AOM"] },
      { turma: "3º A", serie: "3º Ano", turno: "MANHA", disciplinas: ["MA"] }
    ]
  },
  {
    nome: "Bruna Martins Pamponet Carvalho",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 195,
    alocacoes: [
      { turma: "3º C", serie: "3º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "TDIC", "ELE", "LCI"] },
      { turma: "4º D", serie: "4º Ano", turno: "TARDE", disciplinas: ["AOM"] }
    ]
  },
  {
    nome: "Cícera Da Silva Ribeiro",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "1º B", serie: "1º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "AR", "EAM", "CID", "TDIC", "LAR"] },
      { turma: "3º B", serie: "3º Ano", turno: "TARDE", disciplinas: ["AR"] }
    ]
  },
  {
    nome: "Denise Fernandes Nogueira",
    formacao: "Mestre",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "2º A", serie: "2º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "AR", "EAM", "CID", "TDIC", "LAR"] },
      { turma: "5º A", serie: "5º Ano", turno: "TARDE", disciplinas: ["AR"] }
    ]
  },
  {
    nome: "Elisa Alves Mariano",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 90, // Redução
    alocacoes: [
      { turma: "1º D", serie: "1º Ano", turno: "TARDE", disciplinas: ["MA", "AOM"] },
      { turma: "2º D", serie: "2º Ano", turno: "TARDE", disciplinas: ["AOM"] },
      { turma: "3º E", serie: "3º Ano", turno: "TARDE", disciplinas: ["MA", "AOM"] }
    ]
  },
  {
    nome: "Erika Maria Da Silva Cavalcante",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 195,
    alocacoes: [
      { turma: "3º A", serie: "3º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "AR", "TDIC", "ELE", "LCI", "LAR", "CID"] },
      { turma: "5º B", serie: "5º Ano", turno: "TARDE", disciplinas: ["AR"] }
    ]
  },
  {
    nome: "Fabiane Torres Dos Santos Teles",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "1º A", serie: "1º Ano", turno: "MANHA", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "AR", "EAM", "CID", "TDIC", "LAR"] },
      { turma: "4º D", serie: "4º Ano", turno: "TARDE", disciplinas: ["AR"] }
    ]
  },
  {
    nome: "Fernanda Silva Da Rocha Gomes",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "1º A", serie: "1º Ano", turno: "INTEGRAL", disciplinas: ["EF", "RJP"] },
      { turma: "2º B", serie: "2º Ano", turno: "INTEGRAL", disciplinas: ["EF"] },
      { turma: "2º C", serie: "2º Ano", turno: "INTEGRAL", disciplinas: ["EF", "TDIC"] },
      { turma: "3º A", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["EF", "RJP"] }
    ]
  },
  {
    nome: "Francisco Jahannes Dos Santos",
    formacao: "Doutor",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "5º C", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "LCI", "H", "G", "TDIC"] },
      { turma: "4º C", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["MA"] }
    ]
  },
  {
    nome: "Gizele Santos Malcher",
    formacao: "Mestre",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "SALA AEE", serie: "1º Ano", turno: "INTEGRAL", disciplinas: ["AEE"] }
    ]
  },
  {
    nome: "Francisca Claudia Vieira Dos Santos",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "INF 3 A", serie: "Infantil 3", turno: "MANHA", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "INF 2 A", serie: "Infantil 2", turno: "MANHA", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "2º B", serie: "2º Ano", turno: "TARDE", disciplinas: ["MA"] }
    ]
  },
  {
    nome: "Francisca Joncylana Ferreira",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "4º C", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "TDIC", "ELE", "LCI", "CID", "AR", "LAR"] },
      { turma: "4º D", serie: "4º Ano", turno: "TARDE", disciplinas: ["LAR"] }
    ]
  },
  {
    nome: "Francisco Jose Paiva Vieira Pordeus",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "4º D", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "LCI", "H", "G", "TDIC"] },
      { turma: "3º D", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["MA"] }
    ]
  },
  {
    nome: "Gabriel Eleres De Aquino",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 100, // Redução
    alocacoes: [
      { turma: "1º C", serie: "1º Ano", turno: "MANHA", disciplinas: ["MA"] },
      { turma: "2º D", serie: "2º Ano", turno: "MANHA", disciplinas: ["MA", "ER"] },
      { turma: "5º A", serie: "5º Ano", turno: "MANHA", disciplinas: ["MA", "AOM", "LAR"] },
      { turma: "5º B", serie: "5º Ano", turno: "MANHA", disciplinas: ["ELE", "CID", "LAR"] }
    ]
  },
  {
    nome: "Gabriela Ferreira Pereira",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "V B", serie: "Infantil 5", turno: "MANHA", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "V A", serie: "Infantil 5", turno: "TARDE", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "1º B", serie: "1º Ano", turno: "INTEGRAL", disciplinas: ["AOM", "RJP"] }
    ]
  },
  {
    nome: "José Alécio Rodrigues",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "5º A", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["MA", "AOM"] },
      { turma: "4º C", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["AOM"] }
    ]
  },
  {
    nome: "Juliana Lima Nunes",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "2º B", serie: "2º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "AR", "TDIC", "EAM", "CID", "RJP"] },
      { turma: "4º A", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["LAR"] }
    ]
  },
  {
    nome: "Karen Monaliza Lemos Ferreira",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "1º A", serie: "1º Ano", turno: "INTEGRAL", disciplinas: ["MA", "AOM"] },
      { turma: "2º A", serie: "2º Ano", turno: "INTEGRAL", disciplinas: ["MA", "AOM"] },
      { turma: "3º A", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["AOM"] }
    ]
  },
  {
    nome: "Lidia Alves Do Nascimento Paulo",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "4º A", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "TDIC", "ELE", "LCI", "CID"] },
      { turma: "5º A", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["ER", "CID", "ELE"] }
    ]
  },
  {
    nome: "Maria Eduarda Lins De Brito",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 100, // Redução
    alocacoes: [
      { turma: "4º B", serie: "4º Ano", turno: "TARDE", disciplinas: ["MA", "AOM"] },
      { turma: "3º C", serie: "3º Ano", turno: "TARDE", disciplinas: ["MA", "AOM"] },
      { turma: "5º A", serie: "5º Ano", turno: "TARDE", disciplinas: ["AR", "LAR"] },
      { turma: "3º D", serie: "3º Ano", turno: "TARDE", disciplinas: ["AR", "ER"] }
    ]
  },
  {
    nome: "Maria Jose Da Silva Amorim",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "V A", serie: "Infantil 5", turno: "MANHA", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "V B", serie: "Infantil 5", turno: "TARDE", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "1º C", serie: "1º Ano", turno: "INTEGRAL", disciplinas: ["AOM", "RJP"] }
    ]
  },
  {
    nome: "Maria Kasia Da Silva Oliveira",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "5º D", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "TDIC", "ELE", "LCI", "AR", "LAR", "CID"] },
      { turma: "3º D", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["CID"] }
    ]
  },
  {
    nome: "Maria Rebeca Damasceno Pinheiro",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 195,
    alocacoes: [
      { turma: "3º E", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "TDIC", "ELE", "LCI", "CID", "AR", "LAR"] },
      { turma: "4º D", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["CID"] }
    ]
  },
  {
    nome: "Maricelia Damasceno Rocha Parente",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 150,
    alocacoes: [
      { turma: "IV B", serie: "Infantil 4", turno: "MANHA", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] },
      { turma: "IV A", serie: "Infantil 4", turno: "TARDE", disciplinas: ["LP", "MA", "CI", "H", "G", "ER", "AR"] }
    ]
  },
  {
    nome: "Mikaely Mendes Rocha",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 195,
    alocacoes: [
      { turma: "3º C", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "CID", "TDIC", "AR", "LAR", "ELE", "LCI"] },
      { turma: "4º D", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["ELE"] }
    ]
  },
  {
    nome: "Neusa Maria Da Silva Rodrigues",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "2º C", serie: "2º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "EAM", "CID", "AR", "ER", "LAR", "RJP"] }
    ]
  },
  {
    nome: "Paloma Braga Caliope",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "5º B", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["MA", "AOM"] },
      { turma: "3º B", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["MA", "AOM"] },
      { turma: "2º B", serie: "2º Ano", turno: "INTEGRAL", disciplinas: ["AOM"] }
    ]
  },
  {
    nome: "Paulo Marcilio Sousa Soares",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "5º B", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "LCI", "H", "G", "TDIC"] },
      { turma: "4º A", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["MA"] }
    ]
  },
  {
    nome: "Stela Maia Parente Pinheiro",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "4º D", serie: "4º Ano", turno: "INTEGRAL", disciplinas: ["MA", "AOM"] },
      { turma: "5º D", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["MA", "AOM"] },
      { turma: "3º D", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["AOM"] }
    ]
  },
  {
    nome: "Tarciana Teixeira",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 200,
    alocacoes: [
      { turma: "3º B", serie: "3º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "CID", "TDIC", "LAR", "ELE", "LCI"] },
      { turma: "5º C", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["ER", "AR"] }
    ]
  },
  {
    nome: "Thayane Farias Pereira",
    formacao: "Especialista",
    base: "Pedagogia",
    ch: 195,
    alocacoes: [
      { turma: "1º D", serie: "1º Ano", turno: "INTEGRAL", disciplinas: ["LP", "AOLP", "CI", "H", "G", "ER", "AR", "EAM", "CID", "TDIC", "LAR"] },
      { turma: "5º B", serie: "5º Ano", turno: "INTEGRAL", disciplinas: ["ER"] }
    ]
  },
];

async function main() {
  console.log('🌱 Semeando Corpo Docente Efetivo e Alocações...');
  
  const cargoDocente = await prisma.cargo.findUnique({ where: { nome: 'Professor' } });
  if (!cargoDocente) throw new Error('Cargo Professor não encontrado. Rode o seed principal primeiro.');

  for (const p of professoresEfetivos) {
    const email = `${p.nome.toLowerCase().replace(/ /g, '.')}@escola.com`;
    
    // 1. Criar/Buscar Professor vinculando ao Usuario por email
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email },
      include: { pessoa: { include: { professor: true } } }
    });

    let professor;
    if (usuarioExistente?.pessoa?.professor) {
      professor = await prisma.professor.update({
        where: { id: usuarioExistente.pessoa.professor.id },
        data: {
          status: 'ATIVO',
          cargaHorariaMax: p.ch * 12
        },
        include: { pessoa: { include: { usuario: true } } }
      });
    } else {
      professor = await prisma.professor.create({
        data: {
          titulacao: p.formacao,
          cargaHorariaMax: p.ch * 12, 
          tipoContrato: 'EFETIVO',
          status: 'ATIVO',
          pessoa: {
            create: {
              dataNascimento: new Date(1980, 0, 1),
              usuario: {
                create: {
                  nome: p.nome,
                  email: email,
                  senha: 'senha-segura',
                  cargoId: cargoDocente.id
                }
              }
            }
          }
        },
        include: { pessoa: { include: { usuario: true } } }
      });
    }

    // 2. Criar Alocações
    for (const aloc of p.alocacoes) {
      // Buscar Serie
      const serieRec = await prisma.serie.findFirst({
        where: { nome: aloc.serie }
      });
      if (!serieRec) {
        console.warn(`Série ${aloc.serie} não encontrada para ${p.nome}`);
        continue;
      }

      // Criar/Buscar Turma
      const turma = await prisma.turma.upsert({
        where: { codigo: aloc.turma },
        create: {
          codigo: aloc.turma,
          turno: aloc.turno as any,
          capacidadeMax: 30,
          serieId: serieRec.id
        },
        update: {}
      });

      // Vincular Disciplinas
      for (const sigla of aloc.disciplinas) {
        const disc = await prisma.disciplina.findUnique({ where: { codigo: sigla } });
        if (disc) {
          await prisma.alocacao.upsert({
            where: {
              professorId_turmaId_disciplinaId: {
                professorId: professor.id,
                turmaId: turma.id,
                disciplinaId: disc.id
              }
            },
            create: {
              professorId: professor.id,
              turmaId: turma.id,
              disciplinaId: disc.id,
              anoLetivoId: (await prisma.anoLetivo.findFirst({ where: { nome: '2026' } }))!.id
            },
            update: {}
          });
        }
      }
    }
  }

  console.log('✅ Seed de professores e alocações concluído.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
