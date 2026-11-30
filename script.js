document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  const themeButton = document.querySelector('.theme-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile navigation
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  const navLinks = [...(nav?.querySelectorAll('a[href^="#"]') || [])];
  const navSections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  let clickedTarget = null;
  let scrollSettleTimer = null;

  const setActiveNav = id => {
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };

  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
    const targetId = link.getAttribute('href')?.slice(1);
    if (targetId && document.getElementById(targetId)) {
      clickedTarget = targetId;
      setActiveNav(targetId);
    }
  }));

  // While smooth scrolling after a click, keep the clicked item highlighted.
  // This prevents the highlight from stepping backwards through intermediate
  // sections when, for example, the visitor clicks Home from Contact.
  const finishClickedNavigation = () => {
    if (!clickedTarget) return;
    setActiveNav(clickedTarget);
    clickedTarget = null;
  };
  window.addEventListener('scroll', () => {
    if (clickedTarget) {
      window.clearTimeout(scrollSettleTimer);
      scrollSettleTimer = window.setTimeout(finishClickedNavigation, 180);
      return;
    }

    const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
    const activationLine = headerHeight + 90;
    let current = navSections[0];
    for (const section of navSections) {
      if (section.getBoundingClientRect().top <= activationLine) current = section;
      else break;
    }
    if (current) setActiveNav(current.id);
  }, { passive: true });

  window.addEventListener('scrollend', finishClickedNavigation);
  window.addEventListener('wheel', () => {
    if (!clickedTarget) return;
    clickedTarget = null;
    window.clearTimeout(scrollSettleTimer);
  }, { passive: true });
  window.addEventListener('touchstart', () => {
    if (!clickedTarget) return;
    clickedTarget = null;
    window.clearTimeout(scrollSettleTimer);
  }, { passive: true });

  // Accessible dark/light theme toggle with saved preference
  const setTheme = light => {
    body.classList.toggle('light-theme', light);
    themeButton?.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    themeButton?.setAttribute('aria-pressed', String(light));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#edf1fa' : '#070b1b');
    try { localStorage.setItem('kd-theme', light ? 'light' : 'dark'); } catch (_) {}
  };
  let savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('kd-theme') || 'dark'; } catch (_) {}
  setTheme(savedTheme === 'light');
  themeButton?.addEventListener('click', () => setTheme(!body.classList.contains('light-theme')));

  // Restore the original rotating role sequence from the earlier portfolio.
  const roleElement = document.getElementById('typed-role');
  const roleWords = ['web development', 'data analysis', 'graphic design', 'creative content'];
  let roleIndex = 0;
  if (roleElement && !reducedMotion) {
    window.setInterval(() => {
      roleIndex = (roleIndex + 1) % roleWords.length;
      roleElement.animate(
        [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 350, easing: 'ease-out' }
      );
      roleElement.textContent = roleWords[roleIndex];
    }, 3000);
  }

  // Generic independent slideshow controller. A slideshow starts rotating once
  // two or more real images have been placed inside its container.
  document.querySelectorAll('[data-slideshow]').forEach(container => {
    const slides = [...container.querySelectorAll('img')];
    if (slides.length < 2 || reducedMotion) return;
    let index = 0;
    window.setInterval(() => {
      slides[index].classList.remove('active');
      index = (index + 1) % slides.length;
      slides[index].classList.add('active');
    }, 3500);
  });

  // Low-opacity background motion for Home and About. Actual personal images
  // can be added later by setting data-backgrounds on each section.
  document.querySelectorAll('.section-backdrop').forEach(section => {
    let images = [];
    try { images = JSON.parse(section.dataset.backgrounds || '[]'); } catch (_) {}
    const layers = [...section.querySelectorAll('.backdrop-slide')];
    if (layers.length && !reducedMotion) {
      layers.forEach((layer, i) => { if (images[i]) layer.style.backgroundImage = `url("${images[i]}")`; });
      let index = 0;
      window.setInterval(() => {
        layers[index].classList.remove('active');
        index = (index + 1) % layers.length;
        layers[index].classList.add('active');
      }, 3500);
    }
  });

  // Copy individual short code examples
  document.querySelectorAll('.copy-code').forEach(button => {
    button.addEventListener('click', async () => {
      const code = button.closest('.code-sample')?.querySelector('code')?.innerText || '';
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = 'Copied';
        window.setTimeout(() => { button.textContent = 'Copy'; }, 1400);
      } catch (_) {
        button.textContent = 'Select code';
        window.setTimeout(() => { button.textContent = 'Copy'; }, 1400);
      }
    });
  });

  // Scroll reveal and back-to-top
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    document.querySelectorAll('.skill-showcase, .project-card, .interest-card, .about-copy, .about-photo').forEach(el => {
      el.classList.add('reveal-ready');
      observer.observe(el);
    });
  }
  const topButton = document.querySelector('.back-to-top');
  window.addEventListener('scroll', () => topButton?.classList.toggle('visible', window.scrollY > 450), { passive: true });
  topButton?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
});
