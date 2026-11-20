import basketVintageCream1 from "@/assets/instagram/basket-vintage-cream-1.jpg";
import basketVintageCream2 from "@/assets/instagram/basket-vintage-cream-2.jpg";
import footballBlueProspect1 from "@/assets/instagram/football-blue-prospect-1.jpg";
import footballBlueProspect2 from "@/assets/instagram/football-blue-prospect-2.jpg";
import footballInstagramSlide1 from "@/assets/instagram/football-instagram-slide-1.jpg";
import footballInstagramSlide2 from "@/assets/instagram/football-instagram-slide-2.jpg";
import futsalMaroonMotion1 from "@/assets/instagram/futsal-maroon-motion-1.jpg";
import futsalMaroonMotion2 from "@/assets/instagram/futsal-maroon-motion-2.jpg";
import futsalScarletDetail1 from "@/assets/instagram/futsal-scarlet-detail-1.jpg";
import futsalScarletDetail2 from "@/assets/instagram/futsal-scarlet-detail-2.jpg";

export type Product = {
  id: string;
  name: string;
  category: "Football" | "E-Sport" | "Basket" | "Futsal";
  tagline: string;
  description: string;
  image: string;
  gallery?: string[];
  recommendedFabric: string;
  features: string[];
  colors: string[];
  startingPrice: number;
};

