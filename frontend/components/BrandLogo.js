'use client';

export default function BrandLogo({ src, name = 'Golden Desert Travels', size = 44, showName = true, stacked = false, light = true, compact = false }) {
  const url = src || '/logo.jpg';

  return (
    <span className={`flex items-center gap-3 ${stacked ? 'flex-col text-center' : ''}`}>
      <img
        src={url}
        alt={name}
        className="rounded-full object-cover shadow-[0_8px_20px_rgba(20,14,10,0.18)] ring-1 ring-gold-400/50"
        style={{ width: size, height: size }}
      />
      {showName && (
        <span className={`font-display leading-tight tracking-wide ${light ? 'text-cream' : 'text-ink-900'} ${stacked ? 'text-3xl' : compact ? 'text-base' : 'text-xl md:text-2xl'}`}>
          {name}
        </span>
      )}
    </span>
  );
}
