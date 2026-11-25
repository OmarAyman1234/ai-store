process.loadEnvFile()
import mongoose from "mongoose";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";

// Prices are approximate, in EGP.
// Stock: a few items are at 0, 2 or 3 on purpose, to test out-of-stock and "only N left" cases.

const categoryNames = ["Electronics", "Fashion", "Home"];

const products = {
    Electronics: [
        { name: "Smartwatch with Heart Rate Monitor", price: 1800, stockCount: 40,
          description: "Touch screen smartwatch with heart rate, step counter and notifications.",
          keywords: ["ساعة", "ساعه", "ساعة ذكية", "sa3a", "clock", "smart", "hand", "watch", "wearable"] },
        { name: "Android Smartphone 8GB/256GB", price: 9500, stockCount: 25,
          description: "6.6 inch display smartphone with 8GB RAM, 256GB storage and a 50MP camera.",
          keywords: ["موبايل", "موبيل", "تليفون", "جوال", "هاتف", "mobile", "phone", "cellphone", "android", "smartphone"] },
        { name: "Wireless Bluetooth Earbuds", price: 650, stockCount: 80,
          description: "True wireless earbuds with a charging case and up to 20 hours of total playtime.",
          keywords: ["سماعة", "سماعه", "سماعات", "سماعة بلوتوث", "sama3a", "earphones", "airpods", "bluetooth", "wireless"] },
        { name: "Over-Ear Wireless Headphones", price: 1200, stockCount: 35,
          description: "Foldable over-ear Bluetooth headphones with a built-in microphone.",
          keywords: ["سماعة", "سماعه", "هيدفون", "headset", "headphone", "bluetooth", "wireless", "sama3a"] },
        { name: "Power Bank 20000mAh", price: 750, stockCount: 60,
          description: "20000mAh portable battery with two USB ports and fast charging.",
          keywords: ["باور بانك", "شاحن متنقل", "بطارية", "powerbank", "charger", "battery", "portable"] },
        { name: "65W USB-C Fast Charger", price: 600, stockCount: 70,
          description: "65W wall charger for phones, tablets and laptops.",
          keywords: ["شاحن", "شاحن سريع", "charger", "adapter", "fast", "usb", "type-c"] },
        { name: "USB-C Cable 1m", price: 120, stockCount: 150,
          description: "Braided 1 meter USB-C charging and data cable.",
          keywords: ["كابل", "كابلة", "سلك", "وصلة", "cable", "wire", "cord", "usb", "type-c", "شاحن"] },
        { name: "Portable Bluetooth Speaker", price: 1400, stockCount: 30,
          description: "Water-resistant Bluetooth speaker with 12 hours of battery life.",
          keywords: ["سبيكر", "مكبر صوت", "سماعة بلوتوث", "speaker", "spiker", "bluetooth", "wireless", "portable", "sound"] },
        { name: "Laptop 15.6\" Core i5 16GB/512GB", price: 28000, stockCount: 2,
          description: "15.6 inch Full HD laptop with Intel Core i5, 16GB RAM and a 512GB SSD.",
          keywords: ["لابتوب", "لاب توب", "كمبيوتر محمول", "laptop", "labtop", "computer", "pc"] },
        { name: "Wireless Mouse", price: 280, stockCount: 90,
          description: "2.4GHz wireless optical mouse with a USB receiver.",
          keywords: ["ماوس", "فأرة", "mouse", "maus", "wireless", "computer", "pc"] },
        { name: "Mechanical Gaming Keyboard", price: 1300, stockCount: 28,
          description: "Backlit mechanical keyboard with blue switches.",
          keywords: ["كيبورد", "لوحة مفاتيح", "keyboard", "kibord", "gaming", "mechanical", "computer", "pc"] },
        { name: "24-inch Full HD Monitor", price: 4800, stockCount: 15,
          description: "24 inch IPS monitor, 1920x1080, 75Hz, HDMI and VGA.",
          keywords: ["شاشة", "شاشه", "مونيتور", "monitor", "screen", "display", "computer", "pc"] },
        { name: "10-inch Android Tablet", price: 7500, stockCount: 18,
          description: "10 inch tablet with 4GB RAM, 128GB storage and Wi-Fi.",
          keywords: ["تابلت", "tablet", "ipad", "android", "screen"] },
        { name: "Full HD Webcam", price: 900, stockCount: 45,
          description: "1080p webcam with a built-in microphone for calls and meetings.",
          keywords: ["كاميرا ويب", "ويب كام", "webcam", "camera", "video", "meeting"] },
        { name: "1TB Portable SSD", price: 3800, stockCount: 22,
          description: "Pocket-sized external solid state drive with USB 3.2.",
          keywords: ["هارد", "هارد ديسك", "هارد خارجي", "ssd", "hard", "harddisk", "storage", "external", "disk", "تخزين"] },
        { name: "128GB USB Flash Drive", price: 350, stockCount: 100,
          description: "USB 3.0 flash drive with 128GB of storage.",
          keywords: ["فلاشة", "فلاش", "فلاش ميموري", "flash", "flashdrive", "usb", "memory", "storage", "تخزين"] },
        { name: "Dual-Band Wi-Fi Router", price: 1100, stockCount: 40,
          description: "Dual-band AC1200 router with four antennas.",
          keywords: ["راوتر", "روتر", "router", "wifi", "wi-fi", "واي فاي", "انترنت", "internet", "network"] },
        { name: "43-inch Smart TV", price: 14500, stockCount: 0,
          description: "43 inch Full HD smart TV with built-in apps and Wi-Fi.",
          keywords: ["تلفزيون", "تليفزيون", "تلفاز", "شاشة", "tv", "television", "screen", "smart"] },
        { name: "Wi-Fi Security Camera", price: 950, stockCount: 35,
          description: "Indoor 1080p Wi-Fi camera with night vision and motion alerts.",
          keywords: ["كاميرا مراقبة", "كاميرا", "مراقبة", "camera", "cctv", "security", "wifi", "surveillance"] },
        { name: "Wireless Game Controller", price: 1600, stockCount: 3,
          description: "Bluetooth game controller compatible with PC and mobile.",
          keywords: ["دراع", "دراع بلايستيشن", "يد تحكم", "جيم باد", "controller", "gamepad", "joystick", "gaming", "game"] }
    ],

    Fashion: [
        { name: "Men's Cotton Polo Shirt", price: 450, stockCount: 60,
          description: "Short-sleeve cotton polo shirt in a regular fit.",
          keywords: ["بولو", "تيشيرت", "قميص", "polo", "shirt", "tshirt", "t-shirt", "top", "men"] },
        { name: "Blue Pullover Hoodie", price: 750, stockCount: 45,
          description: "Soft fleece pullover hoodie with a front pocket.",
          keywords: ["هودي", "هودى", "سويت شيرت", "جاكيت", "hoodie", "hoodies", "hoody", "sweatshirt", "pullover", "blue"] },
        { name: "Men's Jeans", price: 850, stockCount: 50,
          description: "",
          keywords: ["جينز", "بنطلون", "بنطلون جينز", "jeans", "jean", "pants", "trousers", "denim"] },
        { name: "Men's Running Sneakers", price: 1400, stockCount: 40,
          description: "Lightweight breathable running shoes.",
          keywords: ["كوتشي", "كوتشى", "حذاء", "جزمة", "حذاء رياضي", "sneakers", "shoes", "trainers", "running", "sport"] },
        { name: "Men's Leather Belt", price: 300, stockCount: 70,
          description: "Genuine leather belt with a classic metal buckle.",
          keywords: ["حزام", "كمر", "belt", "leather", "جلد"] },
        { name: "Baseball Cap", price: 200, stockCount: 85,
          description: "Adjustable cotton baseball cap.",
          keywords: ["كاب", "قبعة", "طاقية", "cap", "hat", "baseball"] },
        { name: "Men's Formal Shirt", price: 600, stockCount: 35,
          description: "Long-sleeve formal shirt for the office, easy to iron.",
          keywords: ["قميص", "قميص رسمي", "كلاسيك", "shirt", "formal", "classic", "office"] },
        { name: "Wallet", price: 350, stockCount: 55,
          description: "Genuine leather bifold wallet with card slots.",
          keywords: ["محفظة", "محفظه", "wallet", "leather", "money", "جلد"] },
        { name: "Crew Socks (3-Pack)", price: 150, stockCount: 120,
          description: "Pack of three cotton crew socks.",
          keywords: ["شراب", "جوارب", "شرابات", "socks", "cotton"] },
        { name: "Polarized Sunglasses", price: 450, stockCount: 40,
          description: "UV400 polarized sunglasses with a lightweight frame.",
          keywords: ["نظارة", "نضارة", "نظارة شمس", "نضارة شمس", "sunglasses", "glasses", "shades", "polarized", "eyewear"] },
        { name: "Men's Winter Jacket", price: 1800, stockCount: 20,
          description: "Padded winter jacket with a zip front and two pockets.",
          keywords: ["جاكيت", "جاكت", "جاكيت شتوي", "شتوي", "jacket", "jaket", "coat", "winter", "puffer"] }
    ],

    Home: [
        { name: "Air Fryer 5L", price: 3200, stockCount: 30,
          description: "5 liter digital air fryer with temperature control and timer.",
          keywords: ["قلاية", "قلايه", "قلاية هوائية", "اير فراير", "fryer", "airfryer", "air fryer", "kitchen", "cooking", "مطبخ"] },
        { name: "Electric Kettle 1.7L", price: 650, stockCount: 50,
          description: "Stainless steel electric kettle with automatic shut-off.",
          keywords: ["غلاية", "غلايه", "كتل", "kettle", "boiler", "electric", "tea", "water", "شاي"] },
        { name: "Blender 600W", price: 1200, stockCount: 35,
          description: "600W blender with a 1.5 liter jar and two speeds.",
          keywords: ["خلاط", "blender", "mixer", "juice", "smoothie", "kitchen", "عصير"] },
        { name: "Bagless Vacuum Cleaner 2000W", price: 3500, stockCount: 18,
          description: "2000W bagless vacuum cleaner with a HEPA filter.",
          keywords: ["مكنسة", "مكنسه", "مكنسة كهربائية", "vacuum", "cleaner", "hoover", "cleaning", "تنظيف"] },
        { name: "7-Piece Non-Stick Cookware Set", price: 2800, stockCount: 25,
          description: "Seven-piece granite non-stick pots and pans set with lids.",
          keywords: ["حلل", "طقم حلل", "حلة", "طقم حلة", "cookware", "pots", "pans", "pan", "nonstick", "kitchen", "مطبخ"] },
        { name: "Cotton Bed Sheet Set", price: 900, stockCount: 40,
          description: "Cotton bed sheet set with a fitted sheet and two pillowcases.",
          keywords: ["ملاية", "ملايات", "مفرش", "سرير", "طقم سرير", "bedsheet", "sheets", "bedding", "bed", "cotton"] },
        { name: "Memory Foam Pillow", price: 450, stockCount: 55,
          description: "Ergonomic memory foam pillow with a washable cover.",
          keywords: ["مخدة", "مخده", "وسادة", "pillow", "foam", "sleep", "memory", "bed"] },
        { name: "LED Desk Lamp", price: 350, stockCount: 48,
          description: "Dimmable LED desk lamp with three light modes and a USB port.",
          keywords: ["لمبة", "أباجورة", "اباجورة", "lamp", "light", "led", "desk", "study"] },
        { name: "Steam Iron 2200W", price: 750, stockCount: 30,
          description: "2200W steam iron with a non-stick soleplate.",
          keywords: ["مكواة", "مكوة", "iron", "steam", "clothes", "ironing"] },
        { name: "16-inch Stand Fan", price: 1100, stockCount: 22,
          description: "16 inch oscillating stand fan with three speeds and an adjustable height.",
          keywords: ["مروحة", "مروحه", "فان", "fan", "stand", "cooling", "summer"] },
        { name: "24-Piece Porcelain Dinner Set", price: 1500, stockCount: 12,
          description: "Porcelain dinner set for six: plates, bowls and side plates.",
          keywords: ["طقم صيني", "طقم أطباق", "صحون", "اطباق", "dinnerware", "plates", "dishes", "porcelain", "dinner", "kitchen"] },
        { name: "Plastic Storage Boxes (3-Piece)", price: 300, stockCount: 75,
          description: "Set of three stackable storage boxes with lids.",
          keywords: ["صندوق", "علب", "علب تخزين", "box", "boxes", "storage", "organizer", "container", "تخزين"] },
        { name: "Cotton Bath Towel Set (4-Piece)", price: 700, stockCount: 38,
          description: "Four soft cotton bath towels.",
          keywords: ["فوطة", "فوط", "منشفة", "منشفه", "towel", "towels", "bath", "cotton", "حمام"] }
    ],

    // These get category: null
    Uncategorized: [
        { name: "Stainless Steel Water Bottle 750ml", price: 350, stockCount: 70,
          description: "Insulated stainless steel bottle that keeps drinks cold for 12 hours.",
          keywords: ["زجاجة", "قزازة", "مياه", "bottle", "water", "thermos", "flask", "stainless"] },
        { name: "A4 Notebooks (3-Pack)", price: 180, stockCount: 100,
          description: "Three A4 ruled notebooks, 80 pages each.",
          keywords: ["كراسة", "نوتة", "دفتر", "notebook", "notebooks", "notepad", "paper", "school", "stationery"] },
        { name: "Car Phone Holder", price: 250, stockCount: 60,
          description: "Dashboard and air vent phone holder with a 360 degree rotation.",
          keywords: ["حامل موبايل", "حامل", "حامل تليفون", "سيارة", "holder", "stand", "car", "mount", "phone"] }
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