// Sticky navbar border on scroll
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  navbar?.classList.toggle("scrolled", window.scrollY > 8);
}, { passive: true });

// Announcement dismiss
const bar = document.getElementById("announcementBar");
document.getElementById("closeAnnouncement")?.addEventListener("click", () => {
  if (bar) bar.style.display = "none";
});

// Mobile drawer
const menuBtn = document.getElementById("mobileMenuBtn");
const drawer = document.getElementById("mobileDrawer");
menuBtn?.addEventListener("click", () => {
  if (!drawer) return;
  const open = drawer.hasAttribute("hidden");
  if (open) {
    drawer.removeAttribute("hidden");
    menuBtn.setAttribute("aria-expanded", "true");
  } else {
    drawer.setAttribute("hidden", "");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

// Copy CLI command button
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const text = btn.getAttribute("data-copy");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const orig = btn.textContent;
      btn.textContent = "Copied command ✓";
      setTimeout(() => { btn.textContent = orig; }, 1800);
    } catch {}
  });
});

// Radial particle field renderer (Antigravity-inspired oriented dashes)
function initParticles(canvasId, mode) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let pointerX = 0.5;
  let pointerY = 0.4;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = mode === "dark" ? 180 : 260;
    particles = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.14 + Math.random() * 0.86;
      return {
        angle,
        dist,
        speed: 0.0004 + Math.random() * 0.0007,
        len: 3 + Math.random() * 5,
        alpha: 0.25 + Math.random() * 0.55
      };
    });
  }

  function colorForPosition(nx) {
    if (mode === "dark") {
      return `rgba(59, 130, 246, `;
    }
    if (nx < 0.42) return "rgba(37, 99, 235, ";
    if (nx < 0.62) return "rgba(124, 58, 237, ";
    return "rgba(239, 68, 68, ";
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const cx = width * (0.5 + (pointerX - 0.5) * 0.04);
    const cy = height * (mode === "dark" ? 0.52 : 0.36);
    const maxR = Math.hypot(width * 0.55, height * 0.65);

    for (const p of particles) {
      p.dist += p.speed;
      if (p.dist > 1.05) p.dist = 0.14;

      const r = p.dist * maxR;
      const x = cx + Math.cos(p.angle) * r;
      const y = cy + Math.sin(p.angle) * r;
      if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;

      const nx = x / Math.max(1, width);
      const fade = Math.min(1, (p.dist - 0.14) * 4) * (1 - Math.max(0, p.dist - 0.8) * 3.5);
      const a = Math.max(0.05, p.alpha * fade);

      ctx.strokeStyle = `${colorForPosition(nx)}${a.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(p.angle) * p.len, y + Math.sin(p.angle) * p.len);
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  if (mode === "hero") {
    window.addEventListener("mousemove", (e) => {
      pointerX = e.clientX / Math.max(1, window.innerWidth);
      pointerY = e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });
  }

  resize();
  draw();
}

initParticles("heroParticles", "hero");
initParticles("bottomParticles", "dark");

// Real Demo Video Showcase Controls
const demoVideo = document.getElementById("demoVideo");
const videoFabBtn = document.getElementById("videoFabBtn");
const videoFabIcon = document.getElementById("videoFabIcon");
const speedToggleBtn = document.getElementById("speedToggleBtn");
const chapterBtns = Array.from(document.querySelectorAll("[data-seek]"));

function syncFabIcon() {
  if (!demoVideo || !videoFabIcon) return;
  videoFabIcon.textContent = demoVideo.paused ? "▶" : "❚❚";
}

videoFabBtn?.addEventListener("click", () => {
  if (!demoVideo) return;
  if (demoVideo.paused) {
    demoVideo.play().catch(() => {});
  } else {
    demoVideo.pause();
  }
});

demoVideo?.addEventListener("play", syncFabIcon);
demoVideo?.addEventListener("pause", syncFabIcon);
demoVideo?.addEventListener("timeupdate", () => {
  if (!demoVideo) return;
  const t = demoVideo.currentTime;
  let activeBtn = chapterBtns[0];
  for (const btn of chapterBtns) {
    const seekVal = Number(btn.getAttribute("data-seek") || 0);
    if (t >= seekVal - 0.5) activeBtn = btn;
  }
  chapterBtns.forEach((b) => b.classList.toggle("active", b === activeBtn));
});

chapterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!demoVideo) return;
    const seek = Number(btn.getAttribute("data-seek") || 0);
    demoVideo.currentTime = seek;
    demoVideo.play().catch(() => {});
  });
});

let fastSpeed = false;
speedToggleBtn?.addEventListener("click", () => {
  if (!demoVideo || !speedToggleBtn) return;
  fastSpeed = !fastSpeed;
  demoVideo.playbackRate = fastSpeed ? 2.0 : 1.0;
  speedToggleBtn.classList.toggle("active", fastSpeed);
  speedToggleBtn.textContent = fastSpeed ? "2× Speed (On)" : "2× Speed";
});
