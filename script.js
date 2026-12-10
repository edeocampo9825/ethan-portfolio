document.addEventListener("DOMContentLoaded", () => {
  const EMAIL_ADDRESS = "ethanharveydeocampo.1@gmail.com";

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
      if (!target || window.innerWidth <= 860) {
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

  // 5. Global Toast Helper
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  // 6. Project Details Modal (Pending Slots)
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

  // 7. Contact Form, Copy Email & Inline Banner
  const copyBtn = document.getElementById("copyEmailBtn");
  const contactForm = document.getElementById("contactForm");
  const formBanner = document.getElementById("formStatusBanner");

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const targetEmail = copyBtn.dataset.email || EMAIL_ADDRESS;
      navigator.clipboard.writeText(targetEmail);
      showToast("Email copied to clipboard!");
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (formBanner) {
        formBanner.classList.add("show");
      }
      showToast("Message sent successfully!");
      contactForm.reset();
    });
  }

  // 8. "Under the Hood" Code Snippet Copy Buttons
  document.querySelectorAll(".code-copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = btn.closest(".code-snippet-box");
      const codeEl = box ? box.querySelector("pre") : null;
      if (!codeEl) return;
      navigator.clipboard.writeText(codeEl.innerText);
      const originalText = btn.textContent;
      btn.textContent = "Copied!";
      showToast("Code snippet copied!");
      setTimeout(() => {
        btn.textContent = originalText;
      }, 1800);
    });
  });

  // 9. Image Lightbox Modal (Click any dossier figure image to zoom)
  const dossierImages = document.querySelectorAll(".dossier-img-frame img");
  if (dossierImages.length > 0) {
    const lightbox = document.createElement("div");
    lightbox.className = "modal-backdrop";
    lightbox.innerHTML = `
      <div class="modal-box lightbox-box">
        <button type="button" class="modal-close" aria-label="Close preview">&times;</button>
        <img src="" alt="" id="lightboxImg" />
        <div class="lightbox-caption" id="lightboxCaption"></div>
      </div>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector("#lightboxImg");
    const lightboxCaption = lightbox.querySelector("#lightboxCaption");
    const lightboxClose = lightbox.querySelector(".modal-close");

    dossierImages.forEach((img) => {
      img.addEventListener("click", () => {
        const figure = img.closest("figure");
        const caption = figure ? figure.querySelector("figcaption") : null;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = caption ? caption.textContent : img.alt;
        lightbox.classList.add("open");
      });
    });

    lightboxClose.addEventListener("click", () => lightbox.classList.remove("open"));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.classList.remove("open");
    });
  }

  // 10. Compact Circular Search Icon + Ctrl+K Command Palette
  const headerRight = document.querySelector(".header-right");
  if (headerRight && !document.getElementById("cmdTrigger")) {
    const cmdBtn = document.createElement("button");
    cmdBtn.type = "button";
    cmdBtn.id = "cmdTrigger";
    cmdBtn.className = "cmd-icon-btn";
    cmdBtn.setAttribute("aria-label", "Search or open command palette (Ctrl+K)");
    cmdBtn.setAttribute("title", "Quick Search (Ctrl+K)");
    cmdBtn.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7"></circle>
        <line x1="16.65" y1="16.65" x2="21" y2="21"></line>
      </svg>
    `;
    headerRight.insertBefore(cmdBtn, themeToggle || menuToggle || null);
  }

  const commands = [
    { label: "Home — Overview", hint: "index.html", action: () => (window.location.href = "index.html") },
    { label: "Projects — All Builds", hint: "projects.html", action: () => (window.location.href = "projects.html") },
    { label: "MyGame — 1v1 C# Fighter Dossier", hint: "Spec 01", action: () => (window.location.href = "mygame.html") },
    { label: "STI Notifier — Web Utility Dossier", hint: "Spec 02", action: () => (window.location.href = "sti-notifier.html") },
    { label: "About Me — UMak BSCS & Skills", hint: "about.html", action: () => (window.location.href = "about.html") },
    { label: "Contact — Send a Message", hint: "contact.html", action: () => (window.location.href = "contact.html") },
    {
      label: "Copy Email Address",
      hint: EMAIL_ADDRESS,
      action: () => {
        navigator.clipboard.writeText(EMAIL_ADDRESS);
        showToast("Email copied to clipboard!");
      },
    },
    {
      label: "Toggle Dark / Light Theme",
      hint: "Theme",
      action: () => {
        const current = rootEl.getAttribute("data-theme");
        applyTheme(current === "dark" ? "light" : "dark");
      },
    },
    {
      label: "Open GitHub Profile",
      hint: "@edeocampo9825",
      action: () => window.open("https://github.com/edeocampo9825", "_blank", "noopener,noreferrer"),
    },
    {
      label: "Open Facebook Profile",
      hint: "Facebook",
      action: () => window.open("https://www.facebook.com/ethanmapagmahal12345", "_blank", "noopener,noreferrer"),
    },
  ];

  const cmdBackdrop = document.createElement("div");
  cmdBackdrop.className = "cmd-backdrop";
  cmdBackdrop.innerHTML = `
    <div class="cmd-modal" role="dialog" aria-modal="true" aria-label="Command Palette">
      <div class="cmd-input-wrap">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7"></circle>
          <line x1="16.65" y1="16.65" x2="21" y2="21"></line>
        </svg>
        <input type="text" id="cmdSearchInput" placeholder="Jump to page, project, or action..." autocomplete="off" />
        <span class="cmd-kbd">ESC</span>
      </div>
      <ul class="cmd-list" id="cmdResultList"></ul>
    </div>
  `;
  document.body.appendChild(cmdBackdrop);

  const cmdSearchInput = document.getElementById("cmdSearchInput");
  const cmdResultList = document.getElementById("cmdResultList");
  let selectedIndex = 0;
  let filteredCommands = [...commands];

  function renderCommands(query = "") {
    const q = query.trim().toLowerCase();
    filteredCommands = commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
    selectedIndex = 0;

    if (filteredCommands.length === 0) {
      cmdResultList.innerHTML = `<li class="cmd-item"><span>No matching commands</span></li>`;
      return;
    }

    cmdResultList.innerHTML = filteredCommands
      .map(
        (cmd, idx) => `
        <li class="cmd-item ${idx === 0 ? "selected" : ""}" data-idx="${idx}">
          <span>${cmd.label}</span>
          <span class="cmd-hint">${cmd.hint}</span>
        </li>
      `
      )
      .join("");

    cmdResultList.querySelectorAll(".cmd-item[data-idx]").forEach((item) => {
      item.addEventListener("click", () => {
        const idx = Number(item.dataset.idx);
        closeCmdPalette();
        filteredCommands[idx].action();
      });
    });
  }

  function openCmdPalette() {
    cmdBackdrop.classList.add("open");
    cmdSearchInput.value = "";
    renderCommands("");
    requestAnimationFrame(() => cmdSearchInput.focus());
  }

  function closeCmdPalette() {
    cmdBackdrop.classList.remove("open");
  }

  const cmdTriggerBtn = document.getElementById("cmdTrigger");
  if (cmdTriggerBtn) {
    cmdTriggerBtn.addEventListener("click", openCmdPalette);
  }

  cmdBackdrop.addEventListener("click", (e) => {
    if (e.target === cmdBackdrop) closeCmdPalette();
  });

  cmdSearchInput.addEventListener("input", (e) => renderCommands(e.target.value));

  cmdSearchInput.addEventListener("keydown", (e) => {
    if (filteredCommands.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIndex = (selectedIndex + 1) % filteredCommands.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
    } else if (e.key === "Enter") {
      e.preventDefault();
      closeCmdPalette();
      filteredCommands[selectedIndex].action();
      return;
    }
    cmdResultList.querySelectorAll(".cmd-item").forEach((el, idx) => {
      el.classList.toggle("selected", idx === selectedIndex);
    });
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdBackdrop.classList.contains("open") ? closeCmdPalette() : openCmdPalette();
    } else if (e.key === "Escape") {
      closeCmdPalette();
      document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
    }
  });

  // 11. Floating Back to Top Button (Bottom-Left)
  const backTopBtn = document.createElement("button");
  backTopBtn.type = "button";
  backTopBtn.className = "back-to-top";
  backTopBtn.setAttribute("aria-label", "Back to top");
  backTopBtn.textContent = "↑";
  document.body.appendChild(backTopBtn);

  window.addEventListener("scroll", () => {
    backTopBtn.classList.toggle("visible", window.scrollY > 320);
  });

  backTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 12. Live GitHub Sync Badge (Projects Page)
  const githubSyncText = document.getElementById("githubSyncText");
  if (githubSyncText) {
    fetch("https://api.github.com/users/edeocampo9825/repos?sort=updated&per_page=1")
      .then((res) => (res.ok ? res.json() : null))
      .then((repos) => {
        if (repos && repos.length > 0) {
          const updated = new Date(repos[0].pushed_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          githubSyncText.textContent = `GITHUB SYNC: Active • Last push ${updated}`;
        }
      })
      .catch(() => {
        githubSyncText.textContent = "GITHUB SYNC: @edeocampo9825";
      });
  }
});