document.addEventListener("DOMContentLoaded", () => {
  const EMAIL_ADDRESS = "ethanharveydeocampo.1@gmail.com";
  const rootEl = document.documentElement;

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
    const projectsGroup = ["projects.html", "mygame.html", "sti-notifier.html", "changelog.html"];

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

    // G. Changelog Interactive Diff Cards & Search (changelog.html)
    const changelogCards = document.querySelectorAll(".changelog-card");
    if (changelogCards.length > 0) {
      const diffData = {
        "v1.2.0": {
          title: "v1.2.0 Input Buffer Refactor Diff",
          file: "InputManager.cs",
          code: `{\n  ...\n<span style="display: block; background: rgba(224, 49, 49, 0.18); color: #ffa8a8; padding: 2px 6px;">- if (Console.KeyAvailable) { HandleKey(Console.ReadKey(true)); }</span><span style="display: block; background: rgba(47, 158, 68, 0.18); color: #8ce99a; padding: 2px 6px;">+ _inputBuffer.Enqueue(GetNextInputFrame());\n+ ProcessBufferedInputs();</span>\n  ...\n}`,
          metrics: `<div>• <strong>Input Latency:</strong> Reduced from 16ms to 4ms</div><div>• <strong>Frame Buffer:</strong> 3-frame queue preventing dropped key events</div><div>• <strong>Impact:</strong> Precise 1v1 action execution under high CPU load</div>`
        },
        "v1.1.0": {
          title: "v1.1.0 Hitbox Resolution Diff",
          file: "CombatEngine.cs",
          code: `{\n  ...\n<span style="display: block; background: rgba(224, 49, 49, 0.18); color: #ffa8a8; padding: 2px 6px;">- if (p1.X == p2.X) // Failed on fast movement</span><span style="display: block; background: rgba(47, 158, 68, 0.18); color: #8ce99a; padding: 2px 6px;">+ if (Math.Abs(p1.X - p2.X) &lt;= (p1.Width / 2 + p2.Width / 2))</span>\n  ...\n}`,
          metrics: `<div>• <strong>Memory leak resolution:</strong> -12%</div><div>• <strong>Execution time:</strong> &lt;0.2ms per frame</div><div>• <strong>Impact:</strong> Consistent hit registration on high-refresh inputs</div>`
        },
        "v1.0.0": {
          title: "v1.0.0 Core Game Engine Assembly",
          file: "GameLoop.cs",
          code: `{\n  ...\n<span style="display: block; background: rgba(47, 158, 68, 0.18); color: #8ce99a; padding: 2px 6px;">+ public void StartMatch(Fighter p1, Fighter p2) {\n+   _currentState = MatchState.TurnP1;\n+   RunMainRenderLoop();\n+ }</span>\n  ...\n}`,
          metrics: `<div>• <strong>Assembly:</strong> Initial stable .NET 8.0 WinForms release</div><div>• <strong>Performance:</strong> Solid 60 FPS update cycle</div><div>• <strong>Components:</strong> Character classes, base damage formula</div>`
        },
        "v0.8.0": {
          title: "v0.8.0 Early Logic Prototype",
          file: "Program.cs",
          code: `{\n  ...\n<span style="display: block; background: rgba(47, 158, 68, 0.18); color: #8ce99a; padding: 2px 6px;">+ Console.WriteLine("Turn-Based Fighter Prototype Loaded");\n+ int p1_hp = 100, p2_hp = 100;</span>\n  ...\n}`,
          metrics: `<div>• <strong>Scope:</strong> Sandbox console execution testing turn rules</div><div>• <strong>Baseline:</strong> Basic subtraction logic for HP tracking</div>`
        }
      };

      changelogCards.forEach((card) => {
        card.addEventListener("click", () => {
          changelogCards.forEach((c) => {
            c.classList.remove("active");
            c.querySelector(".card-inner").style.borderColor = "var(--border-subtle)";
            c.querySelector(".card-inner").style.boxShadow = "none";
            c.querySelector(".timeline-node").style.background = "var(--border-subtle)";
            c.querySelector(".timeline-node").style.transform = "scale(1)";
          });

          card.classList.add("active");
          card.querySelector(".card-inner").style.borderColor = "var(--accent)";
          card.querySelector(".card-inner").style.boxShadow = "var(--card-shadow)";
          card.querySelector(".timeline-node").style.background = "var(--accent)";
          card.querySelector(".timeline-node").style.transform = "scale(1.3)";

          const ver = card.dataset.version;
          if (diffData[ver]) {
            document.getElementById("diffTitle").textContent = diffData[ver].title;
            document.getElementById("diffFilename").textContent = diffData[ver].file;
            document.getElementById("diffCodeBlock").innerHTML = diffData[ver].code;
            document.getElementById("diffMetrics").innerHTML = diffData[ver].metrics;
          }
        });
      });

      const clFilterBtns = document.querySelectorAll("#changelogFilterGroup .filter-btn");
      clFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const category = btn.dataset.filter;
          changelogCards.forEach((card) => {
            const match = category === "all" || card.dataset.category === category;
            card.style.display = match ? "block" : "none";
          });
        });
      });

      const searchInput = document.getElementById("changelogSearch");
      if (searchInput) {
        searchInput.addEventListener("input", (e) => {
          const q = e.target.value.toLowerCase();
          changelogCards.forEach((card) => {
            const text = card.textContent.toLowerCase();
            card.style.display = text.includes(q) ? "block" : "none";
          });
        });
      }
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

      // Swap <main> content
      currentMain.replaceWith(nextMain);

      // Swap <footer> if present
      const nextFooter = nextDoc.querySelector("footer.site-footer");
      const currentFooter = document.querySelector("footer.site-footer");
      if (nextFooter && currentFooter) {
        currentFooter.replaceWith(nextFooter);
      }

      // Swap #projectModal if present on target page (e.g., projects.html)
      const existingModal = document.getElementById("projectModal");
      if (existingModal) existingModal.remove();
      const nextModal = nextDoc.getElementById("projectModal");
      if (nextModal) {
        document.body.appendChild(nextModal);
      }

      // Update document title & browser history
      document.title = nextDoc.title || document.title;
      if (pushHistory) {
        history.pushState({ url: targetUrl.href }, "", targetUrl.href);
      }

      // Close mobile nav, reset scroll, update active nav pill & re-bind page scripts
      if (navMenu) navMenu.classList.remove("open");
      window.scrollTo({ top: 0, behavior: "instant" });
      syncActiveNav(targetUrl.pathname);
      initPageContent();
    } catch {
      // Fallback to normal browser navigation (e.g., if running via local file://)
      window.location.href = targetUrl.href;
    } finally {
      isNavigating = false;
    }
  }

  // Prefetch internal pages on hover for instant zero-latency clicks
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

  // Intercept internal link clicks for zero-reload transitions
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

  // Support browser Back & Forward buttons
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
    { label: "Home — Overview", hint: "index.html", action: () => navigateTo("index.html") },
    { label: "Projects — All Builds", hint: "projects.html", action: () => navigateTo("projects.html") },
    { label: "MyGame — 1v1 C# Fighter Dossier", hint: "Spec 01", action: () => navigateTo("mygame.html") },
    { label: "STI Notifier — Web Utility Dossier", hint: "Spec 02", action: () => navigateTo("sti-notifier.html") },
    { label: "About Me — UMak BSCS & Skills", hint: "about.html", action: () => navigateTo("about.html") },
    { label: "Highlights — Leadership & Recognition", hint: "highlights.html", action: () => navigateTo("highlights.html") },
    { label: "Contact — Send a Message", hint: "contact.html", action: () => navigateTo("contact.html") },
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
        applyTheme(current === "dark" ? "light" : "dark", true);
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
