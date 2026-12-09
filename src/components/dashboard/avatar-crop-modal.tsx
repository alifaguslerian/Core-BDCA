"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Move, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import type { AvatarCropArea } from "@/lib/image-compress";

interface AvatarCropModalProps {
  file: File;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (cropArea: AvatarCropArea) => void;
}

const STAGE_SIZE = 280;
const CIRCLE_DIAMETER = 232;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function AvatarCropModal({
  file,
  isSubmitting,
  onCancel,
  onConfirm,
}: AvatarCropModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setImageUrl(objectUrl);
    setNaturalSize(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onCancel]);

  const baseScale = useMemo(() => {
    if (!naturalSize) return 1;
    return Math.max(
      CIRCLE_DIAMETER / naturalSize.width,
      CIRCLE_DIAMETER / naturalSize.height
    );
  }, [naturalSize]);

  const clampOffset = useCallback(
    (nextX: number, nextY: number, nextZoom: number) => {
      if (!naturalSize) return { x: 0, y: 0 };
      const scale = baseScale * nextZoom;
      const renderedW = naturalSize.width * scale;
      const renderedH = naturalSize.height * scale;
      const maxOffsetX = Math.max(0, (renderedW - CIRCLE_DIAMETER) / 2);
      const maxOffsetY = Math.max(0, (renderedH - CIRCLE_DIAMETER) / 2);
      return {
        x: clamp(nextX, -maxOffsetX, maxOffsetX),
        y: clamp(nextY, -maxOffsetY, maxOffsetY),
      };
    },
    [naturalSize, baseScale]
  );

  function updateZoom(rawZoom: number) {
    const nextZoom = clamp(Math.round(rawZoom * 100) / 100, MIN_ZOOM, MAX_ZOOM);
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  }

  function handleReset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (isSubmitting || !naturalSize) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragOriginRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    setIsDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    setOffset(clampOffset(drag.originX + dx, drag.originY + dy, zoom));
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragOriginRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragOriginRef.current = null;
    setIsDragging(false);
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    if (isSubmitting || !naturalSize) return;
    event.preventDefault();
    const step = event.deltaY < 0 ? 0.12 : -0.12;
    updateZoom(zoom + step);
  }

  function handleConfirmClick() {
    if (!naturalSize) return;
    const scale = baseScale * zoom;
    const renderedW = naturalSize.width * scale;
    const renderedH = naturalSize.height * scale;
    const sx = ((renderedW - CIRCLE_DIAMETER) / 2 - offset.x) / scale;
    const sy = ((renderedH - CIRCLE_DIAMETER) / 2 - offset.y) / scale;
    const size = CIRCLE_DIAMETER / scale;

    onConfirm({ sx, sy, size });
  }

  const effectiveScale = baseScale * zoom;
  const renderedWidth = naturalSize ? naturalSize.width * effectiveScale : 0;
  const renderedHeight = naturalSize ? naturalSize.height * effectiveScale : 0;
  const imgLeft = (STAGE_SIZE - renderedWidth) / 2 + offset.x;
  const imgTop = (STAGE_SIZE - renderedHeight) / 2 + offset.y;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-crop-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_60px_-16px_rgba(6,16,36,0.4)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div>
            <h2
              id="avatar-crop-title"
              className="text-sm font-bold tracking-tight text-ink"
            >
              Sesuaikan Foto Profil
            </h2>
            <p className="text-[11px] text-ink-muted">
              Geser &amp; perbesar foto agar pas di dalam lingkaran
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Tutup editor foto"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-subtle hover:text-ink disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Circular Crop Stage */}
        <div className="flex flex-col items-center px-5 pt-5 pb-4">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onWheel={handleWheel}
            style={{ width: STAGE_SIZE, height: STAGE_SIZE }}
            className={`relative overflow-hidden rounded-2xl bg-slate-900 touch-none select-none ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Pratinjau foto profil"
                draggable={false}
                onLoad={(event) => {
                  const img = event.currentTarget;
                  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    setNaturalSize({
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    });
                  }
                }}
                style={
                  naturalSize
                    ? {
                        position: "absolute",
                        left: `${imgLeft}px`,
                        top: `${imgTop}px`,
                        width: `${renderedWidth}px`,
                        height: `${renderedHeight}px`,
                        maxWidth: "none",
                      }
                    : { opacity: 0 }
                }
              />
            ) : null}

            {/* Darkened outer mask with crisp circular cutout */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div
                style={{
                  width: CIRCLE_DIAMETER,
                  height: CIRCLE_DIAMETER,
                  boxShadow: "0 0 0 9999px rgba(6, 16, 36, 0.62)",
                }}
                className="relative rounded-full border-2 border-white/90"
              >
                {/* Subtle crosshair guide visible while dragging */}
                <div
                  className={`absolute inset-0 rounded-full transition-opacity duration-150 ${
                    isDragging ? "opacity-55" : "opacity-0"
                  }`}
                >
                  <div className="absolute inset-x-0 top-1/2 h-px bg-white/60" />
                  <div className="absolute inset-y-0 left-1/2 w-px bg-white/60" />
                </div>
              </div>
            </div>

            {!naturalSize ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-slate-300">
                Memuat foto...
              </div>
            ) : null}
          </div>

          {/* Drag hint */}
          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Move className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Seret foto untuk mengatur posisi</span>
          </div>

          {/* Zoom Controls */}
          <div className="mt-4 w-full space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink-secondary">Perbesar</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold text-ink">
                  {zoom.toFixed(1)}×
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={
                    isSubmitting ||
                    (zoom === 1 && offset.x === 0 && offset.y === 0)
                  }
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-accent transition-colors hover:bg-accent-subtle disabled:opacity-40"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => updateZoom(zoom - 0.15)}
                disabled={isSubmitting || zoom <= MIN_ZOOM}
                aria-label="Perkecil foto"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-ink-secondary transition-colors hover:bg-subtle hover:text-ink disabled:opacity-40"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>

              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                onChange={(event) => updateZoom(Number(event.target.value))}
                disabled={isSubmitting || !naturalSize}
                aria-label="Tingkat perbesaran foto"
                className="h-1.5 w-full cursor-pointer accent-[#0E4DA4]"
              />

              <button
                type="button"
                onClick={() => updateZoom(zoom + 0.15)}
                disabled={isSubmitting || zoom >= MAX_ZOOM}
                aria-label="Perbesar foto"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-ink-secondary transition-colors hover:bg-subtle hover:text-ink disabled:opacity-40"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-line bg-canvas/70 px-5 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex h-9 items-center rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-subtle hover:text-ink disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmClick}
            disabled={isSubmitting || !naturalSize}
            className="bdca-btn-primary inline-flex h-9 items-center rounded-lg px-4 text-xs font-bold disabled:opacity-60"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan Foto"}
          </button>
        </div>
      </div>
    </div>
  );
}
