import { useEffect, useRef, useState } from "react";

// The steps grouped into the phases named in the page marquee. `count` takes steps in order; the last phase takes the rest.
// Photos: real Insafi products and the user's fabric shots (no generated images, no people).
const phases = [
  {
    name: "Konsultasi",
    note: "Ceritakan kebutuhan tim, admin bantu tentukan spesifikasinya.",
    photo: "/media/order/fabric.webp",
    size: [1200, 616],
    alt: "Tekstur kain jersey bermotif garis halus",
    count: 2,
  },
  {
    name: "Desain & Deal",
    note: "Harga, desain, dan pembayaran disepakati sebelum produksi.",
    photo: "/media/order/design-detail.webp",
    size: [900, 1200],
    alt: "Detail tulisan bordir, badge, dan kerah pada jersey pinstripe krem",
    count: 3,
  },
  {
    name: "Produksi",
    note: "Cetak, jahit, dan pengecekan hasil di workshop Bandung.",
    photo: "/media/order/print-detail.webp",
    size: [896, 1194],
    alt: "Detail tulisan dan motif cetak pada jersey hitam Rojalis",
    count: 2,
  },
  {
    name: "Kirim",
    note: "Pesanan dikemas rapi, lalu dikirim ke tim kamu.",
    photo: "/media/order/finished.webp",
    size: [900, 1200],
    alt: "Jersey hitam Arcade yang sudah jadi, siap dikemas",
    count: 1,
  },
];
const pad = (value: number) => String(value).padStart(2, "0");

export function OrderTimeline({ steps }: { steps: [string, string][] }) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const groups = [...(list.current?.children ?? [])];
    if (!groups.length || !window.IntersectionObserver) return;
    // A zero-height band at mid-viewport: whichever phase crosses it is the current one.
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(groups.indexOf(entry.target));
        }),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    groups.forEach((group) => observer.observe(group));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="order-journey">
      <div className="order-stage" aria-hidden="true">
        <div className="order-stage-photos">
          {phases.map((phase, index) => (
            <img
              key={phase.name}
              className={index === active ? "is-active" : undefined}
              src={phase.photo}
              width={phase.size[0]}
              height={phase.size[1]}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
        <div className="order-stage-progress">
          {phases.map((phase, index) => (
            <span key={phase.name} className={index <= active ? "is-reached" : undefined} />
          ))}
        </div>
        <p className="order-stage-label">
          <b>{phases[active].name}</b>
          <span>
            {pad(active + 1)} / {pad(phases.length)}
          </span>
        </p>
      </div>
      <ol ref={list} className="order-phases" aria-label="Tahapan pemesanan jersey">
        {phases.map((phase, index) => {
          const start = phases.slice(0, index).reduce((total, item) => total + item.count, 0);
          return (
            <li key={phase.name} className={index === active ? "is-active" : undefined}>
              <div className="order-phase-photo">
                <img
                  src={phase.photo}
                  width={phase.size[0]}
                  height={phase.size[1]}
                  alt={phase.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <header>
                <span className="order-phase-number" aria-hidden="true">
                  {pad(index + 1)}
                </span>
                <div>
                  <h3>
                    <span className="sr-only">Fase {index + 1}: </span>
                    {phase.name}
                  </h3>
                  <p>{phase.note}</p>
                </div>
              </header>
              <ol className="order-steps" data-motion="stagger">
                {steps.slice(start, index === phases.length - 1 ? undefined : start + phase.count).map(([name, description], offset) => (
                  <li key={name}>
                    <span className="order-step-number">{pad(start + offset + 1)}</span>
                    <div>
                      <h4>{name}</h4>
                      <p>{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
