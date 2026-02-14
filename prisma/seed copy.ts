import prisma from "@/lib/prisma";

//const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding...");

  // Create 5 example brands
  const brands = [
    {
      name: "Amazon",
      description:
        "Fake Amazon package delivery and account security notifications",
      category: "E-commerce",
      isCustom: false,
    },
    {
      name: "PayPal",
      description:
        "Suspicious account activity and payment verification requests",
      category: "Financial Services",
      isCustom: false,
    },
    {
      name: "Microsoft",
      description: "Security alerts and subscription renewal notifications",
      category: "Technology",
      isCustom: false,
    },
    {
      name: "Bank of America",
      description:
        "Account alerts, fraud warnings, and urgent security updates",
      category: "Banking",
      isCustom: false,
    },
    {
      name: "IRS",
      description: "Tax notices, refund claims, and urgent compliance warnings",
      category: "Government",
      isCustom: false,
    },
  ];

  for (const brand of brands) {
    const created = await prisma.brand.create({
      data: brand,
    });
    console.log(`Created brand: ${created.name}`);
  }

  console.log("Seeding finished.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
