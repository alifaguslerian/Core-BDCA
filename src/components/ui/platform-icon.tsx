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

interface PlatformIconProps {
  platform: LinkPlatform;
  className?: string;
}

export function PlatformIcon({
  platform,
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
    case "portfolio":
      return <Briefcase className={className} aria-hidden="true" />;
    case "website":
      return <Globe className={className} aria-hidden="true" />;
    case "email":
      return <Mail className={className} aria-hidden="true" />;
    case "custom":
    default:
      return <Link2 className={className} aria-hidden="true" />;
  }
}
