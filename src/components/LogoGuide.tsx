import { useId, useRef, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ApiImage, imageByRole, useContactLinks, useSiteContent } from "./site-content-context";

const techniques = [
  {
    id: "bordir",
    name: "Bordir",
    texture: "Tekstur benang",
    photo: "embroidered-gold",
    text: "Jahitan benang membentuk logo di atas kain. Ukuran dan kepadatannya disesuaikan dengan jersey.",
  },
  {
    id: "dtf",
    name: "DTF",
    texture: "Lapisan di permukaan",
    photo: "dtf-ivory",
    text: "Desain dipindahkan dari film ke kain dengan panas dan tekanan. Dapat memuat logo dengan banyak warna.",
  },
  {
    id: "sublimasi",
    name: "Sublimasi",
    texture: "Warna pada serat",
    photo: "sublimation-contour",
    text: "Tinta mewarnai serat polyester. Motif, nama, dan nomor menjadi bagian dari desain jersey.",
  },
  {
    id: "patch",
    name: "Patch / emblem",
    texture: "Lencana terpisah",
    photo: "woven-patch",
    text: "Logo dibuat sebagai lencana, lalu dijahit atau diaplikasikan dengan panas sesuai jenis patch dan kain.",
  },
  {
    id: "3d",
    name: "Logo 3D",
    texture: "Permukaan timbul",
    photo: "raised-silicone",
    text: "Logo memberi dimensi pada permukaan kain. Bahan dan cara aplikasinya mengikuti bentuk logo serta jersey.",
  },
];

export function LogoGuide() {
  const { portfolio } = useSiteContent();
  const { wa } = useContactLinks();
  const rail = useRef<HTMLDivElement>(null);
  const id = useId();
  function move(direction: number) {
    const element = rail.current;
    const first = element?.querySelector<HTMLElement>("article");
    if (!element || !first) return;
    const second = first.nextElementSibling as HTMLElement | null;
    const step = second
      ? second.offsetLeft - first.offsetLeft
      : first.getBoundingClientRect().width;
    const max = element.scrollWidth - element.clientWidth;
    let target = Math.max(0, Math.min(element.scrollLeft + step * direction, max));
    if (direction > 0 && element.scrollLeft >= max - 2) target = 0;
    if (direction < 0 && element.scrollLeft <= 2) target = max;
    element.scrollTo({
      left: target,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  }
  return (
    <section className="ins-logo" id="aplikasi-logo" aria-labelledby="ins-logo-title">
      <div className="container">
        <header className="ins-logo-heading" data-motion="reveal">
          <div>
            <span className="ins-section-label">APLIKASI LOGO</span>
            <h2 id="ins-logo-title">
              Bordir sampai
              <br />
              logo 3D.
            </h2>
          </div>
          <div className="ins-logo-intro">
            <p>
              Bandingkan tekstur, tepi, dan hasil aplikasinya. Pilih yang cocok dengan desain jersey
              timmu.
            </p>
            <div className="ins-rail-controls">
              <button
                type="button"
                aria-label="Teknik logo sebelumnya"
                aria-controls={id}
                onClick={() => move(-1)}
              >
                <ArrowLeft size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Teknik logo berikutnya"
                aria-controls={id}
                onClick={() => move(1)}
              >
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>
        <div
          className="ins-logo-rail"
          ref={rail}
          id={id}
          role="region"
          aria-label="Referensi aplikasi logo"
          tabIndex={0}
          onKeyDown={keyboard}
        >
          {techniques.map((technique) => {
            // Photos are the portfolio detail photos from the CMS.
            const photo = imageByRole(portfolio.find((p) => p.slug === `detail-${technique.photo}`)?.images ?? [], "main");
            return (
            <article className="ins-logo-technique" key={technique.id}>
              <a
                className="ins-logo-photo"
                href={`/portofolio?foto=detail-${technique.photo}`}
                aria-label={`Perbesar contoh ${technique.name.toLowerCase()}`}
              >
                {photo && (
                  <ApiImage
                    image={photo}
                    alt={`Referensi ${technique.name.toLowerCase()} pada kain jersey`}
                    sizes="(max-width: 680px) 80vw, 25vw"
                    loading="lazy"
                  />
                )}
                <span className="ins-photo-open" aria-hidden="true">
                  <ArrowUpRight size={20} />
                </span>
              </a>
              <div className="ins-logo-technique-title">
                <h3>{technique.name}</h3>
                <span>{technique.texture}</span>
              </div>
              <p>{technique.text}</p>
              <a
                className="ins-text-link"
                href={wa(`Halo Insafi Sports, saya ingin konsultasi aplikasi logo ${technique.name} untuk jersey. Apakah cocok dengan bahan pilihan saya?`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tanya {technique.name} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </article>
            );
          })}
        </div>
        <p className="ins-logo-note">
          Pilihan aplikasi disesuaikan dengan logo, bahan, dan penawaran timmu.
        </p>
      </div>
    </section>
  );
}