export const products: Product[] = [
  {
    id: "matchday-blue",
    name: "Matchday Blue",
    category: "Football",
    tagline: "Identitas tegas untuk tim lapangan.",
    description:
      "Jersey sepak bola dengan pattern agresif dan komposisi warna kontras. Cocok untuk tim yang ingin tampil dominan saat matchday.",
    image: "https://www.pesmaster.com/efootball-2022/graphics/kits/uni349454336.png",
    recommendedFabric: "Premium — Embosh Brazil",
    features: [
      "Sublim full body",
      "Pola raglan untuk pergerakan bebas",
      "Kerah kain rapi",
      "Nomor & nama punggung custom",
    ],
    colors: ["#061a78", "#c4aa45", "#f1d96b"],
    startingPrice: 92000,
  },
  {
    id: "arcade-raisey",
    name: "Arcade Raisey",
    category: "Football",
    tagline: "Jersey bola gelap dengan aksen tribal.",
    description:
      "Referensi jersey bola dari postingan Instagram Insafi Sports. Komposisi hitam textured, aksen hijau, dan detail gold cocok untuk tim yang ingin look berani.",
    image: footballInstagramSlide2,
    gallery: [footballInstagramSlide2, footballInstagramSlide1],
    recommendedFabric: "Premium — Embosh Brazil",
    features: [
      "Sublim full body",
      "Kerah polo sporty",
      "Pattern tekstur gelap",
      "Logo & nama tim custom",
    ],
    colors: ["#1f1f1d", "#0f766e", "#d8c46d"],
    startingPrice: 92000,
  },
  {
    id: "digital-squad",
    name: "Digital Squad",
    category: "E-Sport",
    tagline: "Look modern untuk roster esport.",
    description:
      "Desain dengan komposisi grafis tajam dan finishing premium. Dirancang untuk tim esport, streaming, dan event komunitas gaming.",
    image: "https://down-id.img.susercontent.com/file/id-11134207-7qul4-lj8vp3zetz3206",
    recommendedFabric: "Top Tier — Dropneedle",
    features: [
      "Bahan ringan & breathable",
      "Logo 3D untuk sponsor utama",
      "Tangan panjang opsional",
      "Print resolusi tinggi",
    ],
    colors: ["#0b7fd0", "#7dd3fc", "#ffffff"],
    startingPrice: 95000,
  },
  {
    id: "vintage-cream",
    name: "Vintage Cream",
    category: "Basket",
    tagline: "Look vintage dengan garis klasik.",
    description:
      "Desain cream dengan garis vertikal, aksen gold, dan collar hijau tua. Tampilan clean untuk tim yang ingin identitas elegan.",
    image: basketVintageCream1,
    gallery: [basketVintageCream1, basketVintageCream2],
    recommendedFabric: "Premium — Embosh Brazil",
    features: [
      "Sublim full body",
      "Kerah polo custom",
      "Aksen stripe klasik",
      "Badge & sponsor custom",
    ],
    colors: ["#efe4cf", "#123c35", "#c89b2c"],
    startingPrice: 92000,
  },
  {
    id: "court-classic",
    name: "Court Classic",
    category: "Basket",
    tagline: "Bold, bersih, cocok untuk sekolah.",
    description:
      "Jersey basket dengan siluet klasik dan tipografi tegas. Pas untuk turnamen sekolah, kampus, maupun komunitas weekend.",
    image:
      "https://static.nike.com/a/images/t_web_pw_592_v2/f_auto/e2ea0f55-3cbb-44ce-af3a-412a6f54246a/LAL+MNK+DF+SWGMN+JSY+ICN+22.png",
    recommendedFabric: "Reguler — Milano",
    features: [
      "Potongan tanktop klasik",
      "Nomor dada & punggung besar",
      "Bahan adem untuk indoor",
      "Pasangan celana tersedia",
    ],
    colors: ["#f6c400", "#552583", "#ffffff"],
    startingPrice: 87000,
  },
  {
    id: "maroon-motion",
    name: "Maroon Motion",
    category: "Futsal",
    tagline: "Putih clean dengan aksen maroon.",
    description:
      "Jersey futsal bernuansa putih dan maroon dengan komposisi garis diagonal. Cocok untuk tim yang ingin tampilan ringan tapi tetap berkarakter.",
    image: futsalMaroonMotion1,
    gallery: [futsalMaroonMotion1, futsalMaroonMotion2],
    recommendedFabric: "Microcool / Ultracool",
    features: [
      "Dry-fit cepat kering",
      "Aksen diagonal dinamis",
      "Kerah V-neck rapi",
      "Logo tim dan sponsor custom",
    ],
    colors: ["#f5efe7", "#8e1f26", "#4f6f8f"],
    startingPrice: 102000,
  },
  {
    id: "scarlet-detail",
    name: "Scarlet Detail",
    category: "Futsal",
    tagline: "Detail close-up hitam merah.",
    description:
      "Referensi detail jersey futsal dengan aksen merah tegas, kerah hitam, dan finishing label rapi untuk identitas tim.",
    image: futsalScarletDetail1,
    gallery: [futsalScarletDetail1, futsalScarletDetail2],
    recommendedFabric: "Microcool / Ultracool",
    features: [
      "Detail kerah sporty",
      "Finishing label ukuran",
      "Pattern halus pada body",
      "Warna sponsor custom",
    ],
    colors: ["#141414", "#e11d48", "#f3f4f6"],
    startingPrice: 102000,
  },
  {
    id: "red-tempo",
    name: "Red Tempo",
    category: "Futsal",
    tagline: "Aksen geometri untuk tempo cepat.",
    description:
      "Desain kompetitif untuk tim futsal yang bermain dengan ritme tinggi. Pola geometri menambah karakter saat di lapangan indoor.",
    image: "https://down-id.img.susercontent.com/file/sg-11134201-7rdxs-m0omuzuwgtj896",
    recommendedFabric: "Microcool / Ultracool",
    features: [
      "Dry-fit cepat kering",
      "Cocok aktivitas intensitas tinggi",
      "Sablon presisi",
      "Pola raglan opsional",
    ],
    colors: ["#e11d2e", "#ffffff", "#c4c7cc"],
    startingPrice: 102000,
  },
  {
    id: "blue-prospect",
    name: "Blue Prospect",
    category: "Football",
    tagline: "Biru tegas untuk identitas tim.",
    description:
      "Desain football biru dengan aksen merah tipis dan putih. Cocok untuk tim yang ingin look simple, terang, dan mudah dikenali.",
    image: footballBlueProspect1,
    gallery: [footballBlueProspect1, footballBlueProspect2],
    recommendedFabric: "Premium — Embosh Brazil",
    features: [
      "Sublim full body",
      "Kerah V-neck sporty",
      "Aksen panel merah",
      "Nama tim dan logo custom",
    ],
    colors: ["#075da8", "#ffffff", "#b91c1c"],
    startingPrice: 92000,
  },
];

