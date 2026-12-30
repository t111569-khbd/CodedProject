import Image from "next/image";
import type { Lang } from "@/lib/types";

/** The user's picture, or a smile face when there is none. */
export function Avatar({ lang, picture }: { lang: Lang; picture: string | null }) {
  // The server checks who may see the picture, so the image service of Next.js must not fetch it.
  if (picture) return <Image className="avatar" src={`/${lang}/picture/${picture}`} alt="" width={88} height={88} unoptimized />;
  return (
    <svg className="avatar" viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="40" className="avatar-back" />
      <ellipse cx="28" cy="32" rx="5" ry="6.5" />
      <ellipse cx="52" cy="32" rx="5" ry="6.5" />
      <path d="M21 47a20 20 0 0 0 38 0" className="avatar-smile" />
    </svg>
  );
}
