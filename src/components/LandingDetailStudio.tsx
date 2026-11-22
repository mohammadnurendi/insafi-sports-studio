import { useRef, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

type Detail = { id: string; image: string; title: string; text: string };

export function LandingDetailStudio({ details }: { details: Detail[] }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const element = track.current;
    if (!element) return;
    element.scrollBy({
      left: direction * element.clientWidth * 0.7,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    }
  };
  return (
    <section className="landing-detail-studio detail-edit" id="detail">
      <div className="container">
        <div className="detail-edit-heading" data-motion="reveal">
          <div>
            <span className="eyebrow">INSAFI SPORTS</span>
            <h2>
              DARI
              <br />
              <em>DEKAT.</em>
            </h2>
          </div>
          <div>
            <p>
              Benang, rib, logo, dan jahitan.
              <br />
              Lihat jersey sampai ke detailnya.
            </p>
            <a className="edit-link" href="/portofolio">
              Semua detail jersey <ArrowUpRight size={19} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div
          className="detail-edit-track"
          ref={track}
          role="region"
          aria-label="Galeri detail jersey"
          tabIndex={0}
          onKeyDown={onKeyDown}
        >
          {details.map((detail) => (
            <a
              className="detail-edit-photo"
              key={detail.id}
              href={`/portofolio?foto=${detail.id}`}
              aria-label={`Perbesar ${detail.title.toLowerCase()}`}
            >
              <img
                src={detail.image}
                alt={detail.title}
                width="1080"
                height="1350"
                loading="lazy"
              />
              <span aria-hidden="true">
                <ArrowUpRight size={23} />
              </span>
            </a>
          ))}
        </div>
        <div className="detail-edit-bottom">
          <a href="/portofolio#aplikasi-logo">
            Temukan finishing untuk identitas timmu <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <div className="edit-arrows">
            <button type="button" onClick={() => move(-1)} aria-label="Detail sebelumnya">
              <ArrowLeft size={22} />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Detail berikutnya">
              <ArrowRight size={22} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
