// Animasi halus GSAP dimuat belakangan setelah halaman tampil.
// Default HTML/CSS tetap terlihat penuh jika pengguna memilih "kurangi gerakan" atau JS non-aktif.
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function initMotion() {
  if (prefersReducedMotion) return;

  const { gsap } = await import('gsap');

  // 1. Animasi simbol Hero: sinar muncul lebih dulu, lalu lengkungan terbentuk (<1,4 detik)
  const ray = document.querySelector<SVGElement>('[data-hero-ray]');
  const arch = document.querySelector<SVGGElement>('[data-hero-arch]');

  if (ray && arch) {
    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
    tl.from(ray, {
      scaleY: 0,
      transformOrigin: '50% 0%',
      opacity: 0,
      duration: 0.55,
      clearProps: 'transform,opacity',
    }).from(
      arch,
      {
        opacity: 0,
        y: 8,
        duration: 0.65,
        clearProps: 'transform,opacity',
      },
      '-=0.2'
    );
  }

  // 2. Transisi muncul halus saat elemen masuk viewport (compositor-only: opacity & translateY)
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!targets.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!visible.length) return;

      gsap.from(visible, {
        opacity: 0,
        y: 14,
        duration: 0.3,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      visible.forEach((el) => observer.unobserve(el));
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  );

  targets.forEach((el) => observer.observe(el));
}

if ('requestIdleCallback' in window) {
  window.requestIdleCallback(() => void initMotion(), { timeout: 600 });
} else {
  setTimeout(() => void initMotion(), 60);
}
