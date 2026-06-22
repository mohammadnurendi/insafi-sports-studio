export type Product = {
  id: string;
  name: string;
  category: "Football" | "E-Sport" | "Basket" | "Futsal";
  tagline: string;
  description: string;
  image: string;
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
    image:
      "https://www.pesmaster.com/efootball-2022/graphics/kits/uni349454336.png",
    recommendedFabric: "Premium — Embosh Brazil",
    features: [
      "Sublim full body",
      "Pola raglan untuk pergerakan bebas",
      "Kerah kain rapi",
      "Nomor & nama punggung custom",
    ],
    colors: ["#1e3a8a", "#0ea5e9", "#ffffff"],
    startingPrice: 92000,
  },
  {
    id: "digital-squad",
    name: "Digital Squad",
    category: "E-Sport",
    tagline: "Look modern untuk roster esport.",
    description:
      "Desain dengan komposisi grafis tajam dan finishing premium. Dirancang untuk tim esport, streaming, dan event komunitas gaming.",
    image:
      "https://down-id.img.susercontent.com/file/id-11134207-7qul4-lj8vp3zetz3206",
    recommendedFabric: "Top Tier — Dropneedle",
    features: [
      "Bahan ringan & breathable",
      "Logo 3D untuk sponsor utama",
      "Tangan panjang opsional",
      "Print resolusi tinggi",
    ],
    colors: ["#0f172a", "#a8dc00", "#94a3b8"],
    startingPrice: 95000,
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
    colors: ["#dc2626", "#000000", "#ffffff"],
    startingPrice: 87000,
  },
  {
    id: "red-tempo",
    name: "Red Tempo",
    category: "Futsal",
    tagline: "Aksen geometri untuk tempo cepat.",
    description:
      "Desain kompetitif untuk tim futsal yang bermain dengan ritme tinggi. Pola geometri menambah karakter saat di lapangan indoor.",
    image:
      "https://down-id.img.susercontent.com/file/sg-11134201-7rdxs-m0omuzuwgtj896",
    recommendedFabric: "Microcool / Ultracool",
    features: [
      "Dry-fit cepat kering",
      "Cocok aktivitas intensitas tinggi",
      "Sablon presisi",
      "Pola raglan opsional",
    ],
    colors: ["#b91c1c", "#1f2937", "#f59e0b"],
    startingPrice: 102000,
  },
];

export const tiers = ["12-49", "50-99", "100-499", "500-999", "1000+"] as const;
export type Tier = (typeof tiers)[number];

export const jerseyPrices: Record<string, Record<Tier, number>> = {
  Reguler: { "12-49": 87000, "50-99": 79000, "100-499": 72000, "500-999": 66000, "1000+": 59000 },
  Premium: { "12-49": 92000, "50-99": 84000, "100-499": 77000, "500-999": 71000, "1000+": 63000 },
  "Top Tier": { "12-49": 95000, "50-99": 87000, "100-499": 81000, "500-999": 74000, "1000+": 67000 },
  "Microcool / Ultracool": { "12-49": 102000, "50-99": 94000, "100-499": 87000, "500-999": 81000, "1000+": 74000 },
};

export const celanaPrices: Record<string, Record<Tier, number>> = {
  Reguler: { "12-49": 34000, "50-99": 33000, "100-499": 31000, "500-999": 30000, "1000+": 29000 },
  Premium: { "12-49": 37000, "50-99": 36000, "100-499": 33000, "500-999": 32000, "1000+": 31000 },
  "Top Tier": { "12-49": 39000, "50-99": 38000, "100-499": 35000, "500-999": 34000, "1000+": 33000 },
  "Microcool / Ultracool": { "12-49": 43000, "50-99": 42000, "100-499": 40000, "500-999": 39000, "1000+": 38000 },
  "Lotto Training Panjang": { "12-49": 72000, "50-99": 67000, "100-499": 60000, "500-999": 56000, "1000+": 51000 },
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
  { n: "01", title: "Konsultasi", desc: "Cerita kebutuhan, jumlah pcs, referensi, dan target pemakaian." },
  { n: "02", title: "Pilih Bahan", desc: "Kami bantu rekomendasi kain dan add-on sesuai budget." },
  { n: "03", title: "Desain", desc: "Tim menyiapkan layout jersey sampai siap masuk produksi." },
  { n: "04", title: "Produksi", desc: "Proses jahit dan finishing sesuai antrian." },
  { n: "05", title: "Kirim", desc: "Setelah pelunasan, pesanan dikirim atau diambil." },
];

export const formatIDR = (n: number) =>
  new Intl.NumberFormat("id-ID").format(n);
