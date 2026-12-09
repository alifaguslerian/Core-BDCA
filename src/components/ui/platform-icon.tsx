import {
  Briefcase,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Twitter,
} from "lucide-react";
import type { LinkPlatform } from "@/lib/constants";
import { FaviconIcon } from "./favicon-icon";

interface PlatformIconProps {
  platform: LinkPlatform;
  url?: string;
  className?: string;
}

function extractPublicHostname(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      !host.includes(".") ||
      host === "localhost" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.")
    ) {
      return null;
    }
    return host;
  } catch {
    return null;
  }
}

export function PlatformIcon({
  platform,
  url,
  className = "h-4 w-4 shrink-0",
}: PlatformIconProps) {
  switch (platform) {
    case "github":
      return <Github className={className} aria-hidden="true" />;
    case "instagram":
      return <Instagram className={className} aria-hidden="true" />;
    case "linkedin":
      return <Linkedin className={className} aria-hidden="true" />;
    case "x":
      return <Twitter className={className} aria-hidden="true" />;
    case "whatsapp":
      return <MessageCircle className={className} aria-hidden="true" />;
    case "phone":
      return <Phone className={className} aria-hidden="true" />;
    case "email":
      return <Mail className={className} aria-hidden="true" />;
    case "portfolio": {
      const fallback = <Briefcase className={className} aria-hidden="true" />;
      const hostname = extractPublicHostname(url);
      return hostname ? (
        <FaviconIcon
          hostname={hostname}
          className={className}
          fallback={fallback}
        />
      ) : (
        fallback
      );
    }
    case "website": {
      const fallback = <Globe className={className} aria-hidden="true" />;
      const hostname = extractPublicHostname(url);
      return hostname ? (
        <FaviconIcon
          hostname={hostname}
          className={className}
          fallback={fallback}
        />
      ) : (
        fallback
      );
    }
    case "custom":
    default: {
      const fallback = <Link2 className={className} aria-hidden="true" />;
      const hostname = extractPublicHostname(url);
      return hostname ? (
        <FaviconIcon
          hostname={hostname}
          className={className}
          fallback={fallback}
        />
      ) : (
        fallback
      );
    }
  }
}
