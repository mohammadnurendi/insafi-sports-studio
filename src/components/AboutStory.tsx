import { productPhotos } from "@/lib/product-photos";

const facts = ["12 pcs", "4 kelas", "Full print", "Bandung"];

export function AboutStory() {
  return (
    <>
      <section className="about-dark theme-about-dark">
        <div className="container">
          <header className="theme-about-heading">
            <h2>
              KENALI INSAFI,
              <br />
              MULAI DARI DETAILNYA.
            </h2>
          </header>
          <div className="facts dark-facts">
            {facts.map((n, i) => (
              <div key={n}>
                <span className="fact-label">
                  {["MINIMUM ORDER", "PILIHAN BAHAN", "CUSTOM JERSEY", "BERBASIS DI"][i]}
                </span>
                <strong className="fact-value">{n}</strong>
                <span className="fact-note">
                  {
                    [
                      "Untuk kebutuhan jersey tim.",
                      "Reguler sampai Microcool.",
                      "Desain sesuai identitas tim.",
                      "Melayani tim dan komunitas.",
                    ][i]
                  }
                </span>
              </div>
            ))}
          </div>
          <div className="story-grid">
            <div className="story-photos">
              <img
                className="story-primary"
                src={productPhotos.scarletLabel}
                alt="Detail label dan identitas pada jersey Insafi"
                width="1086"
                height="1448"
                loading="lazy"
              />
              <img
                className="story-secondary"
                src={productPhotos.creamDetail}
                alt="Detail kerah jersey cream"
                width="1086"
                height="1448"
                loading="lazy"
              />
            </div>
            <div>
              <span className="eyebrow">WHY INSAFI</span>
              <h2>
                IDENTITAS TIM,
                <br />
                DIPERHATIKAN
                <br />
                SAMPAI DETAIL.
              </h2>
              <p>
                Insafi Sports membantu tim menemukan jersey yang mewakili karakter mereka. Dari
                pilihan bahan, warna, sampai detail desain, semuanya dibicarakan sejak awal.
              </p>
              <div className="values-grid">
                {["DESAIN PERSONAL", "PILIHAN BAHAN", "DETAIL YANG RAPI", "KOMUNIKASI JELAS"].map(
                  (x, i) => (
                    <div key={x}>
                      <b>{x}</b>
                      <p>
                        {
                          [
                            "Berangkat dari identitas dan kebutuhan tim.",
                            "Sesuaikan tekstur dan kelas bahan.",
                            "Perhatikan kerah, jahitan, dan finishing.",
                            "Spesifikasi dan tahapan dibahas bersama.",
                          ][i]
                        }
                      </p>
                    </div>
                  ),
                )}
              </div>
              <blockquote>Bukan sekadar seragam. Ini cara tim kamu tampil sebagai satu.</blockquote>
            </div>
          </div>
        </div>
      </section>
      <section className="light-section theme-about-light">
        <div className="container">
          <header className="theme-services-heading">
            <span className="eyebrow">WHAT WE DO</span>
            <h2>
              SATU PARTNER,
              <br />
              BANYAK KEBUTUHAN.
            </h2>
          </header>
          <div className="service-grid">
            {[
              [
                "Jersey Olahraga",
                "Jersey untuk berbagai cabang olahraga, dengan pilihan bahan yang sesuai.",
              ],
              [
                "Tim & Komunitas",
                "Untuk tim, komunitas, atau pendukung dengan desain yang solid dan khas.",
              ],
              ["Instansi & Event", "Jersey untuk kegiatan instansi, acara, atau komunitas."],
            ].map(([x, y]) => (
              <div key={x}>
                <h3>{x}</h3>
                <p>{y}</p>
              </div>
            ))}
          </div>
          <div className="vision-grid">
            <div>
              <span className="eyebrow">OUR VISION</span>
              <h2>
                Membantu setiap tim tampil percaya diri melalui jersey yang nyaman, berkarakter, dan
                mewakili identitas mereka.
              </h2>
            </div>
            <img
              src={productPhotos.blackFront}
              alt="Jersey Arcade Raisey dari koleksi produk Insafi"
            />
          </div>
          <span className="eyebrow">OUR VALUES</span>
          <div className="service-grid values-four">
            {[
              ["KUALITAS DI SETIAP DETAIL", "Dari bahan sampai finishing."],
              ["TERUS BELAJAR", "Terbuka pada ide dan kebutuhan baru."],
              ["PELANGGAN DIDENGAR", "Konsultasi yang jelas sejak awal."],
              ["TIM MAKIN PERCAYA DIRI", "Jersey yang terasa seperti milikmu."],
            ].map(([x, y]) => (
              <div key={x}>
                <h3>{x}</h3>
                <p>{y}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
