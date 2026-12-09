document.addEventListener("DOMContentLoaded", () => {
  // 1. Light & Dark Theme Toggle (Default: Light)
  const themeToggle = document.getElementById("themeToggle");
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme") || "light";

  function applyTheme(theme) {
    rootEl.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeToggle) {
      themeToggle.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
    }
  }

  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = rootEl.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // 2. Mobile Menu Toggle
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("open");
    });
  }

  // 3. Sliding Liquid Glass Capsule for Unified Group Nav Pill
  const navList = document.querySelector("nav ul");
  const navLinks = document.querySelectorAll(".nav-link");
  if (navList && navLinks.length > 0) {
    const navIndicator = document.createElement("span");
    navIndicator.className = "nav-glass-indicator";
    navList.appendChild(navIndicator);
    navList.classList.add("has-indicator");

    function moveNavIndicator(target) {
      if (!target || window.innerWidth <= 768) {
        navIndicator.style.opacity = "0";
        return;
      }
      const listRect = navList.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const leftOffset = targetRect.left - listRect.left;
      navIndicator.style.width = `${targetRect.width}px`;
      navIndicator.style.transform = `translateX(${leftOffset}px)`;
      navIndicator.style.opacity = "1";
    }

    const activeNav = document.querySelector(".nav-link.active-page") || navLinks[0];
    requestAnimationFrame(() => moveNavIndicator(activeNav));

    navLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => moveNavIndicator(link));
      link.addEventListener("click", () => moveNavIndicator(link));
    });

    navList.addEventListener("mouseleave", () => {
      const currentActive = document.querySelector(".nav-link.active-page") || navLinks[0];
      moveNavIndicator(currentActive);
    });

    window.addEventListener("resize", () => {
      const currentActive = document.querySelector(".nav-link.active-page") || navLinks[0];
      moveNavIndicator(currentActive);
    });
  }

  // 4. Project Filter Buttons + Sliding Glass Indicator
  const filterWrap = document.querySelector(".filter-buttons");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  if (filterWrap && filterBtns.length > 0) {
    const filterIndicator = document.createElement("span");
    filterIndicator.className = "filter-glass-indicator";
    filterWrap.appendChild(filterIndicator);

    function moveFilterIndicator(target) {
      if (!target) return;
      const wrapRect = filterWrap.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      filterIndicator.style.width = `${targetRect.width}px`;
      filterIndicator.style.transform = `translateX(${targetRect.left - wrapRect.left}px)`;
      filterIndicator.style.opacity = "1";
    }

    const initialFilter = document.querySelector(".filter-btn.active") || filterBtns[0];
    requestAnimationFrame(() => moveFilterIndicator(initialFilter));

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        moveFilterIndicator(btn);

        const filter = btn.dataset.filter;
        projectCards.forEach((card) => {
          const matches = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("hidden", !matches);
        });
      });
    });

    window.addEventListener("resize", () => {
      const activeFilter = document.querySelector(".filter-btn.active") || filterBtns[0];
      moveFilterIndicator(activeFilter);
    });
  }

  // 5. Project Details Modal (Pending Slots)
  const modal = document.getElementById("projectModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const closeModal = document.getElementById("closeModal");

  if (modal) {
    document.querySelectorAll(".details-btn[data-title]").forEach((btn) => {
      btn.addEventListener("click", () => {
        modalTitle.textContent = btn.dataset.title;
        modalDesc.textContent = btn.dataset.desc;
        modal.classList.add("open");
      });
    });

    if (closeModal) {
      closeModal.addEventListener("click", () => modal.classList.remove("open"));
    }
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
  }

  // 6. Contact Form & Copy Email Toast (Contact Page)
  const copyBtn = document.getElementById("copyEmailBtn");
  const contactForm = document.getElementById("contactForm");
  const toast = document.getElementById("toast");

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2600);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText("ethan.deocampo@email.com");
      showToast("Email copied to clipboard!");
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("Message sent! Thanks for reaching out.");
      contactForm.reset();
    });
  }
});