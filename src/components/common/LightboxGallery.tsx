import React, { useEffect, useState } from 'react';
import { KpmPhoto } from '../../types';

interface LightboxGalleryProps {
  photos: KpmPhoto[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  kpmName?: string;
}

export const LightboxGallery: React.FC<LightboxGalleryProps> = ({
  photos,
  initialIndex,
  isOpen,
  onClose,
  kpmName,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setIndex(initialIndex);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setIndex((prev) => (prev + 1) % photos.length);
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      if (e.key === 'ArrowLeft') {
        setIndex((prev) => (prev - 1 + photos.length) % photos.length);
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
      if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)));
      if (e.key === '-') {
        setZoom((z) => {
          const next = Math.max(1, +(z - 0.5).toFixed(1));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, photos.length]);

  if (!isOpen || photos.length === 0) return null;

  const current = photos[index] ?? photos[0];

  const handleZoomIn = () => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)));
  const handleZoomOut = () =>
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.5).toFixed(1));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col justify-between p-3 sm:p-6 animate-fade-up"
      role="dialog"
      aria-modal="true"
      aria-label="Inspeksi Foto Kondisi Rumah"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-white">
        <div>
          <p className="text-xs font-mono text-secondary-container uppercase tracking-wider">
            Inspeksi Bukti Visual • {index + 1} / {photos.length}
          </p>
          <h3 className="font-display font-bold text-base sm:text-lg">
            {current.label} {kpmName ? `— ${kpmName}` : ''}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1}
            aria-label="Perkecil Gambar"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 transition"
          >
            <span className="material-symbols-outlined text-[20px]">zoom_out</span>
          </button>
          <span className="px-2.5 py-1 rounded-lg bg-white/10 font-mono text-xs font-semibold min-w-[54px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 3}
            aria-label="Perbesar Gambar"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 transition"
          >
            <span className="material-symbols-outlined text-[20px]">zoom_in</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset Zoom"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
          >
            <span className="material-symbols-outlined text-[18px]">restart_alt</span>
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Lightbox"
            className="p-2 rounded-xl bg-red-500/80 hover:bg-red-500 text-white transition ml-1"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      </div>

      {/* Center Image Stage */}
      <div className="relative flex-1 my-3 flex items-center justify-center overflow-hidden rounded-2xl bg-slate-900/70 border border-white/10">
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex((prev) => (prev - 1 + photos.length) % photos.length);
              handleReset();
            }}
            aria-label="Foto Sebelumnya"
            className="absolute left-2 sm:left-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 transition"
          >
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
        )}

        <div
          className={`w-full h-full flex items-center justify-center overflow-hidden select-none ${
            zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
          }`}
          onClick={() => {
            if (zoom === 1) handleZoomIn();
          }}
          onMouseDown={(e) => {
            if (zoom <= 1) return;
            setDragging(true);
            setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
          }}
          onMouseMove={(e) => {
            if (!dragging || zoom <= 1) return;
            setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
          }}
          onMouseUp={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
        >
          <img
            src={current.url}
            alt={current.label}
            draggable={false}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transition: dragging ? 'none' : 'transform 0.2s ease-out',
            }}
            className="max-h-[65vh] max-w-full object-contain rounded-lg shadow-2xl"
          />
        </div>

        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setIndex((prev) => (prev + 1) % photos.length);
              handleReset();
            }}
            aria-label="Foto Berikutnya"
            className="absolute right-2 sm:right-4 z-10 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 transition"
          >
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        )}

        {/* Metadata overlay */}
        <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md bg-black/75 backdrop-blur-md text-white rounded-xl p-3 border border-white/15">
          <p className="text-xs font-medium leading-relaxed">{current.caption}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-300">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              {current.timestamp}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">location_on</span>
              {current.gps}
            </span>
          </div>
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => {
              setIndex(idx);
              handleReset();
            }}
            className={`relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition ${
              idx === index ? 'border-secondary-container ring-2 ring-secondary-container/50' : 'border-white/20 opacity-60 hover:opacity-100'
            }`}
          >
            <img src={photo.url} alt={photo.label} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};
