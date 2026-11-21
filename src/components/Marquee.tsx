export function Marquee({ words }: { words: string[] }) {
  const className = [
    "marquee",
    words.length > 4 && "marquee-compact",
    words.join("").length > 28 && "marquee-long",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={className}>
      <div className="container">
        {words.map((word, index) => (
          <span className="marquee-item" key={word}>
            {index > 0 && (
              <span className="marquee-separator" aria-hidden="true">
                /
              </span>
            )}
            <span className="marquee-word">{word}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
