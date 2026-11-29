import QRCode from "qrcode";
import { getMemberPublicUrl } from "./constants";

export async function generateMemberQrSvg(slug: string): Promise<string> {
  const url = getMemberPublicUrl(slug);
  return QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "H",
    margin: 2,
    width: 1024,
    color: {
      dark: "#111315",
      light: "#FFFFFF",
    },
  });
}

export async function generateMemberQrPngBuffer(slug: string): Promise<Buffer> {
  const url = getMemberPublicUrl(slug);
  return QRCode.toBuffer(url, {
    type: "png",
    errorCorrectionLevel: "H",
    margin: 2,
    width: 1024,
    color: {
      dark: "#111315",
      light: "#FFFFFF",
    },
  });
}
