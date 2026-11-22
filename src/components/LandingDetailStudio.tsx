import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
type Detail = { id: string; image: string; title: string; text: string };
export function LandingDetailStudio({ details }: { details: Detail[] }) {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const id = useId();
  const photo = details[selected];
  return (
    <section className="why theme-home-details" id="detail">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>
              Why
              <br />
              Insafi<span>?</span>
            </h2>
          </div>
          <p>
            Lihat dari dekat: logo, kerah, bahan, dan jahitan yang melengkapi identitas jersey
            timmu.
          </p>
        </div>
        <div className="theme-details-grid">
          <a
            className="theme-detail-photo"
            href={`/portofolio?foto=${photo.id}`}
            aria-label={`Perbesar ${photo.title.toLowerCase()}`}
          >
            <img src={photo.image} alt={photo.title} width="1080" height="1350" loading="lazy" />
            <span aria-hidden="true">
              <ArrowUpRight size={20} />
            </span>
          </a>
          <div className="theme-detail-options">
            {details.map((detail, index) => (
              <div key={detail.id}>
                <button
                  type="button"
                  aria-expanded={selected === index && expanded}
                  aria-controls={`${id}-${index}`}
                  onClick={() => {
                    setExpanded(selected === index ? !expanded : true);
                    setSelected(index);
                  }}
                >
                  {detail.title}
                  <span aria-hidden="true">{selected === index && expanded ? "−" : "+"}</span>
                </button>
                <div id={`${id}-${index}`} hidden={selected !== index || !expanded}>
                  <p>{detail.text}</p>
                  <a href={`/portofolio?foto=${detail.id}`}>Lihat detail foto ↗</a>
                </div>
              </div>
            ))}
            <a className="theme-all-details" href="/portofolio">
              Lihat semua detail jersey <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
