/* =========================================================
   SOFTGRP SOLUTIONS
   Interacciones · Animaciones · UX
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.body.classList.add("js-ready");

  if (window.lucide) {
    window.lucide.createIcons();
  }

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const navbar = $("#navbar");
  const navMenu = $("#navMenu");
  const menuToggle = $("#menuToggle");
  const backToTop = $("#backToTop");
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");
  const cursorGlow = $("#cursorGlow");

  if (cursorGlow && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    let cursorX = -500;
    let cursorY = -500;
    let cursorFrame = null;

    const paintCursor = () => {
      document.documentElement.style.setProperty("--cursor-x", `${cursorX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${cursorY}px`);
      cursorFrame = null;
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        cursorX = event.clientX;
        cursorY = event.clientY;
        document.body.classList.add("cursor-active");

        if (!cursorFrame) {
          cursorFrame = requestAnimationFrame(paintCursor);
        }
      },
      { passive: true }
    );

    window.addEventListener("pointerleave", () => {
      document.body.classList.remove("cursor-active");
    });
  }

  const closeMenu = () => {
    navMenu?.classList.remove("is-open");
    menuToggle?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = navMenu?.classList.toggle("is-open");
    menuToggle.classList.toggle("is-open", Boolean(isOpen));
    menuToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    document.body.classList.toggle("menu-open", Boolean(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    const clickedInsideNav = event.target.closest(".nav-shell");
    if (!clickedInsideNav) closeMenu();
  });

  const setActiveLink = () => {
    const currentY = window.scrollY + 140;
    let currentId = "home";

    sections.forEach((section) => {
      if (currentY >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  };

  const onScroll = () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 14);
    backToTop?.classList.toggle("visible", window.scrollY > 520);
    setActiveLink();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = $(targetId);
      if (!target) return;

      event.preventDefault();
      const navOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h"), 10) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - navOffset - 18;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (!prefersReducedMotion) {
            const delay = Number(entry.target.dataset.revealDelay || 0);
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
    );

    revealItems.forEach((item, index) => {
      const isInFirstViewport = item.getBoundingClientRect().top < window.innerHeight * 0.92;
      if (isInFirstViewport) {
        item.style.transitionDelay = "0ms";
        item.classList.add("visible");
      } else {
        item.dataset.revealDelay = String(Math.min((index % 5) * 55, 220));
        revealObserver.observe(item);
      }
    });
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  const counters = $$("[data-counter]");
  const animateCounter = (element) => {
    const target = Number(element.dataset.counter);
    if (!target || prefersReducedMotion) {
      element.textContent = target;
      return;
    }

    let start = null;
    const duration = 1200;

    const tick = (timestamp) => {
      if (!start) start = timestamp - 16;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = progress < 1 ? Math.max(1, Math.round(target * eased)) : target;

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        element.textContent = target;
      }
    };

    requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.65 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }

  const glowCards = $$(".service-card, .portfolio-item, .testimonial-card");
  glowCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    });
  });

  const filterButtons = $$(".filter-btn");
  const portfolioItems = $$(".portfolio-item");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      portfolioItems.forEach((item) => {
        const isVisible = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("hidden", !isVisible);

        if (isVisible && !prefersReducedMotion) {
          item.animate(
            [
              { opacity: 0, transform: "translateY(14px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 260, easing: "ease-out" }
          );
        }
      });
    });
  });

  const contactForm = $("#contactForm");
  const formNote = $("#formNote");
  const submitBtn = $("#submitBtn");

  const setNote = (message, state = "") => {
    if (!formNote) return;
    formNote.textContent = message;
    formNote.classList.remove("success", "error");
    if (state) formNote.classList.add(state);
  };

  const validateField = (field) => {
    const isEmail = field.type === "email";
    const isValid = field.value.trim() && (!isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
    field.classList.toggle("field-error", !isValid);
    return Boolean(isValid);
  };

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const requiredFields = ["#name", "#email", "#message"].map((selector) => $(selector, contactForm));
    const validationResults = requiredFields.map((field) => field && validateField(field));
    const isValid = validationResults.every(Boolean);

    if (!isValid) {
      setNote("Revisa los campos marcados antes de enviar.", "error");
      return;
    }

    const name = $("#name", contactForm).value.trim();
    const email = $("#email", contactForm).value.trim();
    const service = $("#service", contactForm).value.trim() || "Aún no definido";
    const message = $("#message", contactForm).value.trim();

    const whatsappText = [
      "Hola SoftGrp Solutions, quiero cotizar un proyecto.",
      `Nombre: ${name}`,
      `Correo: ${email}`,
      `Servicio: ${service}`,
      `Mensaje: ${message}`
    ].join("\n");

    submitBtn?.setAttribute("disabled", "true");
    setNote("Abriendo WhatsApp con tu mensaje preparado...", "success");

    window.open(`https://wa.me/573249700827?text=${encodeURIComponent(whatsappText)}`, "_blank", "noopener");

    window.setTimeout(() => {
      submitBtn?.removeAttribute("disabled");
      contactForm.reset();
      setNote("Mensaje preparado. Te responderemos lo antes posible.", "success");
    }, 700);
  });

  contactForm?.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea")) {
      event.target.classList.remove("field-error");
      setNote("Normalmente respondemos el mismo día hábil.");
    }
  });

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  window.addEventListener("load", () => {
    if (window.lucide) window.lucide.createIcons();
  });
});
