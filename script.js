document.addEventListener("DOMContentLoaded", () => {
  const EMAIL_ADDRESS = "ethanharveydeocampo.1@gmail.com";
  const rootEl = document.documentElement;
  // Guard locked MyGame downloads & show maintenance notice on homepage
  document.addEventListener("click", (e) => {
    const lockedDownload = e.target.closest('a[href*="MyGame.zip"]');
    if (lockedDownload) {
      e.preventDefault();
      alert("MyGame is currently locked and undergoing maintenance. Downloads are temporarily disabled.");
      return;
    }
    const maintBtn = e.target.closest("[data-maintenance-notice]");
    if (maintBtn) {
      e.preventDefault();
      alert(maintBtn.getAttribute("data-maintenance-notice"));
    }
  });

  // Ensure responsive.css is loaded on all pages (including About, Highlights, Contact, MyGame)
  if (!document.querySelector('link[href*="responsive.css"]')) {
    const respLink = document.createElement("link");
    respLink.rel = "stylesheet";
    respLink.href = "responsive.css";
    document.head.appendChild(respLink);
  }


  // =========================================================
  // 1. LIGHT & DARK THEME TOGGLE (Default: Light)
  // =========================================================
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("portfolio-theme") || "light";

  function applyTheme(theme, animate = false) {
    const colorSchemeMeta = document.getElementById("colorSchemeMeta");

    if (animate) {
      rootEl.classList.add("theme-transition");
      clearTimeout(rootEl._themeTimer);
      rootEl._themeTimer = setTimeout(() => {
        rootEl.classList.remove("theme-transition");
      }, 320);
    }

    if (theme === "dark") {
      if (colorSchemeMeta) colorSchemeMeta.content = "dark";
      rootEl.setAttribute("data-theme", "dark");
      rootEl.style.backgroundColor = "#121411";
    } else {
      if (colorSchemeMeta) colorSchemeMeta.content = "light";
      rootEl.removeAttribute("data-theme");
      rootEl.style.backgroundColor = "#f4f1ea";
    }

    localStorage.setItem("portfolio-theme", theme);
    if (themeToggle) {
      themeToggle.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
    }
  }

  applyTheme(savedTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = rootEl.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  }

  // =========================================================
  // 2. MOBILE MENU TOGGLE
  // =========================================================
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      navMenu.classList.toggle("open");
    });
  }

  // =========================================================
  // 3. SLIDING LIQUID GLASS CAPSULE FOR HEADER NAV
  // =========================================================
  const navList = document.querySelector("nav ul");
  const navLinks = document.querySelectorAll(".nav-link");
  let moveNavIndicator = () => {};

  if (navList && navLinks.length > 0) {
    const navIndicator = document.createElement("span");
    navIndicator.className = "nav-glass-indicator";
    navList.appendChild(navIndicator);
    navList.classList.add("has-indicator");

    moveNavIndicator = (target) => {
      if (!target) {
        navIndicator.style.opacity = "0";
        return;
      }
      const listRect = navList.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const leftOffset = targetRect.left - listRect.left + navList.scrollLeft;
      navIndicator.style.width = `${targetRect.width}px`;
      navIndicator.style.transform = `translateX(${leftOffset}px)`;
      navIndicator.style.opacity = "1";

      if (navList.scrollWidth > navList.clientWidth) {
        const idealScroll = leftOffset - (navList.clientWidth - targetRect.width) / 2;
        navList.scrollTo({ left: Math.max(0, idealScroll), behavior: "smooth" });
      }
    };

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

  function syncActiveNav(pathname) {
    const file = pathname.split("/").pop() || "index.html";
    const projectsGroup = ["projects.html", "mygame.html", "sti-notifier.html", "finora.html", "breadcraft.html", "changelog.html"];

    navLinks.forEach((link) => {
      const linkHref = link.getAttribute("href");
      const isMatch =
        linkHref === file ||
        (linkHref === "projects.html" && projectsGroup.includes(file));
      link.classList.toggle("active-page", isMatch);
    });

    const currentActive = document.querySelector(".nav-link.active-page") || navLinks[0];
    requestAnimationFrame(() => moveNavIndicator(currentActive));
  }

  // =========================================================
  // 4. GLOBAL TOAST & PERSISTENT IMAGE LIGHTBOX
  // =========================================================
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

  lightboxClose.addEventListener("click", () => lightbox.classList.remove("open"));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.classList.remove("open");
  });

  // =========================================================
  // 5. PAGE-SPECIFIC INITIALIZER (Runs on Load & After Swap)
  // =========================================================
  function initPageContent() {
    // A. Project Filter Buttons + Sliding Glass Indicator
    const filterWrap = document.querySelector(".filter-buttons");
    const filterBtns = document.querySelectorAll(".filter-btn");
    const projectCards = document.querySelectorAll(".project-card");

    if (filterWrap && filterBtns.length > 0 && !filterWrap.querySelector(".filter-glass-indicator")) {
      const filterIndicator = document.createElement("span");
      filterIndicator.className = "filter-glass-indicator";
      filterWrap.appendChild(filterIndicator);

      const moveFilterIndicator = (target) => {
        if (!target) return;
        const wrapRect = filterWrap.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        filterIndicator.style.width = `${targetRect.width}px`;
        filterIndicator.style.transform = `translateX(${targetRect.left - wrapRect.left}px)`;
        filterIndicator.style.opacity = "1";
      };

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
        if (activeFilter && document.body.contains(activeFilter)) {
          moveFilterIndicator(activeFilter);
        }
      });
    }

    // B. Project Details Modal (Pending Slots)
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

    // C. Contact Form, Copy Email & Inline Banner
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

        const name = document.getElementById("senderName")?.value.trim() || "";
        const senderEmail = document.getElementById("senderEmail")?.value.trim() || "";
        const subject = document.getElementById("senderSubject")?.value.trim() || "Portfolio inquiry";
        const message = document.getElementById("senderMessage")?.value.trim() || "";

        const body = [
          `Name: ${name}`,
          `Reply email: ${senderEmail}`,
          "",
          message
        ].join("\n");

        const mailtoUrl = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        if (formBanner) {
          formBanner.textContent = "Your email app should open with a prepared message. Review it and press Send to deliver it.";
          formBanner.classList.add("show");
        }

        showToast("Opening your email app...");
        window.location.href = mailtoUrl;
      });
    }

    // D. "Under the Hood" Code Snippet Copy Buttons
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

    // E. Image Lightbox Triggers
    document.querySelectorAll(".dossier-img-frame img").forEach((img) => {
      img.addEventListener("click", () => {
        const figure = img.closest("figure");
        const caption = figure ? figure.querySelector("figcaption") : null;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = caption ? caption.textContent : img.alt;
        lightbox.classList.add("open");
      });
    });

    // F. Live GitHub Sync Badge (Projects Page)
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
  }

  // Run page-specific initializers on initial load
  initPageContent();

  // =========================================================
  // 6. ZERO-RELOAD DYNAMIC NAVIGATION (SPA ROUTER)
  // =========================================================
  const pageCache = new Map();
  let isNavigating = false;

  async function navigateTo(url, pushHistory = true) {
    if (isNavigating) return;

    const targetUrl = new URL(url, window.location.href);
    if (
      targetUrl.pathname === window.location.pathname &&
      targetUrl.search === window.location.search
    ) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (navMenu) navMenu.classList.remove("open");
      return;
    }

    isNavigating = true;

    try {
      let htmlText = pageCache.get(targetUrl.href);
      if (!htmlText) {
        const res = await fetch(targetUrl.href);
        if (!res.ok) throw new Error("Network response was not ok");
        htmlText = await res.text();
        pageCache.set(targetUrl.href, htmlText);
      }

      const parser = new DOMParser();
      const nextDoc = parser.parseFromString(htmlText, "text/html");
      const nextMain = nextDoc.querySelector("main");
      const currentMain = document.querySelector("main");

      if (!nextMain || !currentMain) {
        window.location.href = targetUrl.href;
        return;
      }

      currentMain.replaceWith(nextMain);

      const nextFooter = nextDoc.querySelector("footer.site-footer");
      const currentFooter = document.querySelector("footer.site-footer");
      if (nextFooter && currentFooter) {
        currentFooter.replaceWith(nextFooter);
      }

      const existingModal = document.getElementById("projectModal");
      if (existingModal) existingModal.remove();
      const nextModal = nextDoc.getElementById("projectModal");
      if (nextModal) {
        document.body.appendChild(nextModal);
      }

      document.title = nextDoc.title || document.title;
      if (pushHistory) {
        history.pushState({ url: targetUrl.href }, "", targetUrl.href);
      }

      if (navMenu) navMenu.classList.remove("open");
      window.scrollTo({ top: 0, behavior: "instant" });
      syncActiveNav(targetUrl.pathname);
      initPageContent();
    } catch {
      window.location.href = targetUrl.href;
    } finally {
      isNavigating = false;
    }
  }

  document.addEventListener("mouseover", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin || !url.pathname.endsWith(".html")) return;

    if (!pageCache.has(url.href)) {
      fetch(url.href)
        .then((res) => (res.ok ? res.text() : null))
        .then((text) => {
          if (text) pageCache.set(url.href, text);
        })
        .catch(() => {});
    }
  });

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const link = e.target.closest("a[href]");
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;

    if (url.pathname.endsWith(".html") || url.pathname === "/") {
      e.preventDefault();
      navigateTo(url.href, true);
    }
  });

  window.addEventListener("popstate", () => {
    navigateTo(window.location.href, false);
  });

  // =========================================================
  // 7. COMPACT SEARCH ICON + CTRL+K COMMAND PALETTE
  // =========================================================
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
    { label: "Home — Overview", hint: "Page", action: () => navigateTo("index.html") },
    { label: "Projects — All 8 Builds", hint: "Page", action: () => navigateTo("projects.html") },
    { label: "MyGame — Under Maintenance 🔒", hint: "Locked", action: () => alert("MyGame is temporarily locked while undergoing maintenance.") },
    { label: "STI Notifier — Multi-User PWA Dossier", hint: "Project 02", action: () => navigateTo("sti-notifier.html") },
    { label: "Finora — Offline Wallet Tracker (v1.2.0)", hint: "Project 03", action: () => navigateTo("finora.html") },
    { label: "Breadcraft — Baking Formula & Pantry PWA (v1)", hint: "Project 04", action: () => navigateTo("breadcraft.html") },
    { label: "About Me — UMak BSCS & Skills", hint: "Page", action: () => navigateTo("about.html") },
    { label: "Highlights — Leadership & Recognition", hint: "Page", action: () => navigateTo("highlights.html") },
    { label: "Contact — Send a Message", hint: "Page", action: () => navigateTo("contact.html") },
    {
      label: "Copy Email Address",
      hint: "Copy",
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
        applyTheme(current === "dark" ? "light" : "dark", true);
      },
    },
    {
      label: "Open GitHub Profile",
      hint: "GitHub",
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

  // =========================================================
  // 8. FLOATING BACK TO TOP BUTTON (Bottom-Left)
  // =========================================================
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
});
