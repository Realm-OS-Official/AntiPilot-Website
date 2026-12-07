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

// Antigravity-style mouse-reactive particle field renderer
function initInteractiveParticles(canvasId, containerSelector, mode) {
  const canvas = document.getElementById(canvasId);
  const container = document.querySelector(containerSelector) || canvas?.parentElement;
  if (!canvas || !container) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let pointerActive = false;
  let time = 0;

  const heroPalette = [
    [66, 133, 244],  // Google blue
    [37, 99, 235],   // Cobalt
    [124, 58, 237],  // Violet
    [234, 67, 53],   // Red / coral
    [245, 158, 11],  // Warm gold accent
    [148, 163, 184]  // Subtle cool neutral
  ];

  const darkPalette = [
    [59, 130, 246],  // Bright cobalt
    [37, 99, 235],   // Deep blue
    [96, 165, 250],  // Sky blue
    [29, 78, 216],   // Royal blue
    [191, 219, 254]  // Crisp starlight tint
  ];

  function pickColor(nx, ny) {
    if (mode === "dark") {
      return darkPalette[Math.floor(Math.random() * darkPalette.length)];
    }
    // Bias hues smoothly across hero (cool blues left/center, coral/red/violet right)
    const r = Math.random();
    if (r < 0.18) return heroPalette[5];
    if (nx > 0.56) {
      if (ny < 0.52) return r < 0.65 ? heroPalette[3] : heroPalette[2];
      return r < 0.65 ? heroPalette[0] : heroPalette[2];
    }
    if (nx < 0.42) {
      return r < 0.72 ? heroPalette[0] : heroPalette[1];
    }
    return heroPalette[Math.floor(Math.random() * 4)];
  }

  function createParticles() {
    const count = mode === "dark" ? 300 : 340;
    const list = [];
    for (let i = 0; i < count; i++) {
      const bx = Math.random() * width;
      const by = Math.random() * height;
      const nx = bx / Math.max(1, width);
      const ny = by / Math.max(1, height);
      const col = pickColor(nx, ny);
      list.push({
        bx,
        by,
        x: bx,
        y: by,
        vx: 0,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        orbitSpeed: 0.35 + Math.random() * 0.65,
        orbitRadius: 4 + Math.random() * 14,
        size: mode === "dark" ? (0.9 + Math.random() * 1.4) : (1.1 + Math.random() * 1.5),
        dashLen: mode === "dark" ? 0 : (Math.random() < 0.35 ? 2.5 + Math.random() * 2.5 : 0),
        baseAlpha: mode === "dark" ? (0.28 + Math.random() * 0.62) : (0.22 + Math.random() * 0.55),
        r: col[0],
        g: col[1],
        b: col[2]
      });
    }
    return list;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    targetX = width * (mode === "dark" ? 0.68 : 0.5);
    targetY = height * (mode === "dark" ? 0.48 : 0.32);
    if (!pointerActive) {
      pointerX = targetX;
      pointerY = targetY;
    }
    particles = createParticles();
  }

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    targetX = clientX - rect.left;
    targetY = clientY - rect.top;
    pointerActive = true;
  }

  container.addEventListener("mousemove", (e) => updatePointer(e.clientX, e.clientY), { passive: true });
  container.addEventListener("touchmove", (e) => {
    if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  container.addEventListener("mouseleave", () => {
    pointerActive = false;
    targetX = width * (mode === "dark" ? 0.68 : 0.5);
    targetY = height * (mode === "dark" ? 0.48 : 0.32);
  });

  function draw() {
    time += 0.016;
    pointerX += (targetX - pointerX) * 0.14;
    pointerY += (targetY - pointerY) * 0.14;

    ctx.clearRect(0, 0, width, height);

    const influenceRadius = mode === "dark" ? 210 : 240;
    const ringRadius = mode === "dark" ? 84 : 96;

    for (const p of particles) {
      // Gentle living drift around base position
      const driftX = p.bx + Math.cos(time * p.orbitSpeed + p.phase) * p.orbitRadius;
      const driftY = p.by + Math.sin(time * p.orbitSpeed * 0.9 + p.phase) * p.orbitRadius;

      let goalX = driftX;
      let goalY = driftY;
      let proximityBoost = 0;

      if (pointerActive) {
        const dx = driftX - pointerX;
        const dy = driftY - pointerY;
        const dist = Math.hypot(dx, dy);

        if (dist < influenceRadius && dist > 0.001) {
          const factor = 1 - dist / influenceRadius;
          proximityBoost = factor;
          // Subtle orbital swirl + magnetic ring around the mouse cursor
          const ux = dx / dist;
          const uy = dy / dist;
          const push = dist < ringRadius ? (ringRadius - dist) * 0.85 : -factor * 18;
          const swirl = factor * 24;
          goalX += ux * push - uy * swirl;
          goalY += uy * push + ux * swirl;
        }
      }

      // Smooth spring integration
      p.vx = (p.vx + (goalX - p.x) * 0.09) * 0.78;
      p.vy = (p.vy + (goalY - p.y) * 0.09) * 0.78;
      p.x += p.vx;
      p.y += p.vy;

      const twinkle = 0.82 + 0.18 * Math.sin(time * 2.2 + p.phase);
      const alpha = Math.min(0.98, p.baseAlpha * twinkle + proximityBoost * 0.42);
      const radius = p.size + proximityBoost * 0.9;

      ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha.toFixed(3)})`;
      if (p.dashLen > 0) {
        const angle = Math.atan2(p.vy, p.vx) || p.phase;
        ctx.strokeStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.3, radius * 0.9);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + Math.cos(angle) * (p.dashLen + proximityBoost * 3), p.y + Math.sin(angle) * (p.dashLen + proximityBoost * 3));
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  draw();
}

initInteractiveParticles("heroParticles", ".hero", "hero");
initInteractiveParticles("bottomParticles", ".download-banner", "dark");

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
