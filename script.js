/* =========================================
   JONES PORTFOLIO — INTERACTIONS
   Works with index.html + style.css
========================================= */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    $$(".nav-link", navLinks).forEach(link => link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }));
    document.addEventListener("click", event => {
      if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Dark/light theme; remember selection when browser storage is available
  const themeToggle = $("#themeToggle");
  const savedTheme = (() => { try { return localStorage.getItem("jones-portfolio-theme"); } catch (_) { return null; } })();
  if (savedTheme === "light") document.body.classList.add("light-theme");
  const updateThemeIcon = () => { if (themeToggle) themeToggle.textContent = document.body.classList.contains("light-theme") ? "☾" : "☼"; };
  updateThemeIcon();
  themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const theme = document.body.classList.contains("light-theme") ? "light" : "dark";
    try { localStorage.setItem("jones-portfolio-theme", theme); } catch (_) {}
    updateThemeIcon();
  });

  // Automatically calculate age from the birthday
  const ageValue = $("#ageValue");
  if (ageValue) {
    const today = new Date();
    let age = today.getFullYear() - 2007;
    if (today.getMonth() < 1 || (today.getMonth() === 1 && today.getDate() < 1)) age--;
    ageValue.textContent = `${age} years old`;
  }

  // Keep only one information panel open at a time
  const infoCards = $$(".info-card");
  infoCards.forEach(card => card.addEventListener("toggle", () => {
    if (card.open) infoCards.forEach(other => { if (other !== card) other.open = false; });
  }));

  // Reveal sections as they enter the screen
  const revealTargets = $$(".section-heading, .about-note, .info-card, .timeline-item, .project-card, .contact-panel");
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.transitionDelay = `${(index % 3) * 70}ms`;
  });
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(element => revealObserver.observe(element));
  } else {
    revealTargets.forEach(element => element.classList.add("revealed"));
  }

  // Reading progress and back-to-top button
  const progress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progress) progress.style.width = `${percent}%`;
    backToTop?.classList.toggle("visible", window.scrollY > 450);
  };
  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Highlight the navigation item for the visible section
  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$(".nav-link").forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Copy email address
  const copyButton = $("#copyEmail");
  const copyFeedback = $("#copyFeedback");
  copyButton?.addEventListener("click", async () => {
    const email = copyButton.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      if (copyFeedback) copyFeedback.textContent = "Email copied to clipboard!";
    } catch (_) {
      const copied = fallbackCopy(email);
      if (copyFeedback) copyFeedback.textContent = copied ? "Email copied to clipboard!" : `Email: ${email}`;
    }
    window.setTimeout(() => { if (copyFeedback) copyFeedback.textContent = ""; }, 3000);
  });

  // Android / touch-device enhancements and keyboard support
  const isTouchDevice = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (isTouchDevice) document.documentElement.classList.add("touch-device");

  // Close the mobile menu with Escape and keep its accessibility state accurate
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navLinks?.classList.contains("open")) {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
      menuToggle?.focus();
    }
  });

  // Avoid a stuck hover state after tapping a navigation link on mobile
  $$(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      if (navLinks?.classList.contains("open")) navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // Make external-style email copying work in older Android browsers too
  const fallbackCopy = value => {
    const helper = document.createElement("textarea");
    helper.value = value;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch (_) {}
    helper.remove();
    return copied;
  };

  // Dynamic footer year
  const year = $("#currentYear");
  if (year) year.textContent = new Date().getFullYear();
});