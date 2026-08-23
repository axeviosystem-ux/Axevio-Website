/* =========================================================
   AXEVIO — shared site script
   Runs on: index, projects, services, about, contact
   (ai.html has its own self-contained script)
========================================================= */

const PROJECTS = [
  {
    id: "vextra",
    title: "VEXTRA IGCSE HUB",
    category: "education",
    categoryLabel: "EDUCATION",
    status: "live",
    desc: "Interactive IGCSE learning platform with past papers, study tools and student features.",
    longDesc: "VEXTRA organizes past papers and study material into one place, with a rank system that encourages consistent studying and a set of tools built specifically around IGCSE revision.",
    tags: ["HTML", "CSS", "JavaScript"]
  },
  {
    id: "watch-sim",
    title: "Apple Watch Simulator",
    category: "simulator",
    categoryLabel: "SIMULATOR",
    status: "live",
    desc: "Interactive Apple Watch-inspired interface and web simulation project.",
    longDesc: "A browser-based simulation of a smartwatch interface — built to explore how small-screen interaction design and animation translate to the web.",
    tags: ["HTML", "CSS", "JavaScript"]
  },
  {
    id: "zyntra",
    title: "ZYNTRA AI HUB",
    category: "ai",
    categoryLabel: "AI / WEB",
    status: "progress",
    desc: "AI-focused digital hub exploring modern tools and web experiences.",
    longDesc: "ZYNTRA is an ongoing exploration of AI-assisted interfaces — chat-style interaction, dynamic responses and a dashboard-style layout for future tools.",
    tags: ["HTML", "CSS", "JavaScript"]
  }
];

/* ---------- helpers ---------- */

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2600);
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- project cards ---------- */

function projectCardHTML(p, index) {
  const badgeClass = p.status === "live" ? "live" : "progress";
  const badgeLabel = p.status === "live" ? "Live" : "In Progress";
  return `
    <article class="project-card" data-category="${p.category}">
      <div class="project-visual">
        <div class="project-visual-inner">
          <span>${escapeHtml(p.categoryLabel)}</span>
          <strong>${escapeHtml(p.title)}</strong>
        </div>
      </div>
      <span class="badge ${badgeClass}"><i></i>${badgeLabel}</span>
      <div class="project-category">${escapeHtml(p.categoryLabel)}</div>
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.desc)}</p>
      <div class="project-tags">
        ${p.tags.map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join("")}
      </div>
      <div class="project-actions">
        <button type="button" class="project-btn primary" data-view="${index}">View Details</button>
        <a href="contact.html" class="project-btn">Discuss</a>
      </div>
    </article>`;
}

function renderProjects(containerId, list) {
  const box = document.getElementById(containerId);
  if (!box) return;
  if (!list.length) {
    box.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;">No projects match this filter yet.</p>`;
    return;
  }
  box.innerHTML = list.map((p) => projectCardHTML(p, PROJECTS.indexOf(p))).join("");
}

function initProjectModal() {
  const overlay = document.getElementById("pmOverlay");
  if (!overlay) return;

  const closeBtn = document.getElementById("pmClose");
  const titleEl = document.getElementById("pmTitle");
  const catEl = document.getElementById("pmCategory");
  const descEl = document.getElementById("pmDesc");
  const tagsEl = document.getElementById("pmTags");

  function open(project) {
    catEl.textContent = project.categoryLabel;
    titleEl.textContent = project.title;
    descEl.textContent = project.longDesc || project.desc;
    tagsEl.innerHTML = project.tags.map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join("");
    overlay.classList.add("open");
  }

  function close() {
    overlay.classList.remove("open");
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-view]");
    if (trigger) {
      const project = PROJECTS[Number(trigger.dataset.view)];
      if (project) open(project);
      return;
    }
    if (e.target === overlay) close();
  });

  closeBtn?.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

