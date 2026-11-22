import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";

type Detail = { id: string; image: string; title: string; text: string };

export function LandingDetailStudio({ details }: { details: Detail[] }) {
  const [selected, setSelected] = useState(0);
  const previewId = useId();
  const detail = details[selected];
  return (
    <section className="landing-detail-studio" id="detail">
      <div className="container landing-detail-layout">
        <div className="landing-detail-copy" data-motion="reveal">
          <span className="eyebrow">INSAFI, DARI DEKAT</span>
          <h2>
            BUKAN CUMA
            <br />
            DESAIN.
            <br />
            <em>DETAIL</em>
            <br />
            JUGA BICARA.
          </h2>
          <p>
            Karakter timmu terasa sampai ke detail terkecil. Pilih bagian yang ingin kamu lihat.
          </p>
          <a className="pill" href="/portofolio">
            Jelajahi semua detail <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a className="landing-technique-link" href="/portofolio#aplikasi-logo">
            Bordir, DTF, sublim, patch, atau logo 3D <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="landing-detail-viewer" data-motion="reveal">
          <div className="landing-detail-image">
            <a
              href={`/portofolio?foto=${detail.id}`}
              aria-label={`Perbesar detail ${detail.title.toLowerCase()}`}
              id={previewId}
            >
              <img
                key={detail.id}
                src={detail.image}
                alt={detail.title}
                width="1080"
                height="1350"
                loading="lazy"
              />
              <span className="landing-detail-zoom" aria-hidden="true">
                <ArrowUpRight size={24} />
              </span>
            </a>
          </div>
          <div className="landing-detail-caption" aria-live="polite" aria-atomic="true">
            <span aria-hidden="true">
              0{selected + 1} / 0{details.length}
            </span>
            <div>
              <h3>{detail.title}</h3>
              <p>{detail.text}</p>
            </div>
          </div>
          <div className="landing-detail-choices" role="group" aria-label="Pilih detail jersey">
            {details.map((item, index) => (
              <button
                type="button"
                key={item.id}
                aria-pressed={selected === index}
                aria-controls={previewId}
                onClick={() => setSelected(index)}
              >
                <img src={item.image} alt="" width="48" height="48" loading="lazy" />
                {item.title}
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
