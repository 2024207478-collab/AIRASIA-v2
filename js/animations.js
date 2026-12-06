/* ==========================================================================
   AIRASIA ANIMATION & 3D INTERACTION ENGINE (animations.js)
   Uses    : GSAP 3 + ScrollTrigger (ui-ux-pro-max motion presets: expo.out
             hero entrance, restrained 16px power2.out scroll reveals,
             tabular counters, 3D tilt cards, and 3D flip boarding pass).
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initBoardingPassFlip();
  init3DTiltCards();
  initGSAPChoreography();
});

/* ---------- 1. 3D FLIP BOARDING PASS ---------- */
function initBoardingPassFlip() {
  const pass = document.getElementById('boarding-pass-3d');
  const flipBtn = document.getElementById('flip-pass-btn');
  if (!pass) return;

  function toggleFlip() {
    pass.classList.toggle('is-flipped');
  }

  pass.addEventListener('click', toggleFlip);
  pass.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleFlip();
    }
  });

  if (flipBtn) {
    flipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFlip();
    });
  }
}

/* ---------- 2. 3D PERSPECTIVE TILT CARDS ---------- */
function init3DTiltCards() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      if (document.body.classList.contains('reduce-motion') || document.body.classList.contains('text-only')) {
        return;
      }
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateY = x * 8;
      const rotateX = -y * 8;
      card.style.transform = `perspective(960px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(960px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/* ---------- 3. GSAP + SCROLLTRIGGER CHOREOGRAPHY ---------- */
function initGSAPChoreography() {
  if (typeof window.gsap === 'undefined') return;
  if (document.body.classList.contains('text-only') || document.body.classList.contains('reduce-motion')) return;

  if (typeof window.ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // A. Refined expo.out hero entrance on load
    const heroItems = document.querySelectorAll('[data-hero-anim]');
    if (heroItems.length) {
      gsap.from(heroItems, {
        y: 18,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'expo.out',
        clearProps: 'transform,opacity,visibility'
      });
    }

    // B. Restrained scroll reveals (16px fade-up per ui-ux-pro-max preset)
    const revealItems = document.querySelectorAll('[data-reveal]');
    if (revealItems.length && typeof window.ScrollTrigger !== 'undefined') {
      gsap.set(revealItems, { y: 18, autoAlpha: 0 });
      ScrollTrigger.batch(revealItems, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power2.out',
            clearProps: 'transform,opacity,visibility'
          });
        }
      });
    }

    // C. Animated stat counters
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const decimals = (el.dataset.count.split('.')[1] || '').length;
      const counterObj = { val: 0 };

      const anim = {
        val: target,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = Math.round(counterObj.val).toFixed(decimals) + suffix;
        },
        onComplete: () => {
          el.textContent = target.toFixed(decimals) + suffix;
        }
      };

      if (typeof window.ScrollTrigger !== 'undefined') {
        anim.scrollTrigger = {
          trigger: el,
          start: 'top 90%',
          once: true
        };
      }
      gsap.to(counterObj, anim);
    });
  });
}