function initFilters() {
  const bar = document.querySelector(".filter-bar");
  if (!bar) return;

  bar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;

    bar.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    const list = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
    renderProjects("projectsGrid", list);
  });
}

/* ---------- loader ---------- */

function initLoader() {
  const loader = document.getElementById("loader");
  if (!loader) return;
  const hide = () => loader.classList.add("done");
  if (document.readyState === "complete") {
    setTimeout(hide, 400);
  } else {
    window.addEventListener("load", () => setTimeout(hide, 400));
    // Safety net in case 'load' is delayed by slow external resources
    setTimeout(hide, 2500);
  }
}

/* ---------- footer year ---------- */

function initYear() {
  const year = new Date().getFullYear();
  document.querySelectorAll("#year").forEach((el) => (el.textContent = year));
}

/* ---------- mobile nav ---------- */

function initMobileNav() {
  const menu = document.getElementById("menu");
  const nav = document.getElementById("navigation") || document.querySelector("nav");
  if (!menu || !nav) return;

  menu.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
    })
  );
}

/* ---------- page transitions ---------- */

function initPageTransitions() {
  document.querySelectorAll('a[href$=".html"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      if (a.target || a.hasAttribute("download")) return;
      const currentPage = location.pathname.split("/").pop();
      const targetPage = a.getAttribute("href");
      if (targetPage === currentPage) return;

      e.preventDefault();

      if (prefersReducedMotion()) {
        location.href = a.href;
        return;
      }

      document.body.animate(
        [{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }],
        { duration: 400 }
      );
      setTimeout(() => (location.href = a.href), 170);
    });
  });
}

/* ---------- scroll reveal ---------- */

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));
}

/* ---------- animated stat counters ---------- */

function initStatCounters() {
  const stats = document.querySelectorAll(".stat-number[data-count]");
  if (!stats.length) return;

  const animate = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion()) {
      el.textContent = target + suffix;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) {
    stats.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  stats.forEach((el) => observer.observe(el));
}

/* ---------- contact form ---------- */

function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("cfStatus");
  const message = document.getElementById("cfMessage");
  const counter = document.getElementById("cfCount");

  if (message && counter) {
    counter.textContent = message.value.length;
    message.addEventListener("input", () => {
      counter.textContent = message.value.length;
    });
  }

  function setStatus(kind, text) {
    if (!status) return;
    status.className = `form-status show ${kind}`;
    status.textContent = text;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const type = form.type.value;
    const msg = form.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !type || !msg) {
      setStatus("error", "Please fill in your name, email, project type and description.");
      return;
    }
    if (!emailPattern.test(email)) {
      setStatus("error", "That email address doesn't look quite right — please double-check it.");
      return;
    }

    const summary =
      `New AXEVIO project inquiry\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Project type: ${type}\n` +
      `Budget: ${form.budget.value || "Not specified"}\n` +
      `Timeline: ${form.deadline.value || "Not specified"}\n\n` +
      `${msg}`;

    let copied = false;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
        copied = true;
      }
    } catch (err) {
      copied = false;
    }

    // NOTE: This site has no connected backend, so nothing is sent to a
    // server automatically. We're upfront about that instead of faking it.
    setStatus(
      "success",
      copied
        ? "Thanks! This form isn't wired to a live backend yet, so your message has been copied to your clipboard — paste it into an email to reach AXEVIO."
        : "Thanks! This form isn't wired to a live backend yet — please copy your message manually and send it directly."
    );

    if (copied) showToast("Message copied to clipboard");
    form.reset();
    if (counter) counter.textContent = "0";
  });
}

/* ---------- init ---------- */

document.addEventListener("DOMContentLoaded", () => {
  initLoader();
  initYear();
  initMobileNav();
  initPageTransitions();
  initReveal();
  initStatCounters();
  initFilters();
  initProjectModal();
  initContactForm();

  renderProjects("projects", PROJECTS);       // homepage grid
  renderProjects("projectsGrid", PROJECTS);   // projects page grid
});