"use client";

import { useEffect, useRef, useState } from "react";
import Image from "@/components/ui/SiteImage";
import { useReducedMotion } from "framer-motion";

interface CardVideoProps {
  /** The looping clip (muted, no controls). */
  src: string;
  /** The still shown before the clip can play, and instead of it for reduced motion. */
  poster: string;
  alt: string;
  sizes: string;
  /** Fit, position and hover classes for both layers (the transitions are set here). */
  className?: string;
  /** CSS object-position for the crop of the still and the clip, for example "50% 42%". */
  position?: string;
}

/**
 * A card's background clip: muted, looping and inline, loaded only once the card comes near the
 * screen and paused whenever it leaves it (so off-screen cards cost nothing). The still image sits
 * underneath, so the card never shows an empty frame while the clip loads, if it fails, or for
 * visitors who prefer reduced motion (they get the still alone).
 */
export default function CardVideo({ src, poster, alt, sizes, className = "", position }: CardVideoProps) {
  const crop = position ? { objectPosition: position } : undefined;
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = Boolean(useReducedMotion());
  // `isNear` latches on (the clip starts loading the first time the card comes near the screen);
  // `inView` follows the card in and out, playing and pausing the clip
  const [isNear, setIsNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setIsNear(true);
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isNear) return;
    // play() rejects when the browser blocks autoplay: the still simply stays in view
    if (inView) video.play().catch(() => undefined);
    else video.pause();
  }, [inView, isNear]);

  return (
    <>
      <Image src={poster} alt={alt} fill sizes={sizes} style={crop} className={`transition-[scale] duration-700 ease-out ${className}`} />
      {!reduced && (
        <video
          ref={videoRef}
          src={isNear ? src : undefined}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          onPlaying={() => setIsPlaying(true)}
          style={crop}
          className={`absolute inset-0 h-full w-full transition-[opacity,scale] duration-700 ease-out ${isPlaying ? "opacity-100" : "opacity-0"} ${className}`}
        />
      )}
    </>
  );
}
