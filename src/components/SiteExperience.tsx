import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { pageHeroImages } from "@/lib/hero-images";

const routeHeroes: Record<string, string> = {
  "/": "/assets/heroes/insafi-hero-model.png",
  "/katalog": pageHeroImages.katalog,
  "/material": pageHeroImages.material,
  "/size-chart": pageHeroImages.size,
  "/how-to-order": pageHeroImages.order,
  "/portofolio": pageHeroImages.portfolio,
  "/about-us": pageHeroImages.about,
  "/contact": pageHeroImages.contact,
  "/harga": pageHeroImages.pricing,
};
const images = new Map<string, Promise<unknown>>();
function prepareImage(path: string) {
  if (!images.has(path)) {
    const image = new Image();
    image.src = routeHeroes[path];
    images.set(
      path,
      image.decode().catch(() => undefined),
    );
  }
  return images.get(path)!;
}

export function SiteExperience() {
  const router = useRouter();
  const href = useRouterState({ select: (state) => state.location.href });
  const resolvedPath = useRouterState({
    select: (state) => state.resolvedLocation?.pathname ?? state.location.pathname,
  });
  const previousPath = useRef(resolvedPath);
  const [pending, setPending] = useState(false);
  useLayoutEffect(() => {
    if (previousPath.current === resolvedPath) return;
    previousPath.current = resolvedPath;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main?.animate) return;
    const animation = main.animate(
      [
        { opacity: 0.12, transform: "translateY(20px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 420, easing: "cubic-bezier(.2,.75,.2,1)" },
    );
    return () => animation.cancel();
  }, [resolvedPath]);
  useEffect(() => {
    let navigation = 0;
    const internalLink = (event: Event) => {
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self")
      )
        return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || !(url.pathname in routeHeroes)) return;
      return url;
    };
    const prepare = (event: Event) => {
      const url = internalLink(event);
      if (url) {
        void prepareImage(url.pathname);
        void router.preloadRoute({ to: url.pathname }).catch(() => undefined);
      }
    };
    const navigate = async (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const url = internalLink(event);
      if (!url || (url.pathname === location.pathname && url.search === location.search)) return;
      event.preventDefault();
      const ticket = ++navigation;
      setPending(true);
      await Promise.race([
        prepareImage(url.pathname),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ]);
      if (ticket !== navigation) return;
      let departure: Animation | undefined;
      try {
        if (
          url.pathname !== location.pathname &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          departure = document.querySelector("main")?.animate?.(
            [
              { opacity: 1, transform: "translateY(0)" },
              { opacity: 0.12, transform: "translateY(-8px)" },
            ],
            { duration: 120, easing: "ease-out", fill: "forwards" },
          );
          await departure?.finished.catch(() => undefined);
        }
        if (ticket !== navigation) return;
        await router.navigate({
          href: url.pathname + url.search + url.hash,
          viewTransition: false,
        });
        requestAnimationFrame(() => {
          if (ticket !== navigation) return;
          if (!url.search && !url.hash && !document.querySelector('[role="dialog"]')) {
            const heading = document.querySelector<HTMLElement>("main h1");
            if (heading) {
              heading.tabIndex = -1;
              heading.focus({ preventScroll: true });
            }
          }
        });
      } catch {
        if (ticket === navigation) window.location.assign(url.href);
      } finally {
        departure?.cancel();
        if (ticket === navigation) setPending(false);
      }
    };
    document.addEventListener("pointerover", prepare, { passive: true });
    document.addEventListener("focusin", prepare);
    document.addEventListener("touchstart", prepare, { passive: true });
    document.addEventListener("click", navigate);
    const cancelPending = () => {
      navigation++;
      setPending(false);
    };
    window.addEventListener("popstate", cancelPending);
    return () => {
      navigation++;
      document.removeEventListener("pointerover", prepare);
      document.removeEventListener("focusin", prepare);
      document.removeEventListener("touchstart", prepare);
      document.removeEventListener("click", navigate);
      window.removeEventListener("popstate", cancelPending);
    };
  }, [router]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver)
      return;
    const sections = [
      ...document.querySelectorAll<HTMLElement>("main .overview-section, main > .light-section"),
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.reveal = "visible";
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.04 },
    );
    for (const section of sections) {
      if (section.getBoundingClientRect().top > innerHeight + 30) {
        section.dataset.reveal = "pending";
        observer.observe(section);
      }
    }
    return () => {
      observer.disconnect();
      sections.forEach((section) => delete section.dataset.reveal);
    };
  }, [href]);
  return (
    <div
      className="route-progress"
      data-pending={pending || undefined}
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">{pending ? "Membuka halaman…" : ""}</span>
    </div>
  );
}
