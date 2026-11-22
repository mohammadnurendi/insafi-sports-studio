import { useState } from "react";
import { Pause, Play } from "lucide-react";

export function Marquee({
  words,
  direction = "right",
}: {
  words: string[];
  direction?: "right" | "left";
}) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="marquee" data-direction={direction} data-paused={paused || undefined}>
      <button
        className="marquee-toggle"
        type="button"
        aria-label={`${paused ? "Lanjutkan" : "Jeda"} tulisan berjalan: ${words.join(", ")}`}
        aria-pressed={paused}
        onClick={() => setPaused(!paused)}
        title={paused ? "Klik untuk melanjutkan tulisan" : "Klik untuk menjeda tulisan"}
      >
        <span className="marquee-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <span className="marquee-group" key={copy}>
              {words.map((word, index) => (
                <span className="marquee-item" key={`${word}-${index}`}>
                  <span className="marquee-word">{word}</span>
                  <span className="marquee-separator">/</span>
                </span>
              ))}
            </span>
          ))}
        </span>
        <span className="marquee-control" aria-hidden="true">
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </span>
      </button>
    </div>
  );
}
