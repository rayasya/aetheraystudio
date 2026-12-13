// Interaksi & animasi GSAP (dimuat setelah render awal).
// Seluruh interaksi tetap bekerja dan konten tetap terlihat penuh pada prefers-reduced-motion: reduce.

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = window.matchMedia('(pointer: fine)').matches;

function initInteractions() {
  // 1. Akordeon interaktif pada 03 // LAYANAN (satu baris terbuka dalam satu waktu)
  const serviceRows = Array.from(document.querySelectorAll<HTMLElement>('[data-service-row]'));
  serviceRows.forEach((row) => {
    const trigger = row.querySelector<HTMLButtonElement>('[data-service-trigger]');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = row.dataset.open === 'true';
      serviceRows.forEach((other) => {
        other.dataset.open = 'false';
        other.querySelector('[data-service-trigger]')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        row.dataset.open = 'true';
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 2. Stepper interaktif pada 04 // CARA KERJA (rel progres + keluaran tiap fase)
  const stepButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-process-step]'));
  const railFill = document.querySelector<HTMLElement>('[data-process-rail]');
  const delivTag = document.querySelector<HTMLElement>('[data-deliverable-tag]');
  const delivText = document.querySelector<HTMLElement>('[data-deliverable-text]');

  const activateStep = (btn: HTMLButtonElement) => {
    const idx = Number(btn.dataset.processStep || '1');
    stepButtons.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    if (railFill) railFill.style.transform = `scaleX(${idx / stepButtons.length})`;
    if (delivTag && btn.dataset.processTitle) {
      delivTag.textContent = `HASIL ${btn.dataset.processTitle}`;
    }
    if (delivText && btn.dataset.processDeliverable) {
      delivText.textContent = btn.dataset.processDeliverable;
    }
  };

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => activateStep(btn));
  });

  // 3. Pemilih topik WhatsApp cepat di 06 // MULAI PROYEK ANDA
  const picker = document.querySelector<HTMLElement>('[data-topic-picker]');
  const closingCta = document.querySelector<HTMLAnchorElement>('[data-closing-wa]');
  const preview = document.querySelector<HTMLElement>('[data-topic-preview]');

  if (picker && closingCta) {
    const waNum = picker.dataset.waNumber || '';
    const defaultHref = closingCta.dataset.defaultHref || closingCta.href;
    const pills = Array.from(picker.querySelectorAll<HTMLButtonElement>('[data-topic-pill]'));

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const wasActive = pill.getAttribute('aria-pressed') === 'true';
        pills.forEach((p) => p.setAttribute('aria-pressed', 'false'));

        if (wasActive) {
          closingCta.href = defaultHref;
          if (preview) {
            preview.textContent = 'Pesan awal: konsultasi umum mengenai website/sistem usaha Anda.';
          }
          return;
        }

        pill.setAttribute('aria-pressed', 'true');
        const msg = pill.dataset.topicMsg || '';
        const label = pill.dataset.topicLabel || '';
        closingCta.href = `https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`;
        if (preview) {
          preview.textContent = `Topik dipilih: ${label} — pesan WhatsApp otomatis disesuaikan.`;
        }
      });
    });
  }

  // 4. Pelacak seksi aktif & garis progres gulir di header sticky
  const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const sectionLabel = document.querySelector<HTMLElement>('[data-section-label]');
  const sections = Array.from(document.querySelectorAll<HTMLElement>('section[data-section]'));
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));

  let ticking = false;
  const updateScrollBar = () => {
    ticking = false;
    if (!progressBar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollBar);
      }
    },
    { passive: true }
  );
  updateScrollBar();

  if (sections.length && 'IntersectionObserver' in window) {
    const secObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const sec = visible.target as HTMLElement;
        if (sectionLabel && sec.dataset.section) {
          sectionLabel.textContent = sec.dataset.section;
        }
        navLinks.forEach((link) => {
          const isMatch = link.dataset.navLink === sec.id;
          link.setAttribute('aria-current', isMatch ? 'true' : 'false');
        });
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
    );
    sections.forEach((s) => secObserver.observe(s));
  }
}

