import prisma from '../src/lib/prisma';

async function main() {
  const disciplinas = await prisma.disciplina.findMany({
    select: { nome: true, codigo: true }
  });
  console.log(JSON.stringify(disciplinas, null, 2));
}

main();
