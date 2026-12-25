const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");

const savedTheme = localStorage.getItem("sp-theme");
if (savedTheme) {
  root.dataset.theme = savedTheme;
}
themeButton.setAttribute("aria-pressed", root.dataset.theme !== "light");

themeButton.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = nextTheme;
  localStorage.setItem("sp-theme", nextTheme);
  themeButton.setAttribute("aria-pressed", nextTheme === "dark");
});

const menuButton = document.querySelector(".menu-button");
const menuLinks = document.querySelectorAll(".mobile-menu a");

function setMenu(open) {
  root.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.setAttribute(
    "aria-label",
    open ? menuButton.dataset.closeLabel : menuButton.dataset.openLabel,
  );
}

menuButton.addEventListener("click", () => {
  setMenu(!root.classList.contains("menu-open"));
});

menuLinks.forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenu(false);
  }
});

function updateScrolled() {
  root.classList.toggle("scrolled", window.scrollY > 40);
}

window.addEventListener("scroll", updateScrolled, { passive: true });
updateScrolled();


const sphere = document.querySelector(".sphere");

if (sphere) {
  const ctx = sphere.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const STEP = 20;
  const TILT_X = (18 * Math.PI) / 180;
  const TILT_Z = (24 * Math.PI) / 180;
  const SEGMENTS = 120;
  const SPEED = (2 * Math.PI) / 180;
  const LAYERS = 16;
  const BACK_OPACITY = 0.05;
  const FRONT_OPACITY = 0.85;

  let spin = 0;
  let last = 0;
  let running = false;
  let visible = true;
  let frame = 0;

  function draw() {
    const size = sphere.clientWidth;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixels = Math.round(size * dpr);
    if (sphere.width !== pixels) {
      sphere.width = pixels;
      sphere.height = pixels;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const center = size / 2;
    const radius = size / 2 - 1;

    function project(phi, lambda) {
      const l = lambda + spin;
      const x = Math.cos(phi) * Math.sin(l);
      const y = Math.sin(phi);
      const z = Math.cos(phi) * Math.cos(l);
      const y1 = y * Math.cos(TILT_X) - z * Math.sin(TILT_X);
      const z1 = y * Math.sin(TILT_X) + z * Math.cos(TILT_X);
      const x2 = x * Math.cos(TILT_Z) - y1 * Math.sin(TILT_Z);
      const y2 = x * Math.sin(TILT_Z) + y1 * Math.cos(TILT_Z);
      return [center + radius * x2, center - radius * y2, z1];
    }

    const layers = Array.from({ length: LAYERS }, () => new Path2D());

    function addLine(points) {
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const depth = ((a[2] + b[2]) / 2 + 1) / 2;
        const index = Math.min(
          LAYERS - 1,
          Math.max(0, Math.floor(depth * LAYERS)),
        );
        layers[index].moveTo(a[0], a[1]);
        layers[index].lineTo(b[0], b[1]);
      }
    }

    for (let k = 0; k < 180; k += STEP) {
      const lambda = (k * Math.PI) / 180;
      const points = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const t = (i / SEGMENTS) * 2 * Math.PI;
        points.push(
          project(
            Math.asin(Math.sin(t)),
            Math.cos(t) >= 0 ? lambda : lambda + Math.PI,
          ),
        );
      }
      addLine(points);
    }

    const top = Math.floor(80 / STEP) * STEP;
    for (let p = -top; p <= top; p += STEP) {
      const phi = (p * Math.PI) / 180;
      const points = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        points.push(project(phi, (i / SEGMENTS) * 2 * Math.PI));
      }
      addLine(points);
    }

    const styles = getComputedStyle(sphere);
    ctx.strokeStyle = styles.color;
    ctx.lineWidth = parseFloat(styles.getPropertyValue("--sphere-line")) || 0.5;

    for (let k = 0; k < LAYERS; k++) {
      const d = (k + 0.5) / LAYERS;
      const ease = d * d * (3 - 2 * d);
      ctx.globalAlpha = BACK_OPACITY + (FRONT_OPACITY - BACK_OPACITY) * ease;
      ctx.stroke(layers[k]);
    }

    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function loop(time) {
    if (!running) return;
    if (!last || time - last >= 33) {
      if (last) spin += SPEED * Math.min((time - last) / 1000, 0.1);
      last = time;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }

  function update() {
    const shouldRun = visible && !reduceMotion.matches;
    if (shouldRun && !running) {
      running = true;
      last = 0;
      frame = requestAnimationFrame(loop);
    } else if (!shouldRun && running) {
      running = false;
      cancelAnimationFrame(frame);
    }
  }

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    update();
  }).observe(sphere);

  reduceMotion.addEventListener("change", update);
  window.addEventListener("resize", draw);
  themeButton.addEventListener("click", draw);

  draw();
  update();
}

const horizon = document.querySelector(".horizon");

if (horizon) {
  const hctx = horizon.getContext("2d");

  const STRENGTH = 0.7;

  function drawHorizon() {
    const w = horizon.clientWidth;
    const h = horizon.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (
      horizon.width !== Math.round(w * dpr) ||
      horizon.height !== Math.round(h * dpr)
    ) {
      horizon.width = Math.round(w * dpr);
      horizon.height = Math.round(h * dpr);
    }
    hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(horizon);
    const rgb = styles.color.match(/\d+/g).slice(0, 3).join(",");
    const HORIZON = parseFloat(styles.getPropertyValue("--horizon-y"));
    const COLUMNS = parseFloat(styles.getPropertyValue("--horizon-cols"));
    const ROWS = parseFloat(styles.getPropertyValue("--horizon-rows"));

    const horizonY = h * HORIZON;
    const centerX = w / 2;

    const gradient = hctx.createLinearGradient(0, horizonY, 0, h);
    gradient.addColorStop(0, `rgba(${rgb}, 0)`);
    gradient.addColorStop(0.25, `rgba(${rgb}, ${STRENGTH * 0.16})`);
    gradient.addColorStop(0.6, `rgba(${rgb}, ${STRENGTH * 0.4})`);
    gradient.addColorStop(1, `rgba(${rgb}, ${STRENGTH * 0.32})`);
    hctx.strokeStyle = gradient;
    hctx.lineWidth = 0.6;

    const depth = h - horizonY;
    const NEAR = 1;
    const FAR = 16;
    const screenX = (x, z) => centerX + (x / z) * depth;
    const screenY = (z) => horizonY + depth / z;
    const step = (w / depth / COLUMNS) * 2;
    const path = new Path2D();

    const span =
      Math.ceil(((Math.max(centerX, w - centerX) / depth) * FAR) / step) + 2;
    for (let k = -span; k <= span; k++) {
      const x = k * step;
      path.moveTo(screenX(x, NEAR * 0.5), screenY(NEAR * 0.5));
      path.lineTo(screenX(x, FAR), screenY(FAR));
    }

    for (let j = 0; j <= ROWS; j++) {
      const z = NEAR * Math.pow(FAR / NEAR, j / ROWS);
      const y = screenY(z);
      path.moveTo(0, y);
      path.lineTo(w, y);
    }

    hctx.stroke(path);
  }

  window.addEventListener("resize", drawHorizon);
  themeButton.addEventListener("click", drawHorizon);
  drawHorizon();
}
