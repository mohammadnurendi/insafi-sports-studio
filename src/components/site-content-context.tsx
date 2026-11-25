import { createContext, useContext, useEffect, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { instagramUrl, waLink, type ApiImage as ApiImageData } from "@/lib/site-content";
import type { LoadedPage } from "@/lib/content.functions";

const SiteContent = createContext<LoadedPage | null>(null);

export const SiteContentProvider = ({ value, children }: { value: LoadedPage; children: ReactNode }) => (
  <SiteContent.Provider value={value}>{children}</SiteContent.Provider>
);

/** Content of the current page (from the route loader). */
export const useSiteContent = () => {
  const value = useContext(SiteContent);
  if (!value) throw new Error("useSiteContent outside SiteContentProvider");
  return value;
};

/** WhatsApp/Instagram links built from the CMS contact. */
export const useContactLinks = () => {
  const { contact } = useSiteContent();
  const wa = (message: string) => waLink(contact, message);
  return { contact, wa, consult: wa("Halo Insafi Sports, saya ingin konsultasi jersey custom."), instagram: instagramUrl(contact) };
};

/** This site's origin for links inside WhatsApp messages. Empty during SSR and the first render (no hydration mismatch). */
export const useOrigin = () => {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
};

/** A CSS background for a hero: the API image (or nothing when the CMS has none). */
export const heroBackground = (gradient: string, image: ApiImageData | null | undefined) => ({
  backgroundImage: image ? `${gradient}, url('${image.src}')` : gradient,
});

const srcset =(image: ApiImageData, format: "webp" | "avif") =>
  image.variants.map((v) => `${v[format]} ${v.width}w`).join(", ");

/** An API image: AVIF/WebP sources, intrinsic width/height (no layout shift), alt from the CMS. */
export const ApiImage = ({
  image,
  sizes = "100vw",
  alt,
  ...rest
}: { image: ApiImageData; sizes?: string; alt?: string } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "width" | "height">) => (
  <picture>
    <source type="image/avif" srcSet={srcset(image, "avif")} sizes={sizes} />
    <source type="image/webp" srcSet={srcset(image, "webp")} sizes={sizes} />
    <img src={image.src} width={image.width} height={image.height} alt={alt ?? image.alt} decoding="async" {...rest} />
  </picture>
);

/** The image of a product/portfolio item with the given role (falls back to the first one). */
export const imageByRole = (images: ApiImageData[], role: "main" | "full" | "detail") =>
  images.find((i) => i.role === role) ?? images[0] ?? null;
