import Image from "next/image";
import type { LearnTogetherPhoto } from "@/lib/dataLoader";
import Reveal from "./Reveal";

/** Picture shapes in a repeating rhythm, so the columns read as a contact sheet rather than equal tiles. */
const SHAPES = ["aspect-[4/5]", "aspect-[4/3]", "aspect-square", "aspect-[3/4]", "aspect-[5/4]"];

/** Photos from past sessions (set in the admin), in balanced columns with no gaps. */
export default function GallerySection({ photos }: { photos: LearnTogetherPhoto[] }) {
  return (
    <section data-tone="light" aria-labelledby="lt-gallery" className="px-5 pb-[clamp(5rem,10vw,8rem)] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <Reveal>
          <h2 id="lt-gallery" className="text-[11px] font-medium uppercase tracking-[0.2em] text-black/50">
            From the room
          </h2>
        </Reveal>
        <ul className="mt-6 columns-2 gap-3 md:columns-3 md:gap-4">
          {photos.map((photo, index) => (
            <Reveal as="li" key={`${photo.id}-${index}`} delay={(index % 3) * 0.06} className="mb-3 break-inside-avoid md:mb-4">
              <figure className={`relative w-full overflow-hidden rounded-2xl bg-black/[0.06] ${SHAPES[index % SHAPES.length]}`}>
                <Image
                  src={photo.img}
                  alt={photo.caption || "LearnTogether session"}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover"
                />
                {photo.caption && (
                  <figcaption className="absolute bottom-3 left-3 max-w-[85%] rounded-full bg-white/90 px-3 py-1 text-xs text-black/75 backdrop-blur">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
