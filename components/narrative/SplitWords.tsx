/* Spec sec 13 — text reveals by word, not by whole block or by letter.
   Each word becomes its own `.reveal` target; the existing useReveal
   IntersectionObserver already queries `.reveal` inside the chapter root
   and applies per-element `data-delay`, so wrapping words in spans here
   is enough to get a word-by-word stagger with zero extra wiring. */
export default function SplitWords({
  text,
  className,
  wordClassName,
  baseDelay = 0,
  step = 45,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  baseDelay?: number;
  step?: number;
}) {
  const tokens = text.split(/(\s+)/);
  let wordIndex = 0;

  return (
    <span className={className}>
      {tokens.map((token, i) => {
        if (token === "" || /^\s+$/.test(token)) return token;
        const delay = baseDelay + wordIndex * step;
        wordIndex += 1;
        return (
          <span
            key={i}
            className={`reveal ${wordClassName ?? ""}`}
            data-delay={delay}
            style={{ display: "inline-block" }}
          >
            {token}
          </span>
        );
      })}
    </span>
  );
}
