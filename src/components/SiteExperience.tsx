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

const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const smoothEase = "cubic-bezier(.16,1,.3,1)";

export function SiteExperience() {
  const router = useRouter();
  const href = useRouterState({ select: (state) => state.location.href });
  const resolvedPath = useRouterState({
    select: (state) => state.resolvedLocation?.pathname ?? state.location.pathname,
  });
  const previousPath = useRef<string | null>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const animations = useRef(new Set<Animation>());
  const [pending, setPending] = useState(false);

  useLayoutEffect(() => {
    if (previousPath.current === resolvedPath) return;
    const firstVisit = previousPath.current === null;
    previousPath.current = resolvedPath;
    if (reduceMotion()) return;
    const main = document.querySelector("main");
    if (!main?.animate) return;
    const running = animations.current;
    const current: Animation[] = [];
    const enter = (element: Element, frames: Keyframe[], duration: number, delay = 0) => {
      const animation = element.animate(frames, {
        duration,
        delay,
        easing: smoothEase,
        fill: "backwards",
      });
      current.push(animation);
      running.add(animation);
      void animation.finished.catch(() => undefined).finally(() => running.delete(animation));
    };
    if (!firstVisit)
      enter(
        main,
        [
          { opacity: 0.65, transform: "translateY(24px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        580,
      );
    const compact = matchMedia("(max-width: 680px)").matches;
    const content = main.querySelectorAll(
      ".page-hero .eyebrow, .page-hero h1, .page-hero p, .home-hero-copy > *",
    );
    content.forEach((element, index) =>
      enter(
        element,
        [
          { opacity: 0, transform: "translateY(24px)", filter: `blur(${compact ? 0 : 4}px)` },
          { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
        ],
        680,
        70 + index * 65,
      ),
    );
    const model = main.querySelector(".hero-model");
    if (model)
      enter(
        model,
        [
          { opacity: 0.5, transform: "translateX(16px) scale(1.035)" },
          { opacity: 1, transform: "translateX(0) scale(1)" },
        ],
        900,
        50,
      );
    return () =>
      current.forEach((animation) => {
        animation.cancel();
        running.delete(animation);
      });
  }, [resolvedPath]);

  useEffect(() => {
    let navigation = 0;
    const running = animations.current;
    const cancelMotion = () => {
      running.forEach((animation) => animation.cancel());
      running.clear();
    };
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
    const animate = (
      element: Element | null,
      frames: Keyframe[],
      options: KeyframeAnimationOptions,
    ) => {
      if (!element?.animate || reduceMotion()) return;
      const animation = element.animate(frames, options);
      running.add(animation);
      void animation.finished.catch(() => undefined).finally(() => running.delete(animation));
      return animation;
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
      cancelMotion();
      setPending(true);
      const crossPage = url.pathname !== location.pathname;
      let departure: Animation | undefined;
      let cover: Animation | undefined;
      try {
        if (crossPage) {
          departure = animate(
            document.querySelector("main"),
            [
              { opacity: 1, transform: "translateY(0)" },
              { opacity: 0.65, transform: "translateY(-12px)" },
            ],
            { duration: 160, easing: "ease-out", fill: "forwards" },
          );
          cover = animate(
            curtain.current,
            [{ transform: "translateY(103%)" }, { transform: "translateY(0)" }],
            { duration: 240, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" },
          );
        }
        await Promise.all([
          Promise.race([
            prepareImage(url.pathname),
            new Promise((resolve) => setTimeout(resolve, reduceMotion() ? 0 : 350)),
          ]),
          cover?.finished.catch(() => undefined),
        ]);
        if (ticket !== navigation) return;
        await router.navigate({
          href: url.pathname + url.search + url.hash,
          viewTransition: false,
        });
        if (ticket !== navigation) return;
        departure?.cancel();
        cover?.cancel();
        if (crossPage) {
          const uncover = animate(
            curtain.current,
            [{ transform: "translateY(0)" }, { transform: "translateY(-103%)" }],
            { duration: 440, easing: smoothEase },
          );
          await uncover?.finished.catch(() => undefined);
        }
        if (ticket !== navigation) return;
        if (!url.search && !url.hash && !document.querySelector('[role="dialog"]')) {
          const heading = document.querySelector<HTMLElement>("main h1");
          if (heading) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
          }
        }
      } catch {
        if (ticket === navigation) window.location.assign(url.href);
      } finally {
        departure?.cancel();
        cover?.cancel();
        if (ticket === navigation) setPending(false);
      }
    };
    document.addEventListener("pointerover", prepare, { passive: true });
    document.addEventListener("focusin", prepare);
    document.addEventListener("touchstart", prepare, { passive: true });
    document.addEventListener("click", navigate);
    const cancelPending = () => {
      navigation++;
      cancelMotion();
      setPending(false);
    };
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const preferenceChanged = () => {
      if (preference.matches) cancelMotion();
    };
    preference.addEventListener("change", preferenceChanged);
    window.addEventListener("popstate", cancelPending);
    return () => {
      navigation++;
      cancelMotion();
      document.removeEventListener("pointerover", prepare);
      document.removeEventListener("focusin", prepare);
      document.removeEventListener("touchstart", prepare);
      document.removeEventListener("click", navigate);
      window.removeEventListener("popstate", cancelPending);
      preference.removeEventListener("change", preferenceChanged);
    };
  }, [router]);

  useEffect(() => {
    if (reduceMotion() || !window.IntersectionObserver) return;
    const sections = [
      ...document.querySelectorAll<HTMLElement>(
        "main > section:not(.page-hero):not(.home-hero), main .home-overview > section, main .about-story > section",
      ),
    ];
    const running = animations.current;
    const current: Animation[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            const section = entry.target as HTMLElement;
            section.dataset.reveal = "visible";
            observer.unobserve(section);
            if (reduceMotion() || !section.animate) continue;
            const children = [
              ...section.querySelectorAll(
                ".section-head > *, .overview-head > *, .about-manifesto-grid > *, .about-explore > .container > h2",
              ),
            ].slice(0, 4);
            children.forEach((element, index) => {
              const animation = element.animate(
                [
                  { opacity: 0, transform: "translateY(22px)" },
                  { opacity: 1, transform: "translateY(0)" },
                ],
                { duration: 650, delay: index * 65, easing: smoothEase, fill: "backwards" },
              );
              current.push(animation);
              running.add(animation);
              void animation.finished
                .catch(() => undefined)
                .finally(() => running.delete(animation));
            });
          }
      },
      { threshold: 0.02 },
    );
    for (const section of sections)
      if (section.getBoundingClientRect().top > innerHeight + 30) {
        section.dataset.reveal = "pending";
        observer.observe(section);
      }
    return () => {
      observer.disconnect();
      sections.forEach((section) => delete section.dataset.reveal);
      current.forEach((animation) => {
        animation.cancel();
        running.delete(animation);
      });
    };
  }, [href]);

  useEffect(() => {
    if (reduceMotion() || !matchMedia("(min-width: 1000px) and (pointer: fine)").matches) return;
    const model = document.querySelector<HTMLElement>(".hero-model");
    if (!model) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (reduceMotion()) {
        model.style.removeProperty("translate");
        return;
      }
      model.style.translate = `0 ${Math.min(scrollY * 0.07, 42)}px`;
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    preference.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", scroll);
      preference.removeEventListener("change", update);
      cancelAnimationFrame(frame);
      model.style.removeProperty("translate");
    };
  }, [resolvedPath]);

  return (
    <>
      <div
        ref={curtain}
        className="route-curtain"
        data-active={pending || undefined}
        aria-hidden="true"
      >
        <span />
        <span />
        <span />
      </div>
      <div
        className="route-progress"
        data-pending={pending || undefined}
        role="status"
        aria-live="polite"
      >
        <span className="sr-only">{pending ? "Membuka halaman…" : ""}</span>
      </div>
    </>
  );
}
