"use client";

import {
  FaLinkedinIn,
  FaInstagram,
  FaFacebookF,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

import type { SocialPlatform } from "@/lib/dataLoader";
import { useSiteContent } from "@/lib/useSiteContent";

const iconMap: Record<SocialPlatform, React.ComponentType<{ className?: string }>> = {
  LinkedIn: FaLinkedinIn,
  Instagram: FaInstagram,
  Facebook: FaFacebookF,
  WhatsApp: FaWhatsapp,
  X: FaXTwitter,
  YouTube: FaYoutube,
};

interface SocialLinksProps {
  className?: string;
}

export default function SocialLinks({
  className = "text-stage-ink/80 hover:text-stage-ink",
}: SocialLinksProps) {
  // the links edited at /admin/site (the built-in ones until they load)
  const { social } = useSiteContent();
  return (
    <div className="flex items-center gap-4">
      {social.map(({ platform, url }, index) => {
        const Icon = iconMap[platform];
        if (!Icon) return null;
        return (
          <a
            key={`${platform}-${index}`}
            href={url}
            aria-label={platform}
            className={`transition-colors ${className}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon className="text-lg" />
          </a>
        );
      })}
    </div>
  );
}
