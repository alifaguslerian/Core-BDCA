const AVATAR_SIZE = 400;
const WEBP_QUALITY = 0.85;

/**
 * Center-crops and resizes an image File to 400x400 WebP in the browser
 * before uploading to Supabase Storage.
 */
export async function compressAvatarToWebp(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File yang dipilih harus berupa gambar.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const minSide = Math.min(bitmap.width, bitmap.height);
    const sx = Math.floor((bitmap.width - minSide) / 2);
    const sy = Math.floor((bitmap.height - minSide) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser tidak mendukung pemrosesan gambar Canvas.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      bitmap,
      sx,
      sy,
      minSide,
      minSide,
      0,
      0,
      AVATAR_SIZE,
      AVATAR_SIZE
    );

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", WEBP_QUALITY);
    });

    if (!blob) {
      throw new Error("Gagal mengonversi gambar ke format WebP.");
    }

    return new File([blob], "avatar.webp", {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
