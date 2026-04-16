/* ═══════════════════════════════════════
   LET'S BURN — Premium JS v2.0
   ═══════════════════════════════════════ */

(function() {
  'use strict';

  // ─── CUSTOM CURSOR ──────────────────────
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  
  if (cursor && follower && window.matchMedia('(pointer: fine)').matches) {
    let mx = -100, my = -100, fx = -100, fy = -100;
    
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = mx + 'px';
      cursor.style.top = my + 'px';
    });

    function animateFollower() {
      fx += (mx - fx) * 0.14;
      fy += (my - fy) * 0.14;
      follower.style.left = fx + 'px';
      follower.style.top = fy + 'px';
      requestAnimationFrame(animateFollower);
    }
    animateFollower();

    document.querySelectorAll('a, button, .tcard, .tmini, .why-card, .prog-card, .coach-card').forEach(el => {
      el.addEventListener('mouseenter', () => {
        follower.style.width = '54px';
        follower.style.height = '54px';
        follower.style.opacity = '0.5';
      });
      el.addEventListener('mouseleave', () => {
        follower.style.width = '32px';
        follower.style.height = '32px';
        follower.style.opacity = '1';
      });
    });
  }

  // ─── NAVBAR SCROLL ──────────────────────
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    navbar.classList.toggle('scrolled', scrollY > 40);
    lastScroll = scrollY;
  }, { passive: true });

  // ─── MOBILE MENU ────────────────────────
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const closeMenu = document.getElementById('close-menu');

  function openMenu() {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenuFn() {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (hamburger) hamburger.addEventListener('click', openMenu);
  if (closeMenu) closeMenu.addEventListener('click', closeMenuFn);
  document.querySelectorAll('.mm-link').forEach(link => {
    link.addEventListener('click', closeMenuFn);
  });
  mobileMenu && mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMenuFn();
  });

  // ─── SCROLL REVEAL ──────────────────────
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  document.querySelectorAll('.fade-up').forEach(el => revealObserver.observe(el));

  // ─── COUNT UP ANIMATION ─────────────────
  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

  function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    const duration = 2000;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const value = Math.floor(easeOutQuart(progress) * target);
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.count-up').forEach(el => countObserver.observe(el));

  // ─── TESTIMONIAL SLIDER ─────────────────
  const track = document.getElementById('testiTrack');
  const dots = document.querySelectorAll('.testi-dot');
  const prevBtn = document.getElementById('prevTestiBtn');
  const nextBtn = document.getElementById('nextTestiBtn');
  
  if (!track) return;

  const cards = track.querySelectorAll('.testi-card');
  const total = cards.length;
  let current = 0;
  let autoTimer;

  function getVisibleCount() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function getMaxIndex() {
    return Math.max(0, total - getVisibleCount());
  }

  function getCardWidth() {
    const card = cards[0];
    if (!card) return 0;
    const gapStr = getComputedStyle(track).gap;
    const gap = parseFloat(gapStr) || 24;
    return card.offsetWidth + gap;
  }

  function goTo(index) {
    const max = getMaxIndex();
    current = Math.max(0, Math.min(index, max));
    track.style.transform = `translateX(-${current * getCardWidth()}px)`;

    // Update dots (only show 4 for simplicity)
    const dotMax = Math.min(4, total);
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === (current % dotMax));
    });
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => {
      const nextIdx = current >= getMaxIndex() ? 0 : current + 1;
      goTo(nextIdx);
    }, 5500);
  }
  function stopAuto() { clearInterval(autoTimer); }

  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startAuto(); });
  });

  // Touch swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goTo(current + 1) : goTo(current - 1);
      startAuto();
    }
  });

  window.addEventListener('resize', () => goTo(current));
  startAuto();

  // ─── SMOOTH ANCHOR SCROLL ───────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ─── PARALLAX HERO ──────────────────────
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight) {
        heroImg.style.transform = `translateY(${scrollY * 0.25}px)`;
      }
    }, { passive: true });
  }

  // ─── IMAGE HOVER PARALLAX ───────────────
  document.querySelectorAll('.tcard, .coach-card, .why-photo-wrap').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 3}deg) rotateX(${y * -3}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ─── NAV ACTIVE LINK ────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(section => sectionObserver.observe(section));

  // ─── TICKER PAUSE ON HOVER ──────────────
  const tickerTrack = document.querySelector('.ticker-track');
  if (tickerTrack) {
    tickerTrack.addEventListener('mouseenter', () => {
      tickerTrack.style.animationPlayState = 'paused';
    });
    tickerTrack.addEventListener('mouseleave', () => {
      tickerTrack.style.animationPlayState = 'running';
    });
  }

  // ─── BEFORE/AFTER REVEAL EFFECT ─────────
  document.querySelectorAll('.tcard').forEach(card => {
    const afterImg = card.querySelector('.tcard-img-after');
    if (!afterImg) return;
    // Start revealed; subtle effect only
    card.addEventListener('mouseenter', () => {
      afterImg.style.filter = 'brightness(1.15) saturate(1.2)';
    });
    card.addEventListener('mouseleave', () => {
      afterImg.style.filter = '';
    });
  });

  console.log("🔥 Let's Burn — Premium v2.0 loaded");

})();
