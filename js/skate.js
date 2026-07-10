/* =====================================================================
   30THIRTY — SCROLL-TO-LAND SKATE SCENE
   ---------------------------------------------------------------------
   A gold line-art skater rides in, ollies off a ledge, kickflips down a
   set of stairs, and LANDS — and the landing reveals the Drop 001 teaser.
   Driven entirely by scroll position through the .skate-stage section.
   Self-contained, no libraries, transform/opacity only (GPU-friendly).
   ===================================================================== */
(function () {
  var stage  = document.getElementById('skateStage');
  var scene  = document.getElementById('skateScene');
  var skater = document.getElementById('skater');
  var board  = document.getElementById('sk-board');
  var rider  = document.getElementById('sk-rider');
  var reveal = document.getElementById('skReveal');
  var hint   = document.getElementById('skHint');
  if (!stage || !skater) return;

  var wheels = skater.querySelectorAll('.sk-wheel');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp  = function (a, b, t) { return a + (b - a) * t; };
  var ease  = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var seg   = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };

  var W = 0, H = 0;
  function measure() { W = scene.clientWidth; H = scene.clientHeight; }
  measure();

  // Returns the skater pose for scroll progress p (0..1).
  function pose(p) {
    var CW = skater.clientWidth, CH = skater.clientHeight;
    var foot = CH * 0.85;                  // wheels sit ~85% down the sprite
    var topY = H * 0.52 - foot;            // board on the ledge surface (52%)
    var groundY = H * 0.72 - foot;         // board on the lower ground (72%)
    var inX = -CW;
    var edgeX = W * 0.40 - CW * 0.5;       // lip of the stairs
    var landX = W * 0.64 - CW * 0.5;       // landing spot on the ground
    var outX = W * 0.82 - CW * 0.5;        // rolls out to here
    var x, y, rot = 0, brot = 0, rrot = 0, t, e;

    if (p < 0.30) {                        // roll in along the ledge
      t = seg(p, 0, 0.30);
      x = lerp(inX, edgeX, t); y = topY;
    } else if (p < 0.42) {                 // crouch + ollie pop
      t = ease(seg(p, 0.30, 0.42));
      x = lerp(edgeX, edgeX + W * 0.04, t);
      y = lerp(topY, topY - H * 0.09, t);
      rot = lerp(0, -14, t); rrot = lerp(0, -7, t);
    } else if (p < 0.72) {                 // airborne arc + kickflip over the stairs
      t = seg(p, 0.42, 0.72); e = ease(t);
      x = lerp(edgeX + W * 0.04, landX, e);
      y = lerp(topY - H * 0.09, groundY, e) - Math.sin(Math.PI * t) * H * 0.18;
      brot = 360 * ease(t);                // the flip
      rot = lerp(-14, 5, e);
      rrot = Math.sin(Math.PI * t) * 9;    // rider tucks
    } else if (p < 0.85) {                 // land + compress
      t = ease(seg(p, 0.72, 0.85));
      x = lerp(landX, landX + W * 0.04, t); y = groundY;
      rot = lerp(5, 0, t); brot = 360;
      rrot = Math.sin(Math.PI * seg(p, 0.72, 0.85)) * 5;
    } else {                               // roll out
      t = ease(seg(p, 0.85, 1));
      x = lerp(landX + W * 0.04, outX, t); y = groundY; brot = 360;
    }
    return { x: x, y: y, rot: rot, brot: brot, rrot: rrot };
  }

  var raf = 0;
  function frame() {
    raf = 0;
    var rect = stage.getBoundingClientRect();
    var total = stage.offsetHeight - window.innerHeight;
    var p = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
    var q = reduce ? 0.95 : p;             // reduced-motion: just show the landed scene

    var s = pose(q);
    skater.style.transform = 'translate3d(' + s.x + 'px,' + s.y + 'px,0) rotate(' + s.rot + 'deg)';
    board.style.transform = 'rotate(' + s.brot + 'deg)';
    rider.style.transform = 'rotate(' + s.rrot + 'deg)';
    var spin = q * 1900;                    // wheels roll while grounded
    for (var i = 0; i < wheels.length; i++) wheels[i].style.transform = 'rotate(' + spin + 'deg)';

    reveal.classList.toggle('show', q >= 0.86);
    if (hint) hint.style.opacity = String(clamp(1 - p * 6, 0, 1));
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  measure(); frame();
})();
