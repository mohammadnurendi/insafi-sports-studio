import { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  SlidersHorizontal,
  ClipboardCheck,
  PenTool,
  CreditCard,
  Scissors,
  CheckCheck,
  Truck,
} from "lucide-react";
const icons = [
  MessageCircle,
  SlidersHorizontal,
  ClipboardCheck,
  PenTool,
  CreditCard,
  Scissors,
  CheckCheck,
  Truck,
];

export function OrderTimeline({ steps }: { steps: [string, string][] }) {
  const timeline = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const element = timeline.current;
    if (!element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const circles = [...element.querySelectorAll<HTMLElement>(".step-icon")].map((icon) => {
        const rect = icon.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      });
      if (circles.length < 2) return;
      const first = circles[0],
        last = circles[circles.length - 1];
      const focus = innerHeight * 0.58;
      const progress = Math.max(0, Math.min(1, (focus - first.y) / (last.y - first.y)));
      let current = 0;
      circles.forEach((circle, index) => {
        if (circle.y <= focus) current = index;
      });
      element.style.setProperty("--order-rail-x", `${first.x - bounds.left}px`);
      element.style.setProperty("--order-rail-top", `${first.y - bounds.top}px`);
      element.style.setProperty("--order-rail-length", `${last.y - first.y}px`);
      element.style.setProperty("--order-progress", String(progress));
      setActive((previous) => (previous === current ? previous : current));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <ol ref={timeline} className="timeline order-timeline" aria-label="Tahapan pemesanan jersey">
      {steps.map(([name, description], index) => {
        const Icon = icons[index] || MessageCircle;
        return (
          <li
            className={`${index <= active ? "is-reached" : ""} ${index === active ? "is-current" : ""}`}
            key={name}
            aria-current={index === active ? "step" : undefined}
          >
            <article>
              <span className="step-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <div>
                <small className="step-number">{String(index + 1).padStart(2, "0")}</small>
                <h3>{name.toUpperCase()}</h3>
                <p>{description}</p>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
