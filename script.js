/* ============================================================
   RevForge AI — script.js
   ============================================================ */

// ── Particle Background ──────────────────────────────────────
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.r = Math.random() * 1.5 + .3;
    this.vx = (Math.random() - .5) * .3;
    this.vy = (Math.random() - .5) * .3;
    this.alpha = Math.random() * .6 + .1;
    const cols = ['249,115,22', '34,211,238', '168,85,247'];
    this.color = cols[Math.floor(Math.random() * cols.length)];
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
    ctx.fill();
  }
}

for (let i = 0; i < 120; i++) particles.push(new Particle());

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  // draw connections
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 100) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(249,115,22,${.08 * (1 - dist / 100)})`;
        ctx.lineWidth = .5;
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ── Navbar Scroll ────────────────────────────────────────────
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// ── Mobile Menu ──────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ── Scroll Reveal ────────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ── Counter Animation ────────────────────────────────────────
function animateCounter(el, target, duration = 1500) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      if (window.api) {
        window.api.getStats().then(stats => {
          const mapping = {
            'Avg HP Increase': stats.avgHpIncrease,
            'Tunes Generated': stats.tunesGenerated,
            'Safe Tune Rate': stats.safeTuneRate
          };

          const statDivs = e.target.querySelectorAll('.stat');
          statDivs.forEach(div => {
            const label = div.querySelector('.stat-label').textContent;
            const targetVal = mapping[label];
            if (targetVal !== undefined) {
              const numEl = div.querySelector('.stat-num');
              animateCounter(numEl, targetVal);
            }
          });
        });
      }
      statsObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });
const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

// ── Hero Gauge Animation ─────────────────────────────────────
function setGauge(circleId, pct) {
  const circle = document.getElementById(circleId);
  if (!circle) return;
  const circumference = 314;
  const offset = circumference - (pct / 100) * circumference;
  circle.style.strokeDashoffset = offset;
}

setTimeout(() => {
  setGauge('hpCircle', 78);
  setGauge('tqCircle', 82);
  setGauge('efCircle', 94);
}, 600);

// Live gauge fluctuation
if (window.api) {
  window.api.subscribeToLiveTelemetry((data) => {
    const hpEl = document.getElementById('hpVal');
    const tqEl = document.getElementById('tqVal');
    const efEl = document.getElementById('efVal');

    if (hpEl) hpEl.textContent = data.hp;
    if (tqEl) tqEl.textContent = data.tq;
    if (efEl) efEl.textContent = data.ef;

    setGauge('hpCircle', (data.hp / 620) * 100);
    setGauge('tqCircle', (data.tq / 750) * 100);
    setGauge('efCircle', data.ef);
  });
}

// ── Mini Torque Curve Chart ──────────────────────────────────
function drawChart() {
  const c = document.getElementById('miniChart');
  if (!c) return;
  const x = c.getContext('2d');
  const W = c.width, H = c.height;

  const basePoints = [10, 20, 38, 55, 68, 75, 79, 78, 72, 60, 45, 30];
  let phase = 0;

  function frame() {
    x.clearRect(0, 0, W, H);
    const pts = basePoints.map((v, i) => {
      const noise = Math.sin(phase + i * 0.8) * 3;
      return Math.max(5, Math.min(90, v + noise));
    });

    // gradient fill
    const grad = x.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(249,115,22,.25)');
    grad.addColorStop(1, 'rgba(249,115,22,0)');

    x.beginPath();
    const xStep = W / (pts.length - 1);
    x.moveTo(0, H);
    pts.forEach((v, i) => {
      const px = i * xStep;
      const py = H - (v / 100) * H;
      if (i === 0) x.lineTo(px, py);
      else {
        const prevX = (i - 1) * xStep;
        const cpX = prevX + xStep / 2;
        x.bezierCurveTo(cpX, H - (pts[i - 1] / 100) * H, cpX, py, px, py);
      }
    });
    x.lineTo(W, H);
    x.fillStyle = grad;
    x.fill();

    // stroke line
    x.beginPath();
    pts.forEach((v, i) => {
      const px = i * xStep;
      const py = H - (v / 100) * H;
      if (i === 0) x.moveTo(px, py);
      else {
        const prevX = (i - 1) * xStep;
        const cpX = prevX + xStep / 2;
        x.bezierCurveTo(cpX, H - (pts[i - 1] / 100) * H, cpX, py, px, py);
      }
    });
    x.strokeStyle = '#f97316';
    x.lineWidth = 2.5;
    x.shadowColor = '#f97316';
    x.shadowBlur = 8;
    x.stroke();
    x.shadowBlur = 0;

    phase += 0.04;
    requestAnimationFrame(frame);
  }
  frame();
}
drawChart();

// ── Pricing Toggle ───────────────────────────────────────────
const billingToggle = document.getElementById('billingToggle');
if (billingToggle) {
  billingToggle.addEventListener('change', () => {
    const annual = billingToggle.checked;
    document.querySelectorAll('.price-num').forEach(el => {
      el.textContent = annual ? el.dataset.annual : el.dataset.monthly;
    });
  });
}

// ── Smooth Active Nav Highlight ──────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
const scrollSpy = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(a => a.style.color = '');
      const active = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
      if (active) active.style.color = '#f97316';
    }
  });
}, { rootMargin: '-40% 0px -40% 0px' });
sections.forEach(s => scrollSpy.observe(s));
