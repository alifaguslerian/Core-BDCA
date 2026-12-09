const AVATAR_SIZE = 400;
const WEBP_QUALITY = 0.85;

export interface AvatarCropArea {
  /** Left coordinate in natural image pixels */
  sx: number;
  /** Top coordinate in natural image pixels */
  sy: number;
  /** Square crop side length in natural image pixels */
  size: number;
}

/**
 * Crops the specified square region of an image File and compresses it
 * to a 400x400 WebP in the browser before uploading to Supabase Storage.
 */
export async function cropAndCompressAvatarToWebp(
  file: File,
  crop?: AvatarCropArea
): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File yang dipilih harus berupa gambar.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const minSide = Math.min(bitmap.width, bitmap.height);
    const sSize = crop
      ? Math.max(1, Math.min(crop.size, bitmap.width, bitmap.height))
      : minSide;
    const sx = crop
      ? Math.max(0, Math.min(crop.sx, bitmap.width - sSize))
      : Math.floor((bitmap.width - minSide) / 2);
    const sy = crop
      ? Math.max(0, Math.min(crop.sy, bitmap.height - sSize))
      : Math.floor((bitmap.height - minSide) / 2);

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
      sSize,
      sSize,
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

/**
 * Center-crops and resizes an image File to 400x400 WebP in the browser.
 */
export async function compressAvatarToWebp(file: File): Promise<File> {
  return cropAndCompressAvatarToWebp(file);
}
