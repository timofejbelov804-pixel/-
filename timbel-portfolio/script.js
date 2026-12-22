/**
 * Портфолио timbel — небольшие интерактивные детали
 */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  // --- Шапка: фон при прокрутке ---
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  };

  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // --- Мобильное меню ---
  const closeMenu = () => {
    if (!menuToggle || !navLinks) return;
    menuToggle.classList.remove('is-open');
    navLinks.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('menu-open');
  };

  const openMenu = () => {
    if (!menuToggle || !navLinks) return;
    menuToggle.classList.add('is-open');
    navLinks.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('menu-open');
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.classList.contains('is-open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Закрывать меню при клике на ссылку
    navLinks.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Закрывать по Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    // Закрывать при клике вне меню
    document.addEventListener('click', (e) => {
      const isOpen = menuToggle.classList.contains('is-open');
      if (!isOpen) return;
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (header && !header.contains(target)) {
        closeMenu();
      }
    });

    // Сброс при переходе на десктоп
    window.addEventListener('resize', () => {
      if (window.innerWidth > 720) {
        closeMenu();
      }
    });
  }

  // --- Плавная прокрутка с учётом фиксированной шапки ---
  const getHeaderOffset = () => (header ? header.offsetHeight + 16 : 80);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: 'smooth'
      });

      // Обновить hash без резкого прыжка
      history.pushState(null, '', href);
    });
  });

  // --- Появление элементов hero при загрузке ---
  const heroItems = Array.from(document.querySelectorAll('.hero-animate'));
  const revealHero = () => {
    heroItems.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add('is-visible');
      }, 120 + index * 120);
    });
  };

  // --- Появление секций при скролле ---
  const revealTargets = [
    ...document.querySelectorAll('.about-layout > *'),
    ...document.querySelectorAll('.service-card'),
    ...document.querySelectorAll('.project-card'),
    ...document.querySelectorAll('.cta-card')
  ];

  revealTargets.forEach((el) => el.classList.add('reveal'));

  const showAllReveals = () => {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  };

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (prefersReduced.matches) {
    heroItems.forEach((el) => el.classList.add('is-visible'));
    showAllReveals();
  } else {
    // Запуск hero-анимации
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', revealHero);
    } else {
      // Небольшая задержка, чтобы переходы сработали
      requestAnimationFrame(revealHero);
    }

    // IntersectionObserver для секций
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -40px 0px'
        }
      );

      revealTargets.forEach((el) => observer.observe(el));
    } else {
      showAllReveals();
    }
  }
})();
