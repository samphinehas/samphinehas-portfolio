// ============================================================
// Custom cursor (no external deps)
// ============================================================
(function initCursor(){
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
  });

  function animateRing(){
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  document.querySelectorAll('a, button, .magnetic, [data-tilt]').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
})();

// ============================================================
// Magnetic buttons (no external deps)
// ============================================================
(function initMagnetic(){
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0,0)';
    });
  });
})();

// ============================================================
// 3D tilt on project visuals (no external deps)
// ============================================================
(function initTilt(){
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateY(0) rotateX(0) scale(1)';
    });
  });
})();

// ============================================================
// GSAP scroll reveals — only runs if GSAP actually loaded.
// Elements are visible by default (see CSS), so no GSAP = still a
// fully readable, just non-animated, page.
// ============================================================
(function initReveals(){
  if (typeof gsap === 'undefined') {
    console.warn('GSAP not available — showing static (non-animated) content.');
    return;
  }
  try {
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('js-ready');
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none reverse'
        }
      });
    });

    gsap.utils.toArray('.skill-card').forEach((el, i) => {
      gsap.from(el, {
        opacity: 0, y: 24, duration: 0.6, delay: i * 0.06,
        scrollTrigger: { trigger: el, start: 'top 90%' }
      });
    });
  } catch (err) {
    console.warn('Scroll reveal setup failed, content remains statically visible.', err);
  }
})();

// ============================================================
// Three.js hero neural constellation — only runs if THREE loaded.
// Hero text/CTAs are already visible in the HTML regardless.
// ============================================================
(function initHeroScene(){
  if (typeof THREE === 'undefined') {
    console.warn('Three.js not available — hero renders without the particle scene.');
    return;
  }
  try {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 60;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const PARTICLE_COUNT = window.innerWidth < 760 ? 55 : 130;
    const RANGE = 70;
    const positions = [];
    const velocities = [];

    const geometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = (Math.random() - 0.5) * RANGE * 2;
      const y = (Math.random() - 0.5) * RANGE * 1.2;
      const z = (Math.random() - 0.5) * RANGE;
      posArray[i * 3] = x;
      posArray[i * 3 + 1] = y;
      posArray[i * 3 + 2] = z;
      positions.push({ x, y, z });
      velocities.push({
        x: (Math.random() - 0.5) * 0.03,
        y: (Math.random() - 0.5) * 0.03,
        z: (Math.random() - 0.5) * 0.03
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0x6EF3D6,
      size: 1.6,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true
    });
    const points = new THREE.Points(geometry, particleMaterial);
    scene.add(points);

    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x6EF3D6,
      transparent: true,
      opacity: 0.12
    });
    const lineGeometry = new THREE.BufferGeometry();
    let lineMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lineMesh);

    const MAX_DIST = 18;

    function updateLines() {
      const linePositions = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        for (let j = i + 1; j < PARTICLE_COUNT; j++) {
          const dx = positions[i].x - positions[j].x;
          const dy = positions[i].y - positions[j].y;
          const dz = positions[i].z - positions[j].z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < MAX_DIST) {
            linePositions.push(positions[i].x, positions[i].y, positions[i].z);
            linePositions.push(positions[j].x, positions[j].y, positions[j].z);
          }
        }
      }
      lineGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePositions), 3));
      lineGeometry.attributes.position.needsUpdate = true;
    }

    updateLines();

    let targetRotX = 0, targetRotY = 0;
    window.addEventListener('mousemove', (e) => {
      targetRotY = (e.clientX / window.innerWidth - 0.5) * 0.4;
      targetRotX = (e.clientY / window.innerHeight - 0.5) * 0.25;
    });

    let frame = 0;
    function animate() {
      requestAnimationFrame(animate);
      frame++;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        positions[i].x += velocities[i].x;
        positions[i].y += velocities[i].y;
        positions[i].z += velocities[i].z;

        if (Math.abs(positions[i].x) > RANGE) velocities[i].x *= -1;
        if (Math.abs(positions[i].y) > RANGE * 0.6) velocities[i].y *= -1;
        if (Math.abs(positions[i].z) > RANGE * 0.5) velocities[i].z *= -1;

        posArray[i * 3] = positions[i].x;
        posArray[i * 3 + 1] = positions[i].y;
        posArray[i * 3 + 2] = positions[i].z;
      }
      geometry.attributes.position.needsUpdate = true;

      if (frame % 4 === 0) updateLines();

      points.rotation.y += (targetRotY - points.rotation.y) * 0.02 + 0.0006;
      points.rotation.x += (targetRotX - points.rotation.x) * 0.02;
      lineMesh.rotation.y = points.rotation.y;
      lineMesh.rotation.x = points.rotation.x;

      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  } catch (err) {
    console.warn('Hero particle scene failed to initialize.', err);
  }
})();
