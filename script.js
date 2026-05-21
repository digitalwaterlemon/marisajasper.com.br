// Global variables and state
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorX = mouseX;
let cursorY = mouseY;
const cursor = document.getElementById('custom-cursor');
const cursorDot = document.getElementById('custom-cursor-dot');

let time = 0;

// Update mouse coordinates
window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

// Custom cursor smooth transition (lerp)
function updateCursor() {
  const dx = mouseX - cursorX;
  const dy = mouseY - cursorY;
  
  cursorX += dx * 0.15;
  cursorY += dy * 0.15;
  
  cursor.style.left = `${cursorX}px`;
  cursor.style.top = `${cursorY}px`;
  
  cursorDot.style.left = `${mouseX}px`;
  cursorDot.style.top = `${mouseY}px`;
  
  requestAnimationFrame(updateCursor);
}
updateCursor();

// Mouse hover effects on interactive elements
const interactables = 'a, button, .btn, .k-thumb, input[type="range"]';
document.addEventListener('mouseover', (e) => {
  if (e.target.closest(interactables)) {
    cursor.classList.add('hovered');
  }
});
document.addEventListener('mouseout', (e) => {
  if (e.target.closest(interactables)) {
    cursor.classList.remove('hovered');
  }
});
document.addEventListener('mousedown', () => {
  cursor.style.transform = 'translate(-50%, -50%) scale(0.8)';
});
document.addEventListener('mouseup', () => {
  cursor.style.transform = 'translate(-50%, -50%) scale(1)';
});


// ----------------------------------------------------
// Mouse Trail Canvas Particle System
// ----------------------------------------------------
const mouseCanvas = document.getElementById('mouse-canvas');
const mCtx = mouseCanvas.getContext('2d');
let particles = [];

function resizeMouseCanvas() {
  mouseCanvas.width = window.innerWidth;
  mouseCanvas.height = window.innerHeight;
}
resizeMouseCanvas();
window.addEventListener('resize', resizeMouseCanvas);

class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    // Random architectural shapes/dots velocity
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 1.5 - 0.5; // slight upward drift
    this.size = Math.random() * 4 + 1;
    this.maxLife = Math.random() * 50 + 30;
    this.life = this.maxLife;
    // Alternating between accent cyan and gold/lilac
    this.color = Math.random() > 0.5 ? '0, 245, 212' : '223, 178, 244';
    this.shape = Math.random() > 0.7 ? 'square' : 'circle';
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
  }

  draw(ctx) {
    const alpha = this.life / this.maxLife;
    ctx.fillStyle = `rgba(${this.color}, ${alpha * 0.45})`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = `rgba(${this.color}, ${alpha})`;

    ctx.beginPath();
    if (this.shape === 'square') {
      ctx.rect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
    } else {
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.shadowBlur = 0; // reset
  }
}

// Generate particles on mouse move
let lastMousePos = { x: 0, y: 0 };
window.addEventListener('mousemove', (e) => {
  const dist = Math.hypot(e.clientX - lastMousePos.x, e.clientY - lastMousePos.y);
  if (dist > 8) {
    particles.push(new Particle(e.clientX, e.clientY));
    lastMousePos = { x: e.clientX, y: e.clientY };
  }
});

function animateParticles() {
  mCtx.clearRect(0, 0, mouseCanvas.width, mouseCanvas.height);
  
  // Update and draw particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    if (p.life <= 0) {
      particles.splice(i, 1);
    } else {
      p.draw(mCtx);
    }
  }
  
  requestAnimationFrame(animateParticles);
}
animateParticles();


// ----------------------------------------------------
// Interactive Kaleidoscope Canvas
// ----------------------------------------------------
const kCanvas = document.getElementById('k-canvas');
const kCtx = kCanvas.getContext('2d');
let kWidth, kHeight, kRadius;

// Kaleidoscope Config Controls
const slicesInput = document.getElementById('slices');
const zoomInput = document.getElementById('zoom');
const rotationInput = document.getElementById('rotation');

const sliceValText = document.getElementById('slice-val');
const zoomValText = document.getElementById('zoom-val');
const rotationValText = document.getElementById('rotation-val');

// Load Images
const imageUrls = [
  'assets/gallery_1.png',
  'assets/gallery_2.png',
  'assets/gallery_3.png',
  'assets/gallery_4.png'
];
const loadedImages = [];
let activeImgIndex = 0;
let imagesLoadedCount = 0;

// Track kaleidoscope local mouse
let kMouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

