'use client';

export default function GuestAvatar({ name, photo, size = 44 }) {
  const initials = String(name || 'G')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  if (photo?.url || typeof photo === 'string') {
    const src = typeof photo === 'string' ? photo : photo.url;
    return (
      <img
        src={src}
        alt={name || 'Guest'}
        width={size}
        height={size}
        className="rounded-full object-cover ring-2 ring-gold-400/40"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="flex items-center justify-center rounded-full bg-ink-900 text-xs font-semibold text-gold-400 ring-2 ring-gold-400/30"
      style={{ width: size, height: size }}
    >
      {initials || 'G'}
    </div>
  );
}
