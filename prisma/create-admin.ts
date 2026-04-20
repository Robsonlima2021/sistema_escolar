import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@lardclara.org';
  const senhaPlana = 'admin123';
  const nome = 'Administrador Geral';

  console.log(`🚀 Iniciando criação do usuário admin: ${email}...`);

  // Buscar o cargo Administrador
  const cargoAdmin = await prisma.cargo.findUnique({
    where: { nome: 'Administrador' }
  });

  if (!cargoAdmin) {
    throw new Error('❌ Cargo "Administrador" não encontrado. Certifique-se de que o seed foi executado.');
  }

  // Hash da senha
  const senhaHash = await bcrypt.hash(senhaPlana, 10);

  // Criar ou atualizar o usuário
  const admin = await prisma.usuario.upsert({
    where: { email },
    update: {
      senha: senhaHash,
      cargoId: cargoAdmin.id,
      nome
    },
    create: {
      email,
      senha: senhaHash,
      nome,
      cargoId: cargoAdmin.id
    }
  });

  console.log('✅ Usuário administrador criado/atualizado com sucesso!');
  console.log(`📧 Email: ${admin.email}`);
  console.log(`🔑 Senha: ${senhaPlana}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