async function initMotion() {
  if (prefersReducedMotion) return;

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  // 1. Animasi logo Hero: sinar muncul dulu dari atas, lalu 4 lengkungan & swoosh terbentuk (<1,5 detik)
  const ray = document.querySelector<SVGElement>('[data-hero-ray]');
  const logoParts = Array.from(document.querySelectorAll<SVGPathElement>('[data-logo-part]'));
  const drawPaths = Array.from(document.querySelectorAll<SVGGeometryElement>('[data-draw-path]'));
  const heroStagger = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-stagger]'));
  const heroCrosses = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-cross]'));

  drawPaths.forEach((p) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
  });

  const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

  if (ray) {
    tl.from(ray, {
      scaleY: 0,
      transformOrigin: '50% 0%',
      opacity: 0,
      duration: 0.48,
      clearProps: 'transform,opacity',
    });
  }

  if (logoParts.length) {
    tl.from(
      logoParts,
      {
        opacity: 0,
        y: 8,
        duration: 0.55,
        stagger: 0.08,
        clearProps: 'transform,opacity',
      },
      '-=0.18'
    );
  }

  if (drawPaths.length) {
    tl.to(
      drawPaths,
      {
        strokeDashoffset: 0,
        duration: 0.75,
        stagger: 0.07,
        clearProps: 'strokeDashoffset,strokeDasharray',
      },
      '-=0.45'
    );
  }

  if (heroCrosses.length) {
    tl.from(heroCrosses, { rotation: 45, opacity: 0, duration: 0.45, stagger: 0.05, clearProps: 'transform,opacity' }, 0.1);
  }

  if (heroStagger.length) {
    tl.from(
      heroStagger,
      {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        clearProps: 'transform,opacity',
      },
      0.1
    );
  }

  // 2. Kedalaman 2-lapis halus saat kursor bergerak di Hero (simbol depan & kisi belakang)
  const heroStage = document.querySelector<HTMLElement>('[data-hero-stage]');
  const heroCage = document.querySelector<SVGGElement>('[data-hero-cage]');
  const heroMark = document.querySelector<SVGGElement>('[data-hero-mark]');
  if (isFinePointer && heroStage && heroCage && heroMark) {
    const cageX = gsap.quickTo(heroCage, 'x', { duration: 0.5, ease: 'power2.out' });
    const cageY = gsap.quickTo(heroCage, 'y', { duration: 0.5, ease: 'power2.out' });
    const markX = gsap.quickTo(heroMark, 'x', { duration: 0.4, ease: 'power2.out' });
    const markY = gsap.quickTo(heroMark, 'y', { duration: 0.4, ease: 'power2.out' });

    heroStage.addEventListener('pointermove', (e) => {
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      cageX(nx * 6);
      cageY(ny * 5);
      markX(nx * 14);
      markY(ny * 10);
    });

    heroStage.addEventListener('pointerleave', () => {
      cageX(0);
      cageY(0);
      markX(0);
      markY(0);
    });
  }

  // 3. Animasi masuk garis spesifikasi (spec-bar) & kartu/baris saat digulir
  document.querySelectorAll<HTMLElement>('section:not(#hero)').forEach((section) => {
    const specBar = section.querySelector<HTMLElement>('[data-spec-bar]');
    if (specBar) {
      gsap.from(specBar, {
        opacity: 0,
        y: 10,
        duration: 0.35,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: section, start: 'top 85%', once: true },
      });
    }

    const items = Array.from(section.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (items.length) {
      gsap.from(items, {
        opacity: 0,
        y: 18,
        duration: 0.4,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: section, start: 'top 80%', once: true },
      });
    }
  });
}

// Jalankan interaksi langsung agar tombol segera responsif; muat GSAP di idle
initInteractions();
if ('requestIdleCallback' in window) {
  window.requestIdleCallback(() => void initMotion(), { timeout: 400 });
} else {
  setTimeout(() => void initMotion(), 40);
}
