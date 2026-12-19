// Product photos come from Cloudinary: ask Cloudinary itself for the right size and a light format (WebP/AVIF).
// A card that is 160 px wide gets a ~320 px photo instead of the full upload — pages open much faster
// and nothing goes through the Next.js image server.
// Our own files (/Logo.png, /icons/...) are served as they are.
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const marker = "/image/upload/";
  if (src.startsWith("https://res.cloudinary.com/") && src.includes(marker)) {
    const [base, rest] = src.split(marker);
    const q = quality ? `q_${quality}` : "q_auto";
    return `${base}${marker}f_auto,${q},c_limit,w_${width}/${rest}`;
  }
  return src.startsWith("/") ? `${src}?w=${width}` : src;
}
