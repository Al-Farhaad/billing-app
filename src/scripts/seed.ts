import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { connectDB } from "@/lib/db";
import Invoice from "@/models/Invoice";
import Product from "@/models/Product";
import Shopkeeper from "@/models/Shopkeeper";
import User from "@/models/User";
import { recalculateShopkeeperDue } from "@/lib/invoice-utils";

async function main() {
  await connectDB();

  const clearData = await shouldClearData();
  if (!clearData) {
    console.log("Seed cancelled. Re-run with --yes to clear existing data automatically.");
    return;
  }

  await Promise.all([Invoice.deleteMany({}), Product.deleteMany({}), Shopkeeper.deleteMany({}), User.deleteMany({})]);

  const password = await bcrypt.hash("milad@1234", 12);
  await User.create({
    name: "Farhaad Khan",
    email: "admin@miladbdairy.com",
    password,
    role: "admin",
    businessName: "Milad Dairy",
    businessAddress: "Shop #5, Dairy Colony, Karachi",
    businessPhone: "+92-300-1234567",
  });

  const shopkeepers = await Shopkeeper.insertMany([
    {
      name: "Abdul Rehman",
      shopName: "Al-Rehman Mart",
      phone: "0312-1111111",
      address: "Nazimabad",
    },
    {
      name: "Raza Brothers",
      shopName: "Raza Store",
      phone: "0321-2222222",
      address: "Gulshan",
    },
    {
      name: "Salman Traders",
      shopName: "Salman General Store",
      phone: "0333-3333333",
      address: "Orangi Town",
    },
  ]);

  const products = await Product.insertMany([
    { name: "Milkpack 1 Litre", brand: "Milkpack", category: "milk", size: "1 Litre", price: 180, stock: 120 },
    { name: "Milkpack 500ml", brand: "Milkpack", category: "milk", size: "500ml", price: 95, stock: 160 },
    { name: "Olper's 1 Litre", brand: "Olper's", category: "milk", size: "1 Litre", price: 190, stock: 100 },
    { name: "Olper's 500ml", brand: "Olper's", category: "milk", size: "500ml", price: 100, stock: 130 },
    { name: "Nurpur Butter 200g", brand: "Nurpur", category: "butter", size: "200g", price: 220, unit: "pack", stock: 80 },
    { name: "Olper's Desi Ghee 1kg", brand: "Olper's", category: "ghee", size: "1kg", price: 1800, unit: "tin", stock: 30 },
    { name: "Olper's Yoghurt 400g", brand: "Olper's", category: "yoghurt", size: "400g", price: 130, stock: 90 },
    { name: "Milkpack Yoghurt 200g", brand: "Milkpack", category: "yoghurt", size: "200g", price: 75, stock: 110 },
  ]);

  const productByName = new Map(products.map((product) => [product.name, product]));
  const makeItem = (name: string, quantity: number, unitPrice?: number) => {
    const product = productByName.get(name);
    if (!product) throw new Error(`Missing product ${name}`);
    const price = unitPrice ?? product.price;
    return {
      product: product._id,
      productName: product.name,
      productBrand: product.brand,
      productSize: product.size,
      quantity,
      unitPrice: price,
      totalPrice: quantity * price,
    };
  };

  const invoiceData = [
    {
      shopkeeper: shopkeepers[0]._id,
      deliveryDate: new Date(),
      items: [makeItem("Milkpack 1 Litre", 20), makeItem("Olper's Yoghurt 400g", 10)],
      amountPaid: 2500,
      discount: 100,
      notes: "Morning delivery.",
    },
    {
      shopkeeper: shopkeepers[1]._id,
      deliveryDate: new Date(),
      items: [makeItem("Olper's 1 Litre", 16), makeItem("Nurpur Butter 200g", 8)],
      amountPaid: 0,
    },
    {
      shopkeeper: shopkeepers[2]._id,
      deliveryDate: new Date(),
      items: [makeItem("Olper's Desi Ghee 1kg", 3), makeItem("Milkpack 500ml", 24)],
      amountPaid: 7680,
    },
    {
      shopkeeper: shopkeepers[0]._id,
      deliveryDate: new Date(Date.now() - 86_400_000),
      items: [makeItem("Olper's 500ml", 30), makeItem("Milkpack Yoghurt 200g", 20)],
      amountPaid: 3000,
    },
    {
      shopkeeper: shopkeepers[1]._id,
      deliveryDate: new Date(Date.now() - 172_800_000),
      items: [makeItem("Milkpack 1 Litre", 10), makeItem("Olper's 1 Litre", 10)],
      amountPaid: 3700,
    },
  ];

  for (const data of invoiceData) {
    await Invoice.create(data);
  }

  await Promise.all(shopkeepers.map((shopkeeper) => recalculateShopkeeperDue(String(shopkeeper._id))));

  console.log("Seed complete");
  console.log("Demo login: admin@miladbdairy.com / milad@1234");
}

async function shouldClearData() {
  if (process.argv.includes("--yes")) return true;
  if (!process.stdin.isTTY) return true;

  const rl = createInterface({ input, output });
  const answer = await rl.question("Clear all existing Milad Dairy data before seeding? (y/N) ");
  rl.close();
  return answer.trim().toLowerCase() === "y";
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
