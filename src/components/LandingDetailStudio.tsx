import { ArrowUpRight } from "lucide-react";
import type { ApiImage as ApiImageData } from "@/lib/site-content";
import { ApiImage } from "./site-content-context";

type Detail = { id: string; image: ApiImageData; title: string; text: string };

export function LandingDetailStudio({ details }: { details: Detail[] }) {
  return (
    <section className="ins-detail" id="detail" aria-labelledby="ins-detail-title">
      <div className="container">
        <header className="ins-detail-heading" data-motion="reveal">
          <div>
            <span className="ins-section-label">DETAIL JERSEY</span>
            <h2 id="ins-detail-title">
              Sampai ke
              <br />
              jahitannya.
            </h2>
          </div>
          <div className="ins-detail-intro">
            <p>
              Logo, kerah, label, dan jalur jahitan. Lihat dari dekat sebelum menentukan detail
              jersey timmu.
            </p>
            <a className="ins-text-link" href="/portofolio">
              Jelajahi semua detail <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </header>
        <div className="ins-detail-spread">
          {details.map((detail, index) => (
            <figure
              className={`ins-detail-frame ins-detail-frame-${index}`}
              key={detail.id}
              data-motion="reveal"
            >
              <a
                href={`/portofolio?foto=${detail.id}`}
                aria-label={`Perbesar foto ${detail.title.toLowerCase()}`}
              >
                <ApiImage image={detail.image} alt={detail.text} sizes="(max-width: 680px) 50vw, 33vw" loading="lazy" />
                <span className="ins-photo-open" aria-hidden="true">
                  <ArrowUpRight size={20} />
                </span>
              </a>
              <figcaption>
                <span>{detail.title}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
