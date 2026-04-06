document.addEventListener("DOMContentLoaded", function () {
  /* =====================================================
     1. NAVBAR SCROLL + ACTIVE SPY
  ===================================================== */
  const navbar = document.getElementById("navbar");
  const navLinks = document.querySelectorAll(".nav-menu a");
  const sections = document.querySelectorAll('section[id], div[id="nilai-bar"]');

  function initNavbar() {
    const btt = document.getElementById("backToTop");

    window.addEventListener(
      "scroll",
      function () {
        if (window.scrollY > 50) {
          navbar.classList.add("scrolled");
        } else {
          navbar.classList.remove("scrolled");
        }
        // Back to top visibility
        if (window.scrollY > 400) {
          btt.classList.add("visible");
        } else {
          btt.classList.remove("visible");
        }
        updateActiveLink();
      },
      { passive: true },
    );

    btt.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function updateActiveLink() {
    let current = "";
    document.querySelectorAll("section[id]").forEach((sec) => {
      const secTop = sec.offsetTop - 140;
      if (window.scrollY >= secTop) current = sec.getAttribute("id");
    });
    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === "#" + current) link.classList.add("active");
    });
  }

  /* =====================================================
     2. HAMBURGER MENU
  ===================================================== */
  function initHamburger() {
    const toggle = document.getElementById("navToggle");
    const navMenu = document.getElementById("navMenu");

    toggle.addEventListener("click", function () {
      toggle.classList.toggle("open");
      navMenu.classList.toggle("open");
    });
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", function () {
        toggle.classList.remove("open");
        navMenu.classList.remove("open");
      });
    });
  }

  /* =====================================================
     3. HERO SLIDER
  ===================================================== */
  function initHeroSlider() {
    const slides = document.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".hero-dot");
    let current = 0;
    let interval;

    function goTo(idx) {
      slides[current].classList.remove("active");
      dots[current].classList.remove("active");
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add("active");
      dots[current].classList.add("active");
    }

    function startInterval() {
      interval = setInterval(() => goTo(current + 1), 4500);
    }
    function resetInterval() {
      clearInterval(interval);
      startInterval();
    }

    document.getElementById("heroNext").addEventListener("click", () => {
      goTo(current + 1);
      resetInterval();
    });
    document.getElementById("heroPrev").addEventListener("click", () => {
      goTo(current - 1);
      resetInterval();
    });
    dots.forEach((dot) => {
      dot.addEventListener("click", function () {
        goTo(+this.dataset.idx);
        resetInterval();
      });
    });

    startInterval();
  }

  /* =====================================================
     4. SCROLL ANIMATIONS (IntersectionObserver)
  ===================================================== */
  function initScrollAnimations() {
    const animEls = document.querySelectorAll(".animate, .animate-left");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Stagger by group index
            const siblings = entry.target.parentElement ? Array.from(entry.target.parentElement.querySelectorAll(":scope > .animate, :scope > .animate-left")) : [];
            const idx = siblings.indexOf(entry.target);
            entry.target.style.transitionDelay = (idx >= 0 ? idx * 80 : 0) + "ms";
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    animEls.forEach((el) => io.observe(el));
  }

  /* =====================================================
     5. COUNTER ANIMATION
  ===================================================== */
  function initCounters() {
    const counters = document.querySelectorAll(".counter");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );

    counters.forEach((c) => io.observe(c));

    function animateCounter(el) {
      const target = +el.dataset.target;
      const duration = 2200;
      const start = performance.now();

      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // easeOut cubic
        const ease = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(ease * target);
        el.textContent = val >= 1000 ? val.toLocaleString("id-ID") : val;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target >= 1000 ? target.toLocaleString("id-ID") : target;
      }
      requestAnimationFrame(step);
    }
  }

  /* =====================================================
     6. ACCORDION PRESTASI
  ===================================================== */
  function initAccordion() {
    document.querySelectorAll(".accordion-header").forEach((header) => {
      header.addEventListener("click", function () {
        const item = this.parentElement;
        item.classList.toggle("open");
      });
    });
  }

  /* =====================================================
     7. TAB FILTER KLASIK
  ===================================================== */
  function initTabs() {
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", function () {
        const target = this.dataset.tab;

        tabBtns.forEach((b) => b.classList.remove("active"));
        this.classList.add("active");

        tabPanels.forEach((panel) => {
          panel.classList.remove("active", "fade-in");
        });

        const activePanel = document.getElementById("tab-" + target);
        if (activePanel) {
          activePanel.classList.add("active", "fade-in");
          // Re-trigger scroll animations for newly shown cards
          activePanel.querySelectorAll(".animate, .animate-left").forEach((el, i) => {
            el.style.transitionDelay = i * 80 + "ms";
            el.classList.add("visible");
          });
        }
      });
    });

    // Init first tab cards as visible
    document.querySelectorAll("#tab-ekskul .animate, #tab-ekskul .animate-left").forEach((el, i) => {
      el.style.transitionDelay = i * 80 + "ms";
    });
  }

  /* =====================================================
     8. TESTIMONIAL CAROUSEL
  ===================================================== */
  function initTestimonialCarousel() {
    const track = document.getElementById("testimonialTrack");
    const dots = document.querySelectorAll(".testimonial-dot");
    const wrapper = document.getElementById("testimonialWrapper");
    let current = 0;
    let interval;
    const total = dots.length;

    function goTo(idx) {
      current = (idx + total) % total;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d) => d.classList.remove("active"));
      dots[current].classList.add("active");
    }

    function start() {
      interval = setInterval(() => goTo(current + 1), 4500);
    }
    function stop() {
      clearInterval(interval);
    }

    document.getElementById("tNext").addEventListener("click", () => {
      goTo(current + 1);
      stop();
      start();
    });
    document.getElementById("tPrev").addEventListener("click", () => {
      goTo(current - 1);
      stop();
      start();
    });
    dots.forEach((dot) => {
      dot.addEventListener("click", function () {
        goTo(+this.dataset.idx);
        stop();
        start();
      });
    });
    wrapper.addEventListener("mouseenter", stop);
    wrapper.addEventListener("mouseleave", start);

    start();
  }

  /* =====================================================
     9. GALLERY LIGHTBOX
  ===================================================== */
  function initGalleryLightbox() {
    const items = Array.from(document.querySelectorAll(".gallery-item"));
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lbImg");
    const lbCap = document.getElementById("lbCaption");
    let current = 0;

    const data = items.map((item) => ({
      src: item.querySelector("img").src,
      title: item.querySelector(".gallery-overlay span").textContent,
    }));

    function open(idx) {
      current = (idx + data.length) % data.length;
      lbImg.src = data[current].src;
      lbImg.alt = data[current].title;
      lbCap.textContent = data[current].title;
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }
    function close() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }

    items.forEach((item, i) => item.addEventListener("click", () => open(i)));
    document.getElementById("lbClose").addEventListener("click", close);
    document.getElementById("lbPrev").addEventListener("click", () => open(current - 1));
    document.getElementById("lbNext").addEventListener("click", () => open(current + 1));

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") open(current - 1);
      if (e.key === "ArrowRight") open(current + 1);
    });
  }

  /* =====================================================
     10. 3D TILT (ringan, max ±5deg)
  ===================================================== */
  function initTilt() {
    const tiltEls = document.querySelectorAll(".asatidz-card, .program-card-horizontal");

    tiltEls.forEach((el) => {
      el.addEventListener(
        "mousemove",
        function (e) {
          const rect = el.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          const cx = rect.width / 2;
          const cy = rect.height / 2;
          const rotX = ((y - cy) / cy) * -5;
          const rotY = ((x - cx) / cx) * 5;
          el.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
        },
        { passive: true },
      );

      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* =====================================================
     11. SMOOTH SCROLL (offset: navbar 72px + nilai-bar 44px = 116px)
  ===================================================== */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const offset = 72 + 44 + 8; // navbar + nilai-bar + buffer
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: "smooth" });
      });
    });
  }

  /* =====================================================
     INIT ORDER
  ===================================================== */
  initNavbar();
  initHamburger();
  initHeroSlider();
  initScrollAnimations();
  initCounters();
  initAccordion();
  initTabs();
  initTestimonialCarousel();
  initGalleryLightbox();
  initTilt();
  initSmoothScroll();
});
