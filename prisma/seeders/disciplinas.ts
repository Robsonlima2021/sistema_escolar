import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const disciplinasBase = [
  // Base Comum (Preferencialmente Manhã)
  { nome: 'Língua Portuguesa', codigo: 'LP', area: 'Base Comum', ch: 300 },
  { nome: 'Matemática', codigo: 'MA', area: 'Base Comum', ch: 300 },
  { nome: 'Ciências', codigo: 'CI', area: 'Base Comum', ch: 100 },
  { nome: 'História', codigo: 'H', area: 'Base Comum', ch: 50 },
  { nome: 'Geografia', codigo: 'G', area: 'Base Comum', ch: 50 },
  { nome: 'Ensino Religioso', codigo: 'ER', area: 'Base Comum', ch: 50 },
  { nome: 'Arte', codigo: 'AR', area: 'Base Comum', ch: 50 },
  { nome: 'Educação Física', codigo: 'EF', area: 'Base Comum', ch: 100 },
  
  // Base Diversificada (Preferencialmente Tarde)
  { nome: 'Ativ. Orientadas de Língua Portuguesa', codigo: 'AOLP', area: 'Base Diversificada', ch: 300 },
  { nome: 'Apoio Operacional Matemática', codigo: 'AOM', area: 'Base Diversificada', ch: 250 },
  { nome: 'Tecnologia Digital (TDIC)', codigo: 'TDIC', area: 'Base Diversificada', ch: 50 },
  { nome: 'Educação Cidadã (ELE)', codigo: 'ELE', area: 'Base Diversificada', ch: 50 },
  { nome: 'Cidadania e Ética', codigo: 'CID', area: 'Base Diversificada', ch: 50 },
  { nome: 'Educação Ambiental (EAM)', codigo: 'EAM', area: 'Base Diversificada', ch: 100 },
  { nome: 'Literatura, Cultura e Identidade', codigo: 'LCI', area: 'Base Diversificada', ch: 100 },
  { nome: 'Recreação e Jogos Pedagógicos', codigo: 'RJP', area: 'Base Diversificada', ch: 100 },
  { nome: 'Literatura e Arte', codigo: 'LAR', area: 'Base Diversificada', ch: 100 },
  { nome: 'Atendimento Educacional Especializado', codigo: 'AEE', area: 'Inclusão', ch: 1200 }
];

async function main() {
  console.log('🌱 Semeando disciplinas (Base Comum e Diversificada)...');
  
  for (const disc of disciplinasBase) {
    await prisma.disciplina.upsert({
      where: { codigo: disc.codigo },
      update: {
        nome: disc.nome,
        areaConhecimento: disc.area,
        cargaHoraria: disc.ch
      },
      create: {
        nome: disc.nome,
        codigo: disc.codigo,
        areaConhecimento: disc.area,
        cargaHoraria: disc.ch
      }
    });
  }
  
  console.log('✅ Disciplinas sincronizadas.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