function resizeKaleidoscope() {
  const wrapper = kCanvas.parentElement;
  kWidth = wrapper.clientWidth;
  kHeight = wrapper.clientHeight;
  
  // Set resolution based on device pixel ratio for crystal clear rendering
  const dpr = window.devicePixelRatio || 1;
  kCanvas.width = kWidth * dpr;
  kCanvas.height = kHeight * dpr;
  kCtx.scale(dpr, dpr);
  
  kRadius = Math.sqrt(kWidth * kWidth + kHeight * kHeight) / 2;
  
  // Reset mouse to center initially
  kMouse.targetX = kWidth / 2;
  kMouse.targetY = kHeight / 2;
}

// Track mouse position relative to canvas wrapper
kCanvas.parentElement.addEventListener('mousemove', (e) => {
  const rect = kCanvas.getBoundingClientRect();
  kMouse.targetX = e.clientX - rect.left;
  kMouse.targetY = e.clientY - rect.top;
});

// Touch support for mobile
kCanvas.parentElement.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) {
    const rect = kCanvas.getBoundingClientRect();
    kMouse.targetX = e.touches[0].clientX - rect.left;
    kMouse.targetY = e.touches[0].clientY - rect.top;
  }
});

// Load the imagery
imageUrls.forEach((url, index) => {
  const img = new Image();
  img.src = url;
  img.onload = () => {
    loadedImages[index] = img;
    imagesLoadedCount++;
    if (imagesLoadedCount === imageUrls.length) {
      // All loaded, start the loop
      resizeKaleidoscope();
      window.addEventListener('resize', resizeKaleidoscope);
      animateKaleidoscope();
    }
  };
});

function drawSlice(ctx, img, cx, cy, radius, sliceIndex, numSlices, mousePos, zoom, baseRotation) {
  const angle = (2 * Math.PI) / numSlices;
  
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sliceIndex * angle);
  
  if (sliceIndex % 2 === 1) {
    ctx.scale(1, -1);
  }
  
  // Clip triangular slice
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(radius, 0);
  ctx.lineTo(radius * Math.cos(angle), radius * Math.sin(angle));
  ctx.closePath();
  ctx.clip();
  
  // Calculate relative displacement based on mouse movement
  const tx = (mousePos.x - cx) * 1.6;
  const ty = (mousePos.y - cy) * 1.6;
  
  ctx.rotate(baseRotation * Math.PI / 180);
  ctx.scale(zoom, zoom);
  
  // Image sizing
  const w = img.width;
  const h = img.height;
  const imgScale = Math.max((radius * 2.2) / w, (radius * 2.2) / h);
  
  ctx.translate(tx, ty);
  ctx.rotate(time * 0.0003); // very slow rotation over time for kinetic feel
  ctx.drawImage(img, -w*imgScale/2, -h*imgScale/2, w*imgScale, h*imgScale);
  
  ctx.restore();
}

function animateKaleidoscope() {
  time += 16; // approximate delta

  // Smooth mouse interpolation for fluid kaleidoscope movement
  kMouse.x += (kMouse.targetX - kMouse.x) * 0.08;
  kMouse.y += (kMouse.targetY - kMouse.y) * 0.08;

  const numSlices = parseInt(slicesInput.value);
  const zoom = parseFloat(zoomInput.value);
  const baseRotation = parseFloat(rotationInput.value);
  
  // Update control value texts
  sliceValText.textContent = numSlices;
  zoomValText.textContent = zoom.toFixed(1);
  rotationValText.textContent = baseRotation;

  // Clear Canvas
  kCtx.fillStyle = '#000000';
  kCtx.fillRect(0, 0, kWidth, kHeight);

  if (loadedImages[activeImgIndex]) {
    const cx = kWidth / 2;
    const cy = kHeight / 2;
    
    // Draw each sliced mirror segment
    for (let i = 0; i < numSlices; i++) {
      drawSlice(kCtx, loadedImages[activeImgIndex], cx, cy, kRadius, i, numSlices, kMouse, zoom, baseRotation);
    }
  }

  requestAnimationFrame(animateKaleidoscope);
}

// Handle Image Selector
const thumbnails = document.querySelectorAll('.k-thumb');
thumbnails.forEach((thumb) => {
  thumb.addEventListener('click', () => {
    thumbnails.forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');
    activeImgIndex = parseInt(thumb.getAttribute('data-index'));
  });
});


// ----------------------------------------------------
// Navigation & Section Highlighting (Scroll Spy)
// ----------------------------------------------------
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

const observerOptions = {
  root: null,
  rootMargin: '-50% 0px -50% 0px', // triggers when section covers middle of viewport
  threshold: 0
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const activeId = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        if (link.getAttribute('href') === `#${activeId}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  });
}, observerOptions);

sections.forEach(section => {
  observer.observe(section);
});
