import { productPhotos } from "@/lib/product-photos";

const consult = `https://wa.me/6289654269940?text=${encodeURIComponent("Halo Insafi Sports, saya ingin ngobrol soal jersey untuk tim saya. Bisa dibantu dari pilihan desain dan bahannya?")}`;

export function AboutStory() {
  return (
    <div className="about-story">
      <div className="about-summary">
        <dl className="container">
          {[
            ["Dari Bandung", "Untuk tim & komunitas"],
            ["Mulai 12 pcs", "Minimum pemesanan"],
            ["4 kelas bahan", "Reguler hingga Microcool"],
            ["Bisa satu set", "Baju & celana serasi"],
          ].map(([value, label]) => (
            <div key={value}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="about-intro">
        <div className="container about-intro-grid">
          <div className="about-intro-copy">
            <span className="eyebrow">CERITA INSAFI</span>
            <h2>
              DARI BANDUNG.
              <br />
              UNTUK TIMMU.
            </h2>
            <p className="about-lead">
              Setiap tim punya warna, cerita, dan caranya sendiri untuk tampil bersama.
            </p>
            <p>
              Insafi Sports adalah layanan jersey custom dari Bandung untuk tim olahraga, sekolah,
              dan komunitas. Warna tim, logo, serta kebutuhan pemakaian menjadi titik awal untuk
              menyusun jersey yang terasa milik kalian.
            </p>
            <p>
              Dari jersey atasan sampai set baju dan celana, pilihan desain, bahan, ukuran, dan
              detail dibicarakan bersama admin sebelum pemesanan dilanjutkan.
            </p>
            <div className="about-story-actions">
              <a className="pill" href="/katalog#pilihan-desain">
                Cari desain untuk timmu <span aria-hidden="true">↗</span>
              </a>
              <a
                className="about-story-link"
                href={consult}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ngobrol dengan admin ↗
              </a>
            </div>
          </div>
          <div className="about-product-story">
            <a
              className="about-product-main"
              href="/katalog?desain=ins-13"
              aria-label="Lihat set Forest Pinstripe"
            >
              <img
                src="/media/collection-2026/forest-pinstripe.webp"
                alt="Desain jersey Forest Pinstripe dengan garis emas dan aksen ivory"
                width="1254"
                height="1254"
                loading="lazy"
              />
            </a>
            <a
              className="about-product-detail"
              href="/portofolio?foto=cream-detail"
              aria-label="Lihat detail jersey Vintage Cream"
            >
              <img
                src={productPhotos.creamDetail}
                alt="Detail kerah dan identitas jersey Vintage Cream"
                width="800"
                height="1000"
                loading="lazy"
              />
              <span>
                Dari warna hingga detailnya <span aria-hidden="true">↗</span>
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="about-craft">
        <div className="container">
          <div className="about-craft-grid">
            <div>
              <span className="eyebrow">YANG KITA SUSUN BERSAMA</span>
              <h2>
                SATU TIM.
                <br />
                BANYAK DETAIL
                <br />
                YANG BERARTI.
              </h2>
              <p>
                Mulai dari tampilan keseluruhan, lalu perhatikan bagian-bagian kecil yang akan
                dipakai timmu.
              </p>
            </div>
            <div className="about-craft-links">
              {[
                [
                  "01",
                  "Arah desain",
                  "Pilih motif, warna, nama, dan nomor. Jadikan referensi sebagai awal desain timmu.",
                  "/katalog#pilihan-desain",
                ],
                [
                  "02",
                  "Rasa saat dipakai",
                  "Kenali pilihan bahan dan cocokkan ukuran dengan jersey yang nyaman kamu pakai.",
                  "/material",
                ],
                [
                  "03",
                  "Sentuhan identitas",
                  "Bordir, DTF, sublim, patch, atau logo 3D. Lihat contoh detail sebelum menentukan pilihan.",
                  "/portofolio#aplikasi-logo",
                ],
              ].map(([number, title, text, href]) => (
                <a href={href} key={number}>
                  <span>{number}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </div>
          <div className="about-detail-pair">
            <a href="/portofolio?foto=detail-embroidered-gold">
              <img
                src="/media/jersey-details/embroidered-gold.preview.webp"
                alt="Detail benang bordir emas di atas kain hijau tua"
                width="800"
                height="1000"
                loading="lazy"
              />
              <span>
                Identitas, sampai ke benangnya <b aria-hidden="true">↗</b>
              </span>
            </a>
            <a href="/portofolio?foto=detail-flatlock-panel">
              <img
                src="/media/jersey-details/flatlock-panel.preview.webp"
                alt="Detail sambungan jahitan dan panel ventilasi jersey"
                width="800"
                height="1000"
                loading="lazy"
              />
              <span>
                Perhatikan jahitan & finishing <b aria-hidden="true">↗</b>
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="about-working">
        <div className="container">
          <div className="about-working-head">
            <div>
              <span className="eyebrow">DARI IDE KE PEMESANAN</span>
              <h2>
                LANGKAHNYA
                <br />
                KITA BAHAS JELAS.
              </h2>
            </div>
            <p>
              Mulai dengan kebutuhan tim. Admin membantu merangkum pilihan sebelum kamu melanjutkan
              pesanan.
            </p>
          </div>
          <ol className="about-working-steps">
            {[
              ["Ceritakan timmu", "Sampaikan jenis jersey, jumlah, dan referensi yang kamu suka."],
              [
                "Cocokkan pilihan",
                "Bahas desain, bahan, ukuran, serta aplikasi logo bersama admin.",
              ],
              [
                "Sepakati detail",
                "Periksa spesifikasi dan penawaran sebelum melanjutkan pemesanan.",
              ],
              ["Ikuti tahapannya", "Lihat alur pemesanan untuk memahami langkah berikutnya."],
            ].map(([title, text], i) => (
              <li key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="about-story-actions">
            <a className="pill" href="/how-to-order">
              Lihat alur pemesanan ↗
            </a>
            <a className="about-story-link" href="/harga">
              Susun kebutuhan & penawaran ↗
            </a>
          </div>
          <div className="about-questions">
            <details>
              <summary>Belum punya desain sendiri?</summary>
              <p>
                Mulai dari pilihan desain atau motif di katalog. Simpan yang kamu suka, lalu bahas
                penyesuaian warna dan identitas tim dengan admin.{" "}
                <a href="/katalog#pilihan-desain">Jelajahi katalog ↗</a>
              </p>
            </details>
            <details>
              <summary>Ingin baju dan celana yang serasi?</summary>
              <p>
                Seri INS-01–INS-16 menampilkan contoh set lengkap dari depan dan belakang.{" "}
                <a href="/katalog?jenis=set#pilihan-desain">Lihat pilihan set ↗</a>
              </p>
            </details>
            <details>
              <summary>Masih bingung soal ukuran?</summary>
              <p>
                Ukur lebar dan panjang jersey yang nyaman dipakai, lalu cocokkan dengan tabel dewasa
                atau anak. <a href="/size-chart">Buka panduan ukuran ↗</a>
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
