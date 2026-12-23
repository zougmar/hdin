'use client';

export default function PageHero({ title, subtitle, image }) {
  return (
    <section className="relative flex min-h-[46vh] items-end overflow-hidden bg-ink-950 pt-20">
      {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-ink-950/55" />
      <div className="container-luxe relative z-10 pb-14 pt-24 text-white">
        <h1 className="font-display text-5xl md:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-sand-100">{subtitle}</p>}
      </div>
    </section>
  );
}