export const tiers = ["12-49", "50-99", "100-499", "500-999", "1000+"] as const;
export type Tier = (typeof tiers)[number];

export const jerseyPrices: Record<string, Record<Tier, number>> = {
  Reguler: { "12-49": 87000, "50-99": 79000, "100-499": 72000, "500-999": 66000, "1000+": 59000 },
  Premium: { "12-49": 92000, "50-99": 84000, "100-499": 77000, "500-999": 71000, "1000+": 63000 },
  "Top Tier": {
    "12-49": 95000,
    "50-99": 87000,
    "100-499": 81000,
    "500-999": 74000,
    "1000+": 67000,
  },
  "Microcool / Ultracool": {
    "12-49": 102000,
    "50-99": 94000,
    "100-499": 87000,
    "500-999": 81000,
    "1000+": 74000,
  },
};

export const celanaPrices: Record<string, Record<Tier, number>> = {
  Reguler: { "12-49": 34000, "50-99": 33000, "100-499": 31000, "500-999": 30000, "1000+": 29000 },
  Premium: { "12-49": 37000, "50-99": 36000, "100-499": 33000, "500-999": 32000, "1000+": 31000 },
  "Top Tier": {
    "12-49": 39000,
    "50-99": 38000,
    "100-499": 35000,
    "500-999": 34000,
    "1000+": 33000,
  },
  "Microcool / Ultracool": {
    "12-49": 43000,
    "50-99": 42000,
    "100-499": 40000,
    "500-999": 39000,
    "1000+": 38000,
  },
  "Lotto Training Panjang": {
    "12-49": 72000,
    "50-99": 67000,
    "100-499": 60000,
    "500-999": 56000,
    "1000+": 51000,
  },
};

export const addOns: { name: string; note?: string; price: number }[] = [
  { name: "Pola Raglan", note: "Jersey, semua jenis kain", price: 3000 },
  { name: "Tangan Panjang", note: "Jersey, semua jenis kain", price: 10000 },
  { name: "Pakai Kerah Kain", note: "Jersey", price: 10000 },
  { name: "Pakai Kerah Custom", note: "Jersey", price: 18000 },
  { name: "Logo Tatami", note: "Di luar sublim full body", price: 15000 },
  { name: "Logo 3D", note: "Di luar sublim full body", price: 18000 },
  { name: "Celana Printing", note: "Celana", price: 15000 },
];

export const sizeAdds: { size: string; price: number }[] = [
  { size: "XXL", price: 5000 },
  { size: "3XL", price: 10000 },
  { size: "4XL", price: 15000 },
  { size: "5XL", price: 20000 },
];

export const materials = [
  {
    name: "Reguler",
    desc: "Pilihan ekonomis dengan kualitas standar produksi tim.",
    items: ["Milano", "Brazil", "Serena", "Waffle", "Benzema", "Pique"],
  },
  {
    name: "Premium",
    desc: "Tekstur emboss yang memberi karakter ekstra.",
    items: ["Embosh Brazil", "Embosh Straw", "Embosh Mix", "Airwalk"],
  },
  {
    name: "Top Tier",
    desc: "Bahan dengan finishing terbaik untuk look profesional.",
    items: ["Dropneedle", "Puma", "Smash", "Rabbit", "Jacquard"],
  },
  {
    name: "Microcool / Ultracool",
    desc: "Dry-fit cepat kering & sejuk untuk intensitas tinggi.",
    items: ["Microcool", "Ultracool"],
  },
];

export const steps = [
  {
    n: "01",
    title: "Konsultasi",
    desc: "Cerita kebutuhan, jumlah pcs, referensi, dan target pemakaian.",
  },
  { n: "02", title: "Pilih Bahan", desc: "Kami bantu rekomendasi kain dan add-on sesuai budget." },
  { n: "03", title: "Desain", desc: "Tim menyiapkan layout jersey sampai siap masuk produksi." },
  { n: "04", title: "Produksi", desc: "Proses jahit dan finishing sesuai antrian." },
  { n: "05", title: "Kirim", desc: "Setelah pelunasan, pesanan dikirim atau diambil." },
];

export const formatIDR = (n: number) => new Intl.NumberFormat("id-ID").format(n);
