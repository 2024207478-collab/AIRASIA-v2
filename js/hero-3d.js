/* ==========================================================================
   AIRASIA 3D FLIGHT ROUTE GLOBE (Three.js ES Module)
   Purpose : Renders an interactive 3D aviation globe in the Home hero
             with crimson AirAsia flight arcs across ASEAN hubs (KUL, SIN,
             BKK, CGK, MNL, HND, SYD) and animated aircraft pulses.
   ========================================================================== */

import * as THREE from 'three';

(function initAirAsiaGlobe() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;

  // Respect Text-Only mode or reduced motion preference
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.body.classList.contains('text-only')) return;

  // Try creating WebGLRenderer with graceful fallback
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGL unavailable, skipping 3D globe:', err);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.4, 5.4);

  // Soft studio lighting for sleek Red & White aviation look
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(5, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe31837, 1.1);
  rimLight.position.set(-5, -2, -4);
  scene.add(rimLight);

  // Main group so we can rotate globe + routes together
  const globeGroup = new THREE.Group();
  // Tilt slightly to frame Southeast Asia nicely
  globeGroup.rotation.y = -2.1;
  globeGroup.rotation.x = 0.25;
  scene.add(globeGroup);

  const RADIUS = 1.65;

  // 1. Sleek pearl-white core sphere
  const sphereGeo = new THREE.SphereGeometry(RADIUS, 48, 48);
  const sphereMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25
  });
  const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
  globeGroup.add(sphereMesh);

  // 2. Subtle crimson wireframe latitude/longitude grid shell
  const wireGeo = new THREE.SphereGeometry(RADIUS + 0.012, 24, 18);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xe31837,
    wireframe: true,
    transparent: true,
    opacity: 0.16
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  globeGroup.add(wireMesh);

  // 3. Outer atmospheric halo ring
  const ringGeo = new THREE.TorusGeometry(RADIUS + 0.34, 0.012, 16, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe31837,
    transparent: true,
    opacity: 0.28
  });
  const orbitRing = new THREE.Mesh(ringGeo, ringMat);
  orbitRing.rotation.x = Math.PI / 2.4;
  orbitRing.rotation.y = 0.22;
  globeGroup.add(orbitRing);

  // Helper: convert latitude & longitude (deg) to 3D sphere position
  function latLonToVec3(lat, lon, r) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  // Major AirAsia hubs (Kuala Lumpur hub + regional network)
  const hubs = {
    KUL: { lat: 2.74, lon: 101.70 },
    BKK: { lat: 13.91, lon: 100.60 },
    SIN: { lat: 1.36, lon: 103.99 },
    CGK: { lat: -6.12, lon: 106.65 },
    MNL: { lat: 14.51, lon: 121.02 },
    HND: { lat: 35.55, lon: 139.78 },
    SYD: { lat: -33.94, lon: 151.17 },
    DEL: { lat: 28.56, lon: 77.10 }
  };

  // Place glowing crimson beacons at each hub
  const beaconGeo = new THREE.SphereGeometry(0.042, 14, 14);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xe31837 });
  const kulMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  Object.entries(hubs).forEach(([code, coords]) => {
    const pos = latLonToVec3(coords.lat, coords.lon, RADIUS + 0.02);
    const dot = new THREE.Mesh(beaconGeo, code === 'KUL' ? kulMat : beaconMat);
    dot.position.copy(pos);
    if (code === 'KUL') dot.scale.setScalar(1.45);
    globeGroup.add(dot);
  });

  // Build curved 3D flight arcs from KUL to each destination
  const routeCurves = [];
  const jetMarkers = [];
  const jetGeo = new THREE.ConeGeometry(0.045, 0.14, 6);
  jetGeo.rotateX(Math.PI / 2); // Point cone forward along curve tangent
  const jetMat = new THREE.MeshStandardMaterial({
    color: 0xe31837,
    roughness: 0.3,
    metalness: 0.4
  });

  const kulPos = latLonToVec3(hubs.KUL.lat, hubs.KUL.lon, RADIUS + 0.02);

  ['BKK', 'CGK', 'MNL', 'HND', 'SYD', 'DEL'].forEach((destCode, idx) => {
    const destPos = latLonToVec3(hubs[destCode].lat, hubs[destCode].lon, RADIUS + 0.02);
    const mid = kulPos.clone().add(destPos).multiplyScalar(0.5);
    const dist = kulPos.distanceTo(destPos);
    mid.normalize().multiplyScalar(RADIUS + 0.25 + dist * 0.22);

    const curve = new THREE.QuadraticBezierCurve3(kulPos, mid, destPos);
    const points = curve.getPoints(48);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
    const arcMat = new THREE.LineBasicMaterial({
      color: 0xe31837,
      transparent: true,
      opacity: 0.72
    });
    const arcLine = new THREE.Line(arcGeo, arcMat);
    globeGroup.add(arcLine);

    const jet = new THREE.Mesh(jetGeo, jetMat);
    globeGroup.add(jet);

    routeCurves.push(curve);
    jetMarkers.push({
      mesh: jet,
      progress: idx * 0.16,
      speed: 0.18 + (idx % 3) * 0.04
    });
  });

  // Interactive mouse drag to spin the 3D globe
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetRotY = globeGroup.rotation.y;
  let targetRotX = globeGroup.rotation.x;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    targetRotY += dx * 0.008;
    targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + dy * 0.006));
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  // Responsive resize observer
  const parent = canvas.parentElement;
  function resize() {
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(parent);

  // Reusable vectors (zero per-frame allocations)
  const tmpPos = new THREE.Vector3();
  const tmpNext = new THREE.Vector3();
  let lastTime = performance.now();

  renderer.setAnimationLoop((now) => {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    // Gentle auto-rotation unless dragging or reduced-motion is enabled
    if (!isDragging && !prefersReduced && !document.body.classList.contains('reduce-motion')) {
      targetRotY += dt * 0.22;
    }

    globeGroup.rotation.y += (targetRotY - globeGroup.rotation.y) * 0.08;
    globeGroup.rotation.x += (targetRotX - globeGroup.rotation.x) * 0.08;
    orbitRing.rotation.z += dt * 0.15;

    // Move 3D jet cones along each flight route arc
    if (!prefersReduced && !document.body.classList.contains('reduce-motion')) {
      jetMarkers.forEach((item, i) => {
        item.progress = (item.progress + dt * item.speed) % 1;
        const curve = routeCurves[i];
        curve.getPointAt(item.progress, tmpPos);
        curve.getPointAt(Math.min(item.progress + 0.02, 1), tmpNext);
        item.mesh.position.copy(tmpPos);
        item.mesh.lookAt(tmpNext);
      });
    }

    renderer.render(scene, camera);
  });

  // Clean up GPU resources when leaving page
  window.addEventListener('beforeunload', () => {
    renderer.setAnimationLoop(null);
    ro.disconnect();
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    renderer.dispose();
  });
})();
