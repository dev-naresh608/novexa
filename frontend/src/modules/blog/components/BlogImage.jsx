// Width and height of each size in CSS pixels, matching the boxes in BlogCards
// and BlogPostPage. `widths` are the files the browser can choose from.
const VARIANTS = {
  featured: {
    ratio: 16 / 9,
    widths: [480, 720, 1080, 1440],
    sizes: "(min-width: 1024px) 62vw, 92vw",
  },
  card: {
    ratio: 16 / 9,
    widths: [360, 540, 720],
    sizes: "(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw",
  },
  thumb: { ratio: 7 / 6, widths: [112, 224], sizes: "112px" },
  hero: {
    ratio: 2,
    widths: [480, 720, 1080, 1600],
    sizes: "(min-width: 1280px) 70vw, 92vw",
  },
};

const sized = (src, w, ratio) =>
  `${src}?q=50&w=${w}&h=${Math.round(w / ratio)}&auto=format&fit=crop`;

/** Blog photo that downloads at about the size it is shown. */
export default function BlogImage({ src, alt, variant = "card", eager = false, className }) {
  const { ratio, widths, sizes } = VARIANTS[variant];
  const largest = widths[widths.length - 1];
  return (
    <img
      src={sized(src, widths[1], ratio)}
      srcSet={widths.map((w) => `${sized(src, w, ratio)} ${w}w`).join(", ")}
      sizes={sizes}
      width={largest}
      height={Math.round(largest / ratio)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={className}
    />
  );
}
