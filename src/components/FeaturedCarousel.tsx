import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { CmsProduct } from "@/lib/site-content";
import { ApiImage, imageByRole, useContactLinks } from "./site-content-context";

export function FeaturedCarousel({
  variant = "home",
  products,
  label = "Pilihan jersey unggulan",
  imageKind = "Jersey",
}: {
  variant?: "home" | "catalogue";
  products: CmsProduct[];
  label?: string;
  imageKind?: string;
}) {
  const { wa } = useContactLinks();
  const trackId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [firstProduct, setFirstProduct] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const orderedProducts = products.map((_, index) => {
    const sourceIndex = (firstProduct + index) % products.length;
    return { ...products[sourceIndex], sourceIndex };
  });

  function move(direction: number) {
    const track = trackRef.current;
    if (!track) return;
    const maximum = track.scrollWidth - track.clientWidth;
    if (maximum < 2) {
      const nextFirst = (firstProduct + direction + products.length) % products.length;
      setFirstProduct(nextFirst);
      setAnnouncement(`Pilihan pertama ${products[nextFirst].name}.`);
      return;
    }
    const firstCard = track.children[0] as HTMLElement | undefined;
    const nextCard = track.children[1] as HTMLElement | undefined;
    if (!firstCard || !nextCard) return;
    const distance = nextCard.offsetLeft - firstCard.offsetLeft;
    const requestedPosition = track.scrollLeft + direction * distance;
    let nextPosition = Math.max(0, Math.min(requestedPosition, maximum));
    if (direction > 0 && track.scrollLeft >= maximum - 2) nextPosition = 0;
    if (direction < 0 && track.scrollLeft <= 2) nextPosition = maximum;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: Math.max(0, Math.min(nextPosition, maximum)),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function handleKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  }

  return (
    <div className={`featured-carousel featured-carousel-${variant}`}>
      <div className="carousel-controls">
        <button
          type="button"
          aria-label="Produk sebelumnya"
          aria-controls={trackId}
          onClick={() => move(-1)}
        >
          <ArrowLeft size={19} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Produk berikutnya"
          aria-controls={trackId}
          onClick={() => move(1)}
        >
          <ArrowRight size={19} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <div
        id={trackId}
        ref={trackRef}
        className="featured-grid featured-carousel-track"
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={handleKeyboard}
      >
        {orderedProducts.map((product) => {
          const image = imageByRole(product.images, "main");
          return (
          <article className="featured-card" key={product.sourceIndex}>
            <a href={`/katalog?desain=${product.slug}`} aria-label={`Lihat desain ${product.name}`}>
              {image && (
                <ApiImage
                  image={image}
                  alt={`${imageKind} ${product.name}`}
                  sizes="(max-width: 680px) 80vw, 25vw"
                  loading="lazy"
                />
              )}
              <b>{variant === "home" ? product.homeLabel || product.name : `${product.code} / ${product.name}`}</b>
            </a>
            {variant === "catalogue" && (
              <a
                className="text-link"
                href={wa(`Halo Insafi Sports, saya ingin tanya desain ${product.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tanya desain →
              </a>
            )}
          </article>
          );
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
