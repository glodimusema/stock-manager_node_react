import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Création de l'utilisateur Admin
  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash,
      role: 'ADMIN',
    },
  });

  // Catégories
  const categories = await prisma.category.createMany({
    data: [
      { name: 'Informatique' },
      { name: 'Électroménager' },
      { name: 'Bureautique' },
    ],
    skipDuplicates: true,
  });
  console.log(`${categories.count} catégories insérées.`);

  // Produits
  await prisma.product.createMany({
    data: [
      { name: 'Laptop Dell XPS', sku: 'LAP001', price: 1200, unit: 'pcs', categoryId: 1 },
      { name: 'Imprimante HP', sku: 'IMP001', price: 250, unit: 'pcs', categoryId: 3 },
      { name: 'Mixeur Moulinex', sku: 'MIX001', price: 80, unit: 'pcs', categoryId: 2 },
    ],
    skipDuplicates: true,
  });
  console.log('Produits insérés.');

  // Clients - insertion avec upsert (car pas createMany pour upsert)
  const clientsData = [
    {
      firstName: 'Alice',
      lastName: 'Dupont',
      email: 'alice.dupont@example.com',
      phone: '0601020304',
    },
    {
      firstName: 'Bob',
      lastName: 'Martin',
      email: 'bob.martin@example.com',
      phone: '0605060708',
    },
    {
      firstName: 'Charlie',
      lastName: 'Durand',
      email: 'charlie.durand@example.com',
      phone: null,
    },
  ];

  for (const client of clientsData) {
    await prisma.client.upsert({
      where: { email: client.email },
      update: {},
      create: client,
    });
  }
  console.log(`${clientsData.length} clients insérés.`);
}

main()
  .then(() => console.log('Seeding terminé.'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
