import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  ClipboardCheck,
  CreditCard,
  MessageCircle,
  PenTool,
  Scissors,
  SlidersHorizontal,
  Truck,
} from "lucide-react";

const stepIcons = [
  MessageCircle,
  SlidersHorizontal,
  ClipboardCheck,
  PenTool,
  CreditCard,
  Scissors,
  CheckCheck,
  Truck,
];

export function OrderCardStack({ steps }: { steps: [string, string][] }) {
  const [activeStep, setActiveStep] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const currentStep = steps[activeStep];
  const StepIcon = stepIcons[activeStep % stepIcons.length];
  const stepNumber = String(activeStep + 1).padStart(2, "0");
  const canCycle = steps.length > 1;

  function changeStep(direction: number) {
    if (!canCycle) return;
    setActiveStep((current) => (current + direction + steps.length) % steps.length);
  }

  function handleKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      changeStep(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      changeStep(1);
    }
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    swipeStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const horizontalDistance = event.clientX - start.x;
    const verticalDistance = event.clientY - start.y;
    if (
      Math.abs(horizontalDistance) > 45 &&
      Math.abs(horizontalDistance) > Math.abs(verticalDistance)
    ) {
      changeStep(horizontalDistance > 0 ? -1 : 1);
    }
  }

  return (
    <div className="order-card-stack">
      <div
        className="card-stack order-stack-deck"
        role="group"
        aria-label="Tahapan pemesanan jersey"
        tabIndex={0}
        onKeyDown={handleKeyboard}
        onPointerDown={startSwipe}
        onPointerUp={finishSwipe}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        {[3, 2, 1].map((depth) => (
          <div
            className="order-stack-shadow"
            key={depth}
            aria-hidden="true"
            style={{
              transform: `translate(${depth * 13}px, ${depth * 7}px) rotate(${depth * 3}deg)`,
            }}
          />
        ))}
        {currentStep && (
          <article className="order-stack-card" aria-label={`Langkah ${activeStep + 1}`}>
            <span className="order-stack-number">{stepNumber}</span>
            <StepIcon className="order-stack-icon" size={30} strokeWidth={1.5} aria-hidden="true" />
            <h3>{currentStep[0]}</h3>
            <p>{currentStep[1]}</p>
            <span className="order-stack-number bottom-right" aria-hidden="true">
              {stepNumber}
            </span>
          </article>
        )}
      </div>
      <div className="order-stack-controls">
        <button
          type="button"
          aria-label="Langkah sebelumnya"
          disabled={!canCycle}
          onClick={() => changeStep(-1)}
        >
          <ArrowLeft size={17} aria-hidden="true" />
        </button>
        <span className="order-stack-index" aria-live="polite" aria-atomic="true">
          {currentStep ? `${activeStep + 1} / ${steps.length}` : "Belum ada langkah"}
          <span className="sr-only">{currentStep ? `, ${currentStep[0]}` : ""}</span>
        </span>
        <button
          type="button"
          aria-label="Langkah berikutnya"
          disabled={!canCycle}
          onClick={() => changeStep(1)}
        >
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
