/* 30THIRTY — The Crown Room. Roberto's glitter-crown logo, spinning in 3D.
   Technique: the cut-out logo (assets/logo-cut.png) stacked on N planes -> a slab
   with real thickness; unlit materials keep the glitter photo look. */
(function () {
  'use strict';
  if (!window.THREE || !window.WebGLRenderingContext) {
    document.documentElement.classList.add('no3d');
    return;
  }

  var canvas = document.getElementById('stage');
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) {
    document.documentElement.classList.add('no3d');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;

  var scene = new THREE.Scene();
  scene.background = null; // transparent canvas -> page type can sit BEHIND the crown
  scene.fog = new THREE.Fog(0x0a0a0a, 8, 16);

  var BASE_Y = 0;  // crown dead-center in frame
  var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.set(0, BASE_Y + 0.15, 6.2);

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------- the logo slab ----------------
  var logo = new THREE.Group();
  scene.add(logo);

  // homepage hero uses the crown alone (big type below supplies the wordmark);
  // crown.html overrides via data-tex to show the full logo
  var TEX = canvas.dataset.tex || 'assets/crown-only.png';
  var CROWN_ONLY = TEX.indexOf('crown-only') >= 0;
  var ASPECT = CROWN_ONLY ? 673 / 486 : 1029 / 1000;
  var W = CROWN_ONLY ? 2.55 : 3.0, H = W / ASPECT;
  var LAYERS = 14, DEPTH = 0.12;

  new THREE.TextureLoader().load(TEX, function (tex) {
    // la foto fija se quita solo cuando la corona 3D ya cargo
    if (canvas.dataset.caja) document.documentElement.classList.add('con3d');
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    var geo = new THREE.PlaneGeometry(W, H);
    for (var i = 0; i < LAYERS; i++) {
      var f = i / (LAYERS - 1);                 // 0 back .. 1 front
      var outer = (i === 0 || i === LAYERS - 1);
      var m = new THREE.MeshBasicMaterial({
        map: tex, transparent: true, alphaTest: 0.28,
        side: THREE.DoubleSide,
        color: outer ? 0xffffff : 0x86723d      // darker core = metal edge when turning
      });
      var p = new THREE.Mesh(geo, m);
      p.position.z = -DEPTH / 2 + f * DEPTH;
      if (i === 0) p.scale.x = -1;              // back face mirrored -> wordmark reads right from behind
      logo.add(p);
    }
  });

  logo.position.y = BASE_Y;

  // glow pedestal
  var glow = new THREE.Mesh(
    new THREE.CircleGeometry(1.9, 48),
    new THREE.MeshBasicMaterial({ color: 0xe6c04c, transparent: true, opacity: 0.05 })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = BASE_Y - 1.5;
  scene.add(glow);

  // ---------------- gold dust ----------------
  var particles = (function () {
    var N = 350, pos = new Float32Array(N * 3), speed = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
      speed[i] = 0.15 + Math.random() * 0.5;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var m = new THREE.PointsMaterial({ color: 0xe6c04c, size: 0.02, transparent: true, opacity: 0.65, depthWrite: false });
    var pts = new THREE.Points(g, m);
    pts.userData = { speed: speed, N: N };
    scene.add(pts);
    return pts;
  })();

  // ---------------- interaction ----------------
  var velY = reduced ? 0 : 0.35;   // auto-spin rad/s
  var dragging = false, lastX = 0, lastY = 0, tiltX = 0;
  var pointerNX = 0, pointerNY = 0;
  var hint = document.getElementById('hint');

  canvas.addEventListener('pointerdown', function (e) {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    canvas.classList.add('dragging');
    if (hint) hint.classList.add('gone');
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    pointerNX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNY = (e.clientY / window.innerHeight) * 2 - 1;
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    logo.rotation.y += dx * 0.008;
    tiltX = THREE.MathUtils.clamp(tiltX + dy * 0.004, -0.45, 0.45);
    velY = dx * 0.35; // fling
  });
  function soltar() { dragging = false; canvas.classList.remove('dragging'); }
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);

  // ---------------- resize / loop ----------------
  // data-caja: la corona vive dentro de una seccion y se apaga cuando no se ve
  var caja = !!canvas.dataset.caja, visible = true, corriendo = false;
  if (caja && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !corriendo) { corriendo = true; clock.getDelta(); requestAnimationFrame(tick); }
    }).observe(canvas);
  }
  function resize() {
    var w = caja ? canvas.clientWidth : window.innerWidth, h = caja ? canvas.clientHeight : window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    logo.scale.setScalar(camera.aspect < 0.75 ? 0.72 : 1.0);
  }
  window.addEventListener('resize', resize);
  resize();

  var clock = new THREE.Clock();
  function tick() {
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    if (!dragging) {
      var target = reduced ? 0 : 0.35;
      velY += (target - velY) * Math.min(1, dt * 1.2);
      logo.rotation.y += velY * dt;
      tiltX += (0.06 - tiltX) * Math.min(1, dt * 1.5);
    }
    logo.rotation.x = tiltX;
    if (!reduced) logo.position.y = BASE_Y + Math.sin(t * 0.9) * 0.07;

    camera.position.x += ((pointerNX * 0.35) - camera.position.x) * 0.04;
    camera.position.y += ((BASE_Y + 0.15 - pointerNY * 0.25) - camera.position.y) * 0.04;
    camera.lookAt(0, BASE_Y - 0.05, 0);

    if (!reduced) {
      var p = particles.geometry.attributes.position;
      var sp = particles.userData.speed;
      for (var i = 0; i < particles.userData.N; i++) {
        var y = p.getY(i) + sp[i] * dt * 0.35;
        if (y > 3.6) y = -3.6;
        p.setY(i, y);
      }
      p.needsUpdate = true;
      particles.material.opacity = 0.5 + Math.sin(t * 1.3) * 0.15;
    }

    renderer.render(scene, camera);
    if (visible) requestAnimationFrame(tick); else corriendo = false;
  }
  corriendo = true;
  requestAnimationFrame(tick);
})();
