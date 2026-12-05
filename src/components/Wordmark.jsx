// The Lahjio logo of the Bold design: the word "lahjio" in the heavy display
// font, followed by a coloured dot ("lahjio.").
// It scales with the font size, so set the size with a text class, e.g. "text-3xl".
// light: the version for dark backgrounds (white word, lime dot), used in the footer.
export default function Wordmark({ className = "", light = false }) {
  return (
    <span
      role="img"
      aria-label="Lahjio"
      className={`inline-block whitespace-nowrap font-display font-extrabold leading-none tracking-[-0.04em] ${
        light ? "text-white" : "text-ink"
      } ${className}`}
    >
      lahjio
      <span className={light ? "text-lime" : "text-emerald-600"}>.</span>
    </span>
  );
}
