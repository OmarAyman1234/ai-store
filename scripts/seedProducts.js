process.loadEnvFile()
import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";

// Keyword rules used here:
// - Arabic keywords are written ALREADY NORMALIZED, the same way normalizeText() does it:
//   ة -> ه, أ/إ/آ -> ا, ى -> ي (so "ساعه", not "ساعة"). Do not write the "correct" spelling,
//   and do not add both spellings, they are the same word after normalization.
// - Franco spellings + English synonyms people really type.
// - Compound words appear BOTH joined and split ("smartphone" / "smart phone"),
//   because the text index treats them as different tokens.
// - No words that already sit in the name/description unless the joined/split form differs.
// - No generic words ("computer", "pc", "gaming" everywhere) that would pull unrelated products.

const categoryNames = ["Electronics", "Fashion"];

const products = {
    Electronics: [
        { name: "Smartwatch 1.85\" AMOLED", price: 2400, stockCount: 35,
          description: "1.85 inch AMOLED smartwatch with heart rate, sleep tracking, step counter and call notifications.",
          keywords: ["ساعه ذكيه", "sa3a", "smart watch"] },
        { name: "Android Smartphone 8GB/256GB", price: 11500, stockCount: 22,
          description: "6.6 inch display smartphone with 8GB RAM, 256GB storage and a 50MP camera.",
          keywords: ["موبايل", "موبيل", "تليفون", "هاتف", "mobile", "smart phone"] },
        { name: "Entry-Level Android Phone 4GB/128GB", price: 4800, stockCount: 6,
          description: "6.5 inch budget smartphone with 4GB RAM, 128GB storage and a 5000mAh battery.",
          keywords: ["موبايل", "موبيل", "تليفون", "هاتف", "mobile", "smart phone"] },
        { name: "Wireless Bluetooth Earbuds", price: 750, stockCount: 80,
          description: "True wireless earbuds with a charging case and up to 20 hours of total playtime.",
          keywords: ["سماعات", "سماعه بلوتوث", "sama3a", "ear buds", "earphones", "ear phones", "airpods", "air pods"] },
        { name: "Over-Ear Wireless Headphones", price: 1500, stockCount: 30,
          description: "Foldable over-ear Bluetooth headphones with a built-in microphone.",
          keywords: ["سماعه", "سماعات", "هيدفون", "sama3a", "head phones", "headset"] },
        { name: "Power Bank 20000mAh", price: 900, stockCount: 60,
          description: "20000mAh portable battery with two USB ports and fast charging.",
          keywords: ["باور بانك", "شاحن متنقل", "بطاريه", "powerbank"] },
        { name: "65W USB-C Fast Charger", price: 750, stockCount: 70,
          description: "65W wall charger for phones, tablets and laptops.",
          keywords: ["شاحن سريع", "adapter", "type c"] },
        { name: "USB-C Cable 1m", price: 150, stockCount: 150,
          description: "Braided 1 meter USB-C charging and data cable.",
          keywords: ["كابل", "كابله", "كبل", "سلك", "wire", "cord", "type c", "charger", "شاحن"] },
        { name: "Portable Bluetooth Speaker", price: 1700, stockCount: 4,
          description: "Water-resistant Bluetooth speaker with 12 hours of battery life.",
          keywords: ["سبيكر", "مكبر صوت", "spiker"] },
        { name: "Laptop 15.6\" Core i5 16GB/512GB", price: 32000, stockCount: 2,
          description: "15.6 inch Full HD laptop with Intel Core i5, 16GB RAM and a 512GB SSD.",
          keywords: ["لابتوب", "لاب توب", "كمبيوتر محمول", "labtop", "lap top"] },
        { name: "Wireless Mouse", price: 300, stockCount: 90,
          description: "2.4GHz wireless optical mouse with a USB receiver.",
          keywords: ["ماوس", "فاره", "maus"] },
        { name: "Mechanical Gaming Keyboard", price: 1500, stockCount: 28,
          description: "Backlit mechanical keyboard with blue switches.",
          keywords: ["كيبورد", "لوحه مفاتيح", "kibord", "key board"] },
        { name: "24-inch Full HD Monitor", price: 5500, stockCount: 15,
          description: "24 inch IPS monitor, 1920x1080, 75Hz, HDMI and VGA.",
          keywords: ["شاشه", "مونيتور", "screen", "display"] },
        { name: "43-inch Smart TV", price: 16500, stockCount: 0,
          description: "43 inch Full HD smart TV with built-in apps and Wi-Fi.",
          keywords: ["تلفزيون", "تليفزيون", "تلفاز", "تي في", "شاشه", "television"] },
        { name: "Wi-Fi Security Camera", price: 1100, stockCount: 0,
          description: "Indoor 1080p Wi-Fi camera with night vision and motion alerts.",
          keywords: ["كاميرا مراقبه", "cctv", "wifi"] }
    ],

    Fashion: [
        { name: "Men's Cotton Polo Shirt", price: 550, stockCount: 60,
          description: "Short-sleeve cotton polo shirt in a regular fit.",
          keywords: ["بولو شيرت", "تيشيرت", "tshirt", "t shirt"] },
        { name: "Blue Pullover Hoodie", price: 850, stockCount: 45,
          description: "Soft fleece pullover hoodie with a front pocket.",
          keywords: ["هودي", "سويت شيرت", "hoody", "sweatshirt", "sweat shirt"] },
        { name: "Men's Slim-Fit Jeans", price: 950, stockCount: 50,
          description: "Stretch denim slim-fit jeans in dark wash.",
          keywords: ["بنطلون جينز", "pants"] },
        { name: "Men's Running Sneakers", price: 1600, stockCount: 40,
          description: "Lightweight breathable running shoes with a cushioned sole.",
          keywords: ["كوتشي", "حذاء رياضي", "trainers"] },
        { name: "Men's Leather Belt", price: 350, stockCount: 70,
          description: "Genuine leather belt with a classic metal buckle.",
          keywords: ["حزام", "كمر", "جلد"] },
        { name: "Baseball Cap", price: 250, stockCount: 85,
          description: "Adjustable cotton baseball cap.",
          keywords: ["كاب", "قبعه", "طاقيه", "hat"] },
        { name: "Men's Formal Shirt", price: 700, stockCount: 35,
          description: "Long-sleeve formal shirt for the office, easy to iron.",
          keywords: ["قميص رسمي", "كلاسيك"] },
        { name: "Men's Leather Wallet", price: 400, stockCount: 6,
          description: "Genuine leather bifold wallet with card slots.",
          keywords: ["محفظه", "جلد"] },
        { name: "Crew Socks (3-Pack)", price: 180, stockCount: 120,
          description: "Pack of three cotton crew socks.",
          keywords: ["شراب", "جوارب", "شرابات"] },
        { name: "Polarized Sunglasses", price: 550, stockCount: 0,
          description: "UV400 polarized sunglasses with a lightweight frame.",
          keywords: ["نظاره شمس", "نضاره شمس", "sun glasses", "glasses", "shades"] },
        { name: "Men's Winter Jacket", price: 2200, stockCount: 20,
          description: "Padded winter jacket with a zip front and two pockets.",
          keywords: ["جاكيت شتوي", "جاكت", "jaket", "coat"] }
    ],

    // These get category: null
    Uncategorized: [
        { name: "Stainless Steel Water Bottle 750ml", price: 400, stockCount: 70,
          description: "Insulated stainless steel bottle that keeps drinks cold for 12 hours.",
          keywords: ["زجاجه", "ازازه", "قزازه", "مياه", "thermos", "flask"] },
        { name: "A4 Notebooks (3-Pack)", price: 200, stockCount: 100,
          description: "Three A4 ruled notebooks, 80 pages each.",
          keywords: ["كراسه", "كراسات", "نوته", "دفتر", "note book", "stationery"] },
        { name: "Car Phone Holder", price: 280, stockCount: 60,
          description: "Dashboard and air vent phone holder with a 360 degree rotation.",
          keywords: ["حامل موبايل", "حامل تليفون", "سياره", "mount", "عربيه"] },
        { name: "LED Desk Lamp", price: 450, stockCount: 25,
          description: "Dimmable LED desk lamp with three light modes and a USB port.",
          keywords: ["لمبه", "اباجوره"] },
        { name: "USB Rechargeable Mini Fan", price: 250, stockCount: 0,
          description: "Handheld rechargeable mini fan with three speeds and a USB charging cable.",
          keywords: ["مروحه صغيره"] }
    ]
};

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany({});
    await Category.deleteMany({});

    const categories = await Category.insertMany(categoryNames.map((name) => ({ name })));
    const idByName = Object.fromEntries(categories.map((c) => [c.name, c._id]));

    const docs = Object.entries(products).flatMap(([categoryName, list]) =>
        list.map((p) => ({ ...p, category: idByName[categoryName] ?? null }))
    );

    await Product.insertMany(docs);

    console.log(`Seeded ${categories.length} categories and ${docs.length} products.`);
    await mongoose.disconnect();
}

seed().catch(async (err) => {
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
});