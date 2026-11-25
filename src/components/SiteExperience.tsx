import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import type { LoadedPage } from "@/lib/content.functions";

// Page routes and the CMS page whose hero photo they show ("/" uses the site's own model photo).
const routeHeroes: Record<string, string | null> = {
  "/": null,
  "/katalog": "katalog",
  "/material": "material",
  "/size-chart": "size",
  "/how-to-order": "order",
  "/portofolio": "portfolio",
  "/contact": "contact",
};
// Hero photos of every page arrive with each page's content; kept here to warm the next page's photo.
let heroSources: LoadedPage["heroes"] = {};
const heroFor = (path: string) => {
  const page = routeHeroes[path];
  return page === null ? "/assets/heroes/insafi-hero-model.png" : page ? heroSources[page]?.src : undefined;
};
const images = new Map<string, Promise<unknown>>();
function prepareImage(path: string) {
  const src = heroFor(path);
  if (!src) return Promise.resolve();
  if (!images.has(path)) {
    const image = new Image();
    image.src = src;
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
  const readingProgress = useRef<HTMLSpanElement>(null);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [pending, setPending] = useState(false);
  const heroes = useRouterState({
    select: (state) => (state.matches.at(-1)?.loaderData as LoadedPage | undefined)?.heroes,
  });
  useEffect(() => {
    if (heroes) heroSources = heroes;
  }, [heroes]);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionEnabled(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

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
          { opacity: 0.6, transform: "translateY(18px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        640,
      );
    const compact = matchMedia("(max-width: 680px)").matches;
    const content = main.querySelectorAll(
      ".page-hero .eyebrow, .page-hero h1, .page-hero p, .home-hero-copy > *",
    );
    content.forEach((element, index) =>
      enter(
        element,
        [
          {
            opacity: 0,
            transform: `translateY(${element.tagName === "H1" ? 36 : 20}px)`,
            clipPath: element.tagName === "H1" ? "inset(0 0 100% 0)" : "inset(-10% 0)",
            filter: `blur(${compact ? 0 : 3}px)`,
          },
          {
            opacity: 1,
            transform: "translateY(0)",
            clipPath: "inset(-10% 0)",
            filter: "blur(0px)",
          },
        ],
        element.tagName === "H1" ? 820 : 650,
        50 + index * 75,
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
      const href = url.pathname + url.search + url.hash;
      const panel = curtain.current;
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
            panel,
            [{ transform: "translateX(-101%)" }, { transform: "translateX(0)" }],
            { duration: 180, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" },
          );
        }
        await Promise.all([
          Promise.race([
            prepareImage(url.pathname),
            new Promise((resolve) => setTimeout(resolve, cover ? 180 : 0)),
          ]),
          cover?.finished.catch(() => undefined),
        ]);
        if (ticket !== navigation) return;
        if (cover && panel && "startViewTransition" in document) {
          // The covering curtain is captured only in the old snapshot; CSS sweeps it off as the new page shows.
          panel.style.viewTransitionName = "route-curtain";
          document.documentElement.dataset.transition = "route";
          const transition = document.startViewTransition(async () => {
            panel.style.viewTransitionName = "";
            departure?.cancel();
            cover?.cancel();
            await router.navigate({ href, viewTransition: false });
          });
          void transition.ready.catch(() => undefined);
          void transition.finished
            .catch(() => undefined)
            .finally(() => {
              if (document.documentElement.dataset.transition === "route")
                delete document.documentElement.dataset.transition;
            });
          await transition.updateCallbackDone;
        } else {
          await router.navigate({ href, viewTransition: false });
          if (ticket !== navigation) return;
          departure?.cancel();
          cover?.cancel();
          const uncover = cover
            ? animate(panel, [{ transform: "translateX(0)" }, { transform: "translateX(101%)" }], {
                duration: 280,
                easing: "cubic-bezier(.76,0,.24,1)",
              })
            : undefined;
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
    if (!motionEnabled || reduceMotion() || !window.IntersectionObserver) return;
    const running = animations.current;
    const local = new Set<Animation>();
    const registered = new WeakSet<HTMLElement>();
    const observed = new Set<HTMLElement>();
    let scanFrame = 0;
    const selector = [
      "main .section-head > *",
      "main .overview-head > *",
      "main .about-manifesto-grid > *",
      "main .about-explore > .container > h2",
      "main .about-together-grid > *",
      "main .featured-card",
      "main .catalogue-grid > *",
      "main .portfolio-grid > *",
      "main .logo-techniques > *",
      "main .tier-grid > *",
      "main .contact-cards > *",
      "main [data-motion='reveal']",
      "main [data-motion='stagger'] > *",
    ].join(",");
    const observer = new IntersectionObserver(
      (entries) => {
        const ready = entries.filter((entry) => entry.isIntersecting);
        ready.forEach((entry, index) => {
          const element = entry.target as HTMLElement;
          observer.unobserve(element);
          observed.delete(element);
          element.dataset.motionState = "visible";
          if (reduceMotion() || !element.animate || element.matches(":focus-within")) return;
          const compact = matchMedia("(max-width: 680px)").matches;
          const photo = element.matches(".featured-card, .portfolio-grid > *, .catalogue-grid > *");
          const animation = element.animate(
            [
              {
                opacity: 0.12,
                transform: `translateY(${compact ? 18 : 30}px) scale(${photo ? 0.975 : 1})`,
              },
              { opacity: 1, transform: "translateY(0) scale(1)" },
            ],
            {
              duration: compact ? 560 : 760,
              delay: Math.min(index, 4) * (compact ? 40 : 65),
              easing: smoothEase,
              fill: "backwards",
            },
          );
          local.add(animation);
          running.add(animation);
          void animation.finished
            .catch(() => undefined)
            .finally(() => {
              local.delete(animation);
              running.delete(animation);
            });
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -3% 0px" },
    );
    const scan = () => {
      scanFrame = 0;
      document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
        if (registered.has(element)) return;
        registered.add(element);
        // Initial viewport content remains visible. Hero entry is handled separately.
        const rect = element.getBoundingClientRect();
        if (rect.top < innerHeight - 20 && rect.bottom > 0) return;
        if (element.closest("[role='dialog'], .order-card-stack")) return;
        observed.add(element);
        observer.observe(element);
      });
    };
    scan();
    const mutations = new MutationObserver(() => {
      if (!scanFrame) scanFrame = requestAnimationFrame(scan);
    });
    const main = document.querySelector("main");
    if (main) mutations.observe(main, { childList: true, subtree: true });
    const revealFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      for (const animation of local)
        if ((animation.effect as KeyframeEffect | null)?.target?.contains(event.target))
          animation.cancel();
    };
    document.addEventListener("focusin", revealFocus);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(scanFrame);
      document.removeEventListener("focusin", revealFocus);
      observed.forEach((element) => delete element.dataset.motionState);
      local.forEach((animation) => {
        animation.cancel();
        running.delete(animation);
      });
    };
  }, [href, motionEnabled]);

  useEffect(() => {
    let frame = 0;
    const progress = readingProgress.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(min-width: 1000px) and (pointer: fine)");
    const model = document.querySelector<HTMLElement>(".hero-model");
    const photos = [...document.querySelectorAll<HTMLElement>("main [data-motion='parallax']")];
    const clearParallax = () => {
      model?.style.removeProperty("translate");
      photos.forEach((photo) => photo.style.removeProperty("--motion-y"));
    };
    const update = () => {
      frame = 0;
      const maximum = document.documentElement.scrollHeight - innerHeight;
      const amount = maximum > 0 ? Math.max(0, Math.min(1, scrollY / maximum)) : 0;
      if (progress) progress.style.transform = `scaleX(${amount})`;
      if (preference.matches || !desktop.matches) {
        clearParallax();
        return;
      }
      if (model) model.style.translate = `0 ${Math.min(Math.max(0, scrollY * 0.055), 32)}px`;
      photos.forEach((photo) => {
        const rect = photo.getBoundingClientRect();
        if (rect.bottom < -40 || rect.top > innerHeight + 40) return;
        const distance = (innerHeight / 2 - rect.top - rect.height / 2) * 0.045;
        photo.style.setProperty("--motion-y", `${Math.max(-18, Math.min(18, distance))}px`);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    desktop.addEventListener("change", schedule);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(document.documentElement);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
      desktop.removeEventListener("change", schedule);
      observer?.disconnect();
      cancelAnimationFrame(frame);
      clearParallax();
    };
  }, [href]);

  return (
    <>
      <div
        ref={curtain}
        className="route-curtain"
        data-active={pending || undefined}
        aria-hidden="true"
      >
        <div className="route-curtain-brand">
          <b>
            INSAFI<span>↗</span>
          </b>
          <small>YOUR TEAM. YOUR IDENTITY.</small>
          <i />
        </div>
      </div>
      <div className="reading-progress" aria-hidden="true">
        <span ref={readingProgress} />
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
