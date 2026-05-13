import bcrypt from 'bcryptjs';
import slugify from 'slugify';
import { prisma } from '../models/prisma.js';

function sl(text) {
  return slugify(text, { lower: true, strict: true, trim: true });
}

async function upsertCategory(name, parentId = null) {
  const slug = sl(name);
  return prisma.category.upsert({
    where: { slug },
    update: { name, parentId },
    create: { name, slug, parentId }
  });
}

async function upsertUser({ email, password, name, role }) {
  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.upsert({
    where: { email },
    update: { name, role, passwordHash },
    create: { email, name, role, passwordHash }
  });
}

async function main() {
  await prisma.$connect();

  const admin = await upsertUser({
    email: 'admin@example.com',
    password: 'Admin@123',
    name: 'Admin',
    role: 'ADMIN'
  });

  const user = await upsertUser({
    email: 'user@example.com',
    password: 'User@1234',
    name: 'Demo User',
    role: 'USER'
  });

  // Create baseline cart + wishlist for the demo user.
  await prisma.cart.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id }
  });
  await prisma.wishlist.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id }
  });

  const electronics = await upsertCategory('Electronics');
  const fashion = await upsertCategory('Fashion');
  const home = await upsertCategory('Home & Kitchen');

  const products = [
    {
      name: 'Wireless Headphones',
      description: 'Premium wireless headphones with ANC and 30-hour battery.',
      price: '149.99',
      compareAtPrice: '199.99',
      stock: 25,
      isFeatured: true,
      categoryId: electronics.id
    },
    {
      name: 'Smart Watch',
      description: 'Fitness-focused smartwatch with heart rate tracking and GPS.',
      price: '129.00',
      compareAtPrice: '159.00',
      stock: 40,
      isFeatured: true,
      categoryId: electronics.id
    },
    {
      name: '4K Ultra HD TV',
      description: 'Immersive viewing experience with stunning 4K clarity.',
      price: '499.00',
      compareAtPrice: '599.00',
      stock: 12,
      isFeatured: false,
      categoryId: electronics.id
    },
    {
      name: 'Bluetooth Speaker',
      description: 'Portable, waterproof speaker with 12-hour battery life.',
      price: '59.99',
      compareAtPrice: null,
      stock: 80,
      isFeatured: true,
      categoryId: electronics.id
    },
    {
      name: 'Minimalist Hoodie',
      description: 'Soft fleece hoodie, tailored fit, everyday comfort.',
      price: '49.99',
      compareAtPrice: null,
      stock: 60,
      isFeatured: false,
      categoryId: fashion.id
    },
    {
      name: 'Classic White Sneakers',
      description: 'Versatile and comfortable shoes for everyday wear.',
      price: '75.00',
      compareAtPrice: '90.00',
      stock: 45,
      isFeatured: true,
      categoryId: fashion.id
    },
    {
      name: 'Leather Messenger Bag',
      description: 'Premium full-grain leather bag perfect for laptops.',
      price: '120.00',
      compareAtPrice: '150.00',
      stock: 20,
      isFeatured: false,
      categoryId: fashion.id
    },
    {
      name: 'Ceramic Mug Set',
      description: 'Set of 4 ceramic mugs, microwave and dishwasher safe.',
      price: '24.50',
      compareAtPrice: '29.99',
      stock: 80,
      isFeatured: false,
      categoryId: home.id
    },
    {
      name: 'Air Purifier',
      description: 'HEPA air purifier for large rooms. Removes 99.97% of particles.',
      price: '199.99',
      compareAtPrice: '249.99',
      stock: 35,
      isFeatured: true,
      categoryId: home.id
    }
  ];

  for (const p of products) {
    const slug = sl(p.name);
    const product = await prisma.product.upsert({
      where: { slug },
      update: { ...p },
      create: { ...p, slug }
    });

    // Simple placeholder image URLs (use real uploads in production)
    await prisma.productImage.createMany({
      data: [
        {
          productId: product.id,
          url: `https://picsum.photos/seed/${encodeURIComponent(slug)}/800/800`,
          alt: product.name,
          isPrimary: true
        }
      ],
      skipDuplicates: true
    });
  }

  console.log('Seed complete:', { adminEmail: admin.email, userEmail: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
