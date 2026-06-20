/* ================================================================
   SARANSH SINHA — PORTFOLIO JAVASCRIPT
   Redesigned for: 3D Space and Quantum Computing Aesthetics
   Handles: Accretion Disk Canvas, observers, counters, form logic, etc.
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ─────────────────────────────────────────────────────────────
  // PAGE-WIDE BACKGROUND STARFIELD CANVAS
  // ─────────────────────────────────────────────────────────────
  const spaceCanvas = document.getElementById('space-canvas');
  if (spaceCanvas) {
    const sCtx = spaceCanvas.getContext('2d');
    let backgroundStars = [];
    let starAnimFrameId;

    function resizeSpaceCanvas() {
      spaceCanvas.width = window.innerWidth;
      spaceCanvas.height = window.innerHeight;
    }

    function initBackgroundStars() {
      backgroundStars = [];
      const count = Math.min(Math.floor((spaceCanvas.width * spaceCanvas.height) / 7500), 200);
      for (let i = 0; i < count; i++) {
        backgroundStars.push({
          x: Math.random() * spaceCanvas.width,
          y: Math.random() * spaceCanvas.height,
          size: Math.random() * 1.3 + 0.3,
          alpha: Math.random(),
          twinkleSpeed: 0.003 + Math.random() * 0.008,
          twinkleDirection: Math.random() > 0.5 ? 1 : -1
        });
      }
    }

    function drawBackgroundStars() {
      sCtx.clearRect(0, 0, spaceCanvas.width, spaceCanvas.height);
      
      backgroundStars.forEach(s => {
        s.alpha += s.twinkleSpeed * s.twinkleDirection;
        if (s.alpha >= 0.9) {
          s.alpha = 0.9;
          s.twinkleDirection = -1;
        } else if (s.alpha <= 0.1) {
          s.alpha = 0.1;
          s.twinkleDirection = 1;
        }
        sCtx.beginPath();
        sCtx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        sCtx.fillStyle = `rgba(244, 246, 250, ${s.alpha})`;
        sCtx.fill();
      });

      starAnimFrameId = requestAnimationFrame(drawBackgroundStars);
    }

    resizeSpaceCanvas();
    initBackgroundStars();
    drawBackgroundStars();

    window.addEventListener('resize', () => {
      resizeSpaceCanvas();
      initBackgroundStars();
    });
  }

  // ─────────────────────────────────────────────────────────────
  // LOADING SCREEN
  // ─────────────────────────────────────────────────────────────
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (loader) loader.classList.add('hidden');
      setTimeout(() => {
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) submitBtn.classList.add('pulse-once');
      }, 1200);
    }, 1800);
  });

  // ─────────────────────────────────────────────────────────────
  // 3D BLACK HOLE CANVAS SIMULATION
  // ─────────────────────────────────────────────────────────────
  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let diskParticles = [];
    let mouse = { x: null, y: null, active: false };
    let singularityX, singularityY, targetSingularityX, targetSingularityY;
    let animFrameId;

    const G = 400; // Gravitational constant
    const eventHorizon = 35; // Singularity radius
    const diskTilt = -0.22; // Ellipse tilt factor in radians

    function resizeCanvas() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      
      // Initial singularity placement
      const isDesktop = window.innerWidth > 1024;
      targetSingularityX = isDesktop ? canvas.width * 0.72 : canvas.width * 0.5;
      targetSingularityY = canvas.height * 0.5;
      
      if (singularityX === undefined) {
        singularityX = targetSingularityX;
        singularityY = targetSingularityY;
      }
    }

    // Accretion disk particles init (initStars removed to use global starfield)

    // Accretion disk particles
    function initDiskParticles() {
      diskParticles = [];
      const count = 280;
      for (let i = 0; i < count; i++) {
        // Distribute particles with Keplerian density profile (denser near center)
        const r = Math.pow(Math.random(), 2) * 260 + 55;
        const angle = Math.random() * Math.PI * 2;
        const size = Math.random() * 1.6 + 0.6;
        
        // Colors: cyan, purple, starlight white
        let colorType = Math.random();
        let color = 'rgba(0, 240, 255, '; // Cyan
        if (colorType > 0.7) {
          color = 'rgba(188, 52, 250, '; // Purple
        } else if (colorType > 0.9) {
          color = 'rgba(244, 246, 250, '; // White
        }

        diskParticles.push({
          r: r,
          angle: angle,
          size: size,
          color: color,
          alpha: Math.random() * 0.8 + 0.2,
          spiralSpeed: 0.08 + Math.random() * 0.12
        });
      }
    }

    function drawBlackHole() {
      // 1. Clear background (transparent to show global starfield)
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 2. Smooth center position tracking mouse gravity
      const isHeroVisible = window.scrollY < window.innerHeight;
      if (mouse.active && isHeroVisible) {
        // Smoothly follow the cursor coordinates directly
        singularityX += (mouse.x - singularityX) * 0.05;
        singularityY += (mouse.y - singularityY) * 0.05;
      } else {
        // Smoothly return to the default aesthetic position
        singularityX += (targetSingularityX - singularityX) * 0.05;
        singularityY += (targetSingularityY - singularityY) * 0.05;
      }

      // 4. Update and sort disk particles by depth (Z-ordering)
      // sin(angle) < 0 is in the back (top of disk), sin(angle) >= 0 is in the front (bottom of disk)
      diskParticles.forEach(p => {
        // Angular speed proportional to r^(-1.5) (Keplerian orbits)
        const angularVelocity = Math.sqrt(G / (p.r * p.r * p.r));
        p.angle += angularVelocity;

        // Spiral in toward singularity
        p.r -= p.spiralSpeed;

        // Respawn when swallowed by event horizon
        if (p.r <= eventHorizon) {
          p.r = Math.random() * 80 + 240; // Respawn at outer edge
          p.angle = Math.random() * Math.PI * 2;
          p.alpha = Math.random() * 0.8 + 0.2;
        }
      });

      // Split particles into rear and front halves
      const rearParticles = [];
      const frontParticles = [];

      diskParticles.forEach(p => {
        const sinVal = Math.sin(p.angle);
        if (sinVal < 0) {
          rearParticles.push(p);
        } else {
          frontParticles.push(p);
        }
      });

      // Helper to render particles with 3D projection tilt
      function renderParticle(p) {
        // Orbit math with perspective tilt
        const cosAngle = Math.cos(p.angle);
        const sinAngle = Math.sin(p.angle);
        
        // Tilt projection: compressed vertical axis
        const x = singularityX + p.r * cosAngle;
        const y = singularityY + p.r * sinAngle * 0.28 + (p.r * cosAngle * diskTilt);

        // Alpha fade near event horizon and at outer edges
        let currentAlpha = p.alpha;
        if (p.r < 80) {
          currentAlpha *= (p.r - eventHorizon) / (80 - eventHorizon); // Fade out near horizon
        }

        ctx.beginPath();
        ctx.arc(x, y, p.size * (0.85 + sinAngle * 0.15), 0, Math.PI * 2);
        ctx.fillStyle = p.color + currentAlpha + ')';
        ctx.fill();

        // Subtle lensing arc effect for particles directly behind the singularity
        if (sinAngle < -0.9 && Math.abs(cosAngle) < 0.2) {
          ctx.beginPath();
          ctx.arc(x, singularityY - eventHorizon * 0.6, p.size * 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 240, 255, ${currentAlpha * 0.6})`;
          ctx.fill();
        }
      }

      // 5. Draw rear particles
      rearParticles.forEach(renderParticle);

      // 6. Draw central singularity & gravitational lensing glow (Einstein ring aura)
      // Outer gravity lensing glow
      const outerGlow = ctx.createRadialGradient(singularityX, singularityY, eventHorizon, singularityX, singularityY, eventHorizon * 2.8);
      outerGlow.addColorStop(0, 'rgba(0, 240, 255, 0.45)');
      outerGlow.addColorStop(0.2, 'rgba(188, 52, 250, 0.25)');
      outerGlow.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(singularityX, singularityY, eventHorizon * 2.8, 0, Math.PI * 2);
      ctx.fillStyle = outerGlow;
      ctx.fill();

      // Sharp relativistic accretion boundary ring
      ctx.beginPath();
      ctx.arc(singularityX, singularityY, eventHorizon + 2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#00f0ff';
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow

      // Central black singularity core
      ctx.beginPath();
      ctx.arc(singularityX, singularityY, eventHorizon, 0, Math.PI * 2);
      ctx.fillStyle = '#020204';
      ctx.fill();

      // 7. Draw front particles (occluding the black hole)
      frontParticles.forEach(renderParticle);

      animFrameId = requestAnimationFrame(drawBlackHole);
    }

    // Set up events
    resizeCanvas();
    initDiskParticles();
    drawBlackHole();

    window.addEventListener('resize', () => {
      resizeCanvas();
    });

    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });

    window.addEventListener('mouseleave', () => {
      mouse.active = false;
    });
  }

  // ─────────────────────────────────────────────────────────────
  // NAVIGATION — Scroll Effects
  // ─────────────────────────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');

  function updateNav() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollY / docHeight) * 100;

    // Scroll progress bar
    if (scrollProgress) {
      scrollProgress.style.width = scrollPercent + '%';
    }

    // Navbar background on scroll
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 50);
    }

    // Back to top visibility
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 400);
    }

    // Active nav link
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 130;
      if (scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateNav, { passive: true });

  // Back to top click
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ─────────────────────────────────────────────────────────────
  // MOBILE NAVIGATION
  // ─────────────────────────────────────────────────────────────
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinksContainer = document.getElementById('navLinks');
  const navOverlay = document.getElementById('navOverlay');

  function toggleMobileNav() {
    mobileToggle.classList.toggle('open');
    navLinksContainer.classList.toggle('open');
    navOverlay.classList.toggle('active');
    document.body.style.overflow = navLinksContainer.classList.contains('open') ? 'hidden' : '';
  }

  if (mobileToggle) {
    mobileToggle.addEventListener('click', toggleMobileNav);
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', toggleMobileNav);
  }

  // Close mobile nav on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinksContainer.classList.contains('open')) {
        toggleMobileNav();
      }
    });
  });

  // ─────────────────────────────────────────────────────────────
  // INTERSECTION OBSERVER — Scroll Animations
  // ─────────────────────────────────────────────────────────────
  const observerOptions = {
    threshold: 0.05,
    rootMargin: '0px 0px 0px 0px'
  };

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        scrollObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    scrollObserver.observe(el);
  });

  // ─────────────────────────────────────────────────────────────
  // PROJECT CARDS — Specific Observer for cascading animations
  // ─────────────────────────────────────────────────────────────
  const projectObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-visible');
        projectObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.project-card[data-animate="project"]').forEach(card => {
    projectObserver.observe(card);
  });

  // ─────────────────────────────────────────────────────────────
  // SKILL BARS — Reset and animate skills panel
  // ─────────────────────────────────────────────────────────────
  function animatePanelSkills(panel) {
    const bars = panel.querySelectorAll('.skill-bar-fill');
    const percents = panel.querySelectorAll('.skill-percent');

    bars.forEach(bar => {
      // First reset to 0
      bar.style.transition = 'none';
      bar.style.width = '0%';
      // Force reflow
      bar.offsetHeight;
      
      // Re-enable transition and set to target width
      bar.style.transition = 'width 1s cubic-bezier(0.4, 0, 0.2, 1)';
      const targetWidth = bar.getAttribute('data-width');
      setTimeout(() => {
        bar.style.width = targetWidth + '%';
      }, 50);
    });

    percents.forEach(percentEl => {
      const target = parseInt(percentEl.getAttribute('data-target'));
      animateCounter(percentEl, 0, target, 1000, '%');
    });
  }

  // Skills Tab Switching Logic
  const tabButtons = document.querySelectorAll('.skills-tab-btn');
  const skillPanels = document.querySelectorAll('.skills-panel');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) return;

      const targetCategory = btn.getAttribute('data-target');
      const targetPanel = document.getElementById(`panel-${targetCategory}`);

      if (targetPanel) {
        // Deactivate active tab & panel
        tabButtons.forEach(b => b.classList.remove('active'));
        skillPanels.forEach(p => {
          p.classList.remove('active');
          p.classList.add('hidden');
        });

        // Activate new tab & panel
        btn.classList.add('active');
        targetPanel.classList.remove('hidden');
        targetPanel.classList.add('active');

        // Trigger animation
        animatePanelSkills(targetPanel);
      }
    });
  });

  // Observe skills section to animate the active panel when scrolled into view
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    const skillsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const activePanel = skillsSection.querySelector('.skills-panel.active');
          if (activePanel) {
            animatePanelSkills(activePanel);
          }
          skillsObserver.unobserve(skillsSection);
        }
      });
    }, { threshold: 0.15 });
    
    skillsObserver.observe(skillsSection);
  }

  // ─────────────────────────────────────────────────────────────
  // STAT COUNTERS — Count up animation
  // ─────────────────────────────────────────────────────────────
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = parseInt(counter.getAttribute('data-target'));
        animateCounter(counter, 0, target, 1200, '');
        counterObserver.unobserve(counter);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.counter').forEach(counter => {
    counterObserver.observe(counter);
  });

  function animateCounter(el, start, end, duration, suffix) {
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out curve
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (end - start) * eased);

      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // ─────────────────────────────────────────────────────────────
  // CERTIFICATION CARDS — Mouse-follow tilt
  // ─────────────────────────────────────────────────────────────
  const certCards = document.querySelectorAll('.cert-card');

  certCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(600px) rotateX(0) rotateY(0)';
    });
  });

  // ─────────────────────────────────────────────────────────────
  // CONTACT FORM — Underline drawing animation on scroll
  // ─────────────────────────────────────────────────────────────
  const contactFormCard = document.querySelector('.contact-form-card');
  if (contactFormCard) {
    const formObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const underlines = entry.target.querySelectorAll('.form-underline');
          underlines.forEach((line, i) => {
            setTimeout(() => {
              line.style.width = '100%';
              setTimeout(() => {
                line.style.width = '0';
              }, 600);
            }, i * 300);
          });

          formObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    formObserver.observe(contactFormCard);
  }

  // ─────────────────────────────────────────────────────────────
  // FORM SUBMIT — Handle form submission
  // ─────────────────────────────────────────────────────────────
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      const btn = document.getElementById('submitBtn');
      btn.textContent = 'Sending Message...';
      btn.style.opacity = '0.7';
    });
  }

  // ─────────────────────────────────────────────────────────────
  // VIEW WORK BUTTONS — Staggered reveal
  // ─────────────────────────────────────────────────────────────
  const viewBtns = document.querySelectorAll('.view-work-btn');
  const viewBtnObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        viewBtnObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  viewBtns.forEach(btn => viewBtnObserver.observe(btn));

  // ─────────────────────────────────────────────────────────────
  // SMOOTH SCROLL — For anchor links
  // ─────────────────────────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offset = 80; // Navbar height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ─────────────────────────────────────────────────────────────
  // INITIAL NAV STATE
  // ─────────────────────────────────────────────────────────────
  updateNav();

});
