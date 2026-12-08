(() => {
  const EMAIL = "jimenezlutharjames@gmail.com";
  document.documentElement.classList.add("js");

  // Footer year
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Navbar background on scroll
  const navbar = document.querySelector(".navbar");
  const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("open", open);
    navbar.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () =>
    setMenu(toggle.getAttribute("aria-expanded") !== "true")
  );
  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  // Highlight the nav link for the section in view
  const navMap = new Map(
    [...links.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a])
  );
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navMap.forEach((a) => a.classList.remove("active"));
          navMap.get(entry.target.id)?.classList.add("active");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    navMap.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  // Reveal on scroll
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 70}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  // Count-up stats
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const counters = document.querySelectorAll(".count");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const to = Number(el.dataset.to);
        const start = performance.now();
        const dur = 1100;
        const tick = (now) => {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        countIO.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countIO.observe(el));
  }

  // Project filters
  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.tags.split(" ").includes(f);
        p.classList.toggle("is-hidden", !show);
        if (show) p.classList.add("in");
      });
    });
  });

  // Lightbox (click any image to see it full size)
  const galleriesEl = document.getElementById("galleries");
  const lb = document.querySelector(".lightbox");
  if (galleriesEl && lb && typeof lb.showModal === "function") {
    const galleries = JSON.parse(galleriesEl.textContent);
    const lbImg = lb.querySelector(".lb-img");
    const lbTitle = lb.querySelector(".lb-title");
    const lbCaption = lb.querySelector(".lb-caption");
    const lbCounter = lb.querySelector(".lb-counter");
    const lbThumbs = lb.querySelector(".lb-thumbs");
    const prevBtn = lb.querySelector(".lb-prev");
    const nextBtn = lb.querySelector(".lb-next");
    const closeBtn = lb.querySelector(".lb-close");
    let current = null;
    let index = 0;
    let opener = null;

    const show = (i) => {
      const imgs = current.images;
      index = (i + imgs.length) % imgs.length;
      const item = imgs[index];
      lb.classList.add("is-loading");
      lbImg.classList.remove("loaded");
      lbImg.onload = () => {
        lb.classList.remove("is-loading");
        lbImg.classList.add("loaded");
      };
      lbImg.onerror = () => lb.classList.remove("is-loading");
      lbImg.width = item.w;
      lbImg.height = item.h;
      lbImg.src = item.src;
      lbImg.alt = `${current.title}: ${item.caption}`;
      lbCaption.textContent = item.caption;
      lbCounter.textContent = imgs.length > 1 ? `${index + 1} / ${imgs.length}` : "";
      const multi = imgs.length > 1;
      prevBtn.disabled = !multi;
      nextBtn.disabled = !multi;
      lbThumbs.querySelectorAll(".lb-thumb").forEach((t, n) =>
        t.setAttribute("aria-current", String(n === index))
      );
      // Preload neighbours so next/prev is instant
      if (multi) {
        [index + 1, index - 1].forEach((n) => {
          const pre = new Image();
          pre.src = imgs[(n + imgs.length) % imgs.length].src;
        });
      }
    };

    const open = (key, start, trigger) => {
      current = galleries[key];
      if (!current) return;
      opener = trigger;
      lbTitle.textContent = current.title;
      lbThumbs.innerHTML = "";
      if (current.images.length > 1) {
        current.images.forEach((item, n) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "lb-thumb";
          b.setAttribute("aria-label", `Show image ${n + 1}: ${item.caption}`);
          const t = document.createElement("img");
          t.src = item.thumb || item.src;
          t.alt = "";
          b.appendChild(t);
          b.addEventListener("click", () => show(n));
          lbThumbs.appendChild(b);
        });
      }
      show(start);
      lb.showModal();
      document.body.classList.add("lb-open");
      closeBtn.focus();
    };

    const close = () => {
      if (lb.open) lb.close();
    };

    lb.addEventListener("close", () => {
      document.body.classList.remove("lb-open");
      lbImg.removeAttribute("src");
      if (opener) opener.focus();
    });

    document.querySelectorAll("[data-gallery]").forEach((el) => {
      el.addEventListener("click", () =>
        open(el.dataset.gallery, Number(el.dataset.index || 0), el)
      );
    });

    prevBtn.addEventListener("click", () => show(index - 1));
    nextBtn.addEventListener("click", () => show(index + 1));
    closeBtn.addEventListener("click", close);

    // Click on the dark area (not the image or controls) closes the viewer
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.classList.contains("lb-stage") || e.target.classList.contains("lb-figure")) close();
    });

    lb.addEventListener("keydown", (e) => {
      if (current.images.length < 2) return;
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    });

    // Swipe on touch screens
    let touchX = null;
    lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (touchX === null || current.images.length < 2) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  // Copy email + toast
  const toast = document.querySelector(".toast");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  document.querySelectorAll(".copy-email").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
        showToast("Email copied to clipboard");
      } catch {
        showToast(EMAIL);
      }
    });
  });
})();
