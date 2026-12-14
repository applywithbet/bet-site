/* Bet: the mobile app section ("Doom scroll for jobs", <section class="pocket" id="phone">), lifted out of the
   applywithbet.com landing page with its own styles in phone.css. A plain script for the end of <body>: it looks for
   #phone and does nothing if the section isn't on the page. It runs everything the section needs and nothing else:
   the reveal as the section scrolls in, the phone's app and the step switching, the liquid glass on the phone's bars,
   and pausing the endless loops while the section is off screen. It sets no classes on <html> or <body>, needs no
   smooth-scrolling library and reads no other part of the page. */
(function () {
  if (typeof document === 'undefined') return;

  function start() {
    var sec = document.getElementById('phone');
    if (!sec || sec.__pkWired) return;
    sec.__pkWired = true;
    reveal(sec);
    offscreen(sec);
    // The phone's app is built (and measured) once the browser is idle after the page has loaded, or as soon as the
    // section comes within a screen of the window if that's sooner, so building it doesn't hold up the first frames.
    var built = false, near = null;
    function build() {
      if (built) return;
      built = true;
      if (near) near.disconnect();
      phone(sec);
      glass(sec);
    }
    if ('IntersectionObserver' in window) {
      near = new IntersectionObserver(function (en) { if (en[en.length - 1].isIntersecting) build(); }, { rootMargin: '100% 0px' });
      near.observe(sec);
    }
    // On the main page that wait starts after its head has made its entrance (chrome.js's window.betIntro, then the
    // 1.3s the title takes), so the build can't land in the middle of it.
    var idle = function () { if (window.requestIdleCallback) requestIdleCallback(build, { timeout: 1500 }); else setTimeout(build, 300); };
    if (window.betIntro && window.betIntro.then) window.betIntro.then(function () { setTimeout(idle, 1300); });
    else idle();
  }

  // Scroll reveals: only things below the first screen wait to animate in (.pk-pending, see phone.css). The section
  // marks them data-pk-reveal, not data-reveal, so a page's own reveal script and styles leave them alone. Which ones
  // are below the first screen an IntersectionObserver says (its first report, with the bottom 5% of the window left
  // out), so the page isn't measured while it loads.
  function reveal(sec) {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || calm) return;
    var reveals = Array.prototype.slice.call(sec.querySelectorAll('[data-pk-reveal]'));
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.remove('pk-pending'); rio.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    var first = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        first.unobserve(en.target);
        if (!en.isIntersecting && en.boundingClientRect.top > 0) { en.target.classList.add('pk-pending'); rio.observe(en.target); }
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(function (el) { first.observe(el); });
  }

  // Off screen, nothing animates: the section's endless little loops (a pulse, a spinner) pause while it is out
  // of view (.pk-anim-off, see phone.css), and start again just before it comes back.
  function offscreen(sec) {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('pk-anim-off', !en.isIntersecting); });
    }, { rootMargin: '15% 0px' }).observe(sec);
  }

  // Liquid glass on the phone's bars (.ph-glass), as the site's glass script does it. The CSS draws the glass; this
  // adds what CSS cannot. Refraction, in Chromium on a desktop: an SVG filter drawn to each piece's exact size bends
  // what is behind the rim inward like the curved edge of a lens and splits it a little into colours, while the
  // middle stays frosted; other browsers keep the frost. Light, with a mouse: the rim light and the sheen follow the
  // pointer (--lg-x, --lg-y), easing after it.
  function glass(sec) {
    var fine = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
    var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var wide = !!(window.matchMedia && matchMedia('(min-width: 768px)').matches);
    var brands = navigator.userAgentData && navigator.userAgentData.brands;
    var chromium = !!(brands && brands.some(function (b) { return /Chromium/.test(b.brand); }));
    var lit = [], litWired = false, litRaf = 0, lx = -1, ly = -1, lgN = 0;
    // Every piece's box is read first and every light written after, so a frame lays the page out once at most; a
    // value that hasn't changed isn't written again. Off screen (.pk-anim-off) nothing is done.
    function relight() {
      litRaf = 0;
      if (sec.classList.contains('pk-anim-off')) return;
      var H = window.innerHeight, moving = false, boxes = [];
      for (var i = lit.length - 1; i >= 0; i--) {
        if (!lit[i].isConnected) lit.splice(i, 1);
      }
      for (i = 0; i < lit.length; i++) boxes.push(lit[i].getBoundingClientRect());
      for (i = 0; i < lit.length; i++) {
        var el = lit[i], r = boxes[i];
        if (!r.width || !r.height || r.bottom < -400 || r.top > H + 400) continue;
        var tx = (lx - r.left) / r.width * 100, ty = (ly - r.top) / r.height * 100;
        var s = el.__light || (el.__light = { x: tx, y: ty });
        s.x += (tx - s.x) * 0.22; s.y += (ty - s.y) * 0.22;
        if (Math.abs(tx - s.x) > 0.3 || Math.abs(ty - s.y) > 0.3) moving = true; else { s.x = tx; s.y = ty; }
        var vx = s.x.toFixed(1) + '%', vy = s.y.toFixed(1) + '%';
        if (vx !== s.vx) { el.style.setProperty('--lg-x', vx); s.vx = vx; }
        if (vy !== s.vy) { el.style.setProperty('--lg-y', vy); s.vy = vy; }
      }
      if (moving) litRaf = requestAnimationFrame(relight);
    }
    function relightSoon() { if (!litRaf && lx >= 0 && !sec.classList.contains('pk-anim-off')) litRaf = requestAnimationFrame(relight); }
    function follow(el) {
      if (!fine || calm) return;
      lit.push(el);
      if (litWired) return;
      litWired = true;
      document.addEventListener('pointermove', function (e) { lx = e.clientX; ly = e.clientY; relightSoon(); }, { passive: true });
      document.addEventListener('scroll', relightSoon, { passive: true, capture: true });
      document.documentElement.addEventListener('pointerleave', function () {
        lx = ly = -1;
        lit.forEach(function (el) { el.__light = null; el.style.removeProperty('--lg-x'); el.style.removeProperty('--lg-y'); });
      });
    }
    function refract(el) {
      if (!chromium || !fine || !wide) return;
      var defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      defs.setAttribute('class', 'ph-lg-defs');
      defs.setAttribute('aria-hidden', 'true');
      defs.setAttribute('focusable', 'false');
      defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      sec.appendChild(defs);
      var canvas = document.createElement('canvas');
      var w0 = 0, h0 = 0;
      function build() {
        if (!el.isConnected) { defs.remove(); return; }
        var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
        if (!w || !h || (w === w0 && h === h0)) return;
        w0 = w; h0 = h;
        var r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
        var rim = Math.max(10, Math.min(Math.min(w, h) * 0.42, 30));   // how far in from the edge the glass curves
        var reach = rim * 0.55;                                          // how far (px) the outermost pixel looks inward
        canvas.width = w; canvas.height = h;
        var ctx = canvas.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
        for (var y = 0; y < h; y++) {
          for (var x = 0; x < w; x++) {
            var px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
            var qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
            var ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.sqrt(ox * ox + oy * oy);
            var depth = r - len - Math.min(Math.max(qx, qy), 0);   // distance in from the edge
            var nx = 0, ny = 0;                                     // outward normal
            if (qx > 0 && qy > 0 && len > 0) { nx = ox / len; ny = oy / len; }
            else if (qx > qy) nx = 1; else ny = 1;
            if (px < 0) nx = -nx;
            if (py < 0) ny = -ny;
            var t = depth < rim ? 1 - Math.max(depth, 0) / rim : 0;                  // 0 where the glass is flat, 1 at the edge
            var m = 0.5 * t * t * (3 - 2 * t) + 0.5 * (1 - Math.sqrt(1 - t * t));   // the curve of the lens: gentle, then steep
            var i = (y * w + x) * 4;
            d[i] = 128 - nx * m * 127;                             // R: x offset (under 128 looks inward)
            d[i + 1] = 128 - ny * m * 127;                         // G: y offset
            d[i + 2] = Math.round(255 * Math.min(1, m * 1.6));     // B: how much of the bent, clearer backdrop shows here
            d[i + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
        // A new filter (and id) each time: Chrome keeps a backdrop filter it has resolved even after its attributes
        // change. The blur lives inside the filter: a frosted copy for the middle, a clearer one for the bend. Red,
        // green and blue are bent by slightly different amounts (the colour split at the edge of real glass), then
        // added back together, and the map's blue channel says where the bend shows over the frost.
        var id = 'ph-lg-' + (++lgN), S = reach * 2, keep = '  0 0 0 1 0';
        defs.innerHTML =
          '<filter id="' + id + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
            '<feImage href="' + canvas.toDataURL() + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="map"/>' +
            '<feGaussianBlur in="SourceGraphic" stdDeviation="10" result="frost"/>' +
            '<feGaussianBlur in="SourceGraphic" stdDeviation="3" result="clear"/>' +
            '<feDisplacementMap in="clear" in2="map" scale="' + (S * 0.95).toFixed(1) + '" xChannelSelector="R" yChannelSelector="G" result="dr"/>' +
            '<feDisplacementMap in="clear" in2="map" scale="' + S.toFixed(1) + '" xChannelSelector="R" yChannelSelector="G" result="dg"/>' +
            '<feDisplacementMap in="clear" in2="map" scale="' + (S * 1.05).toFixed(1) + '" xChannelSelector="R" yChannelSelector="G" result="db"/>' +
            '<feColorMatrix in="dr" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0' + keep + '" result="r"/>' +
            '<feColorMatrix in="dg" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0' + keep + '" result="g"/>' +
            '<feColorMatrix in="db" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0' + keep + '" result="b"/>' +
            '<feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>' +
            '<feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" result="bent"/>' +
            '<feColorMatrix in="map" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0" result="where"/>' +
            '<feComposite in="bent" in2="where" operator="in" result="edge"/>' +
            '<feComposite in="edge" in2="frost" operator="over"/>' +
          '</filter>';
        el.style.backdropFilter = 'url(#' + id + ') saturate(1.7)';
        el.setAttribute('data-bet-bent', '');
      }
      var queued = false;
      function rebuild() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; build(); }); }
      build();
      if (window.ResizeObserver) new ResizeObserver(rebuild).observe(el); else window.addEventListener('resize', rebuild);
    }
    Array.prototype.forEach.call(sec.querySelectorAll('.ph-glass'), function (el) {
      if (el.__glass) return;
      el.__glass = true;
      follow(el);
      refract(el);
    });
  }

  // Bet, the mascot, as the site's top bar draws it (standing still): the app puts it in its header, behind a card
  // being swiped right, beside each field it fills and on its own bar over the application.
  var MASCOT = '<svg class="bet still" viewBox="0 0 16 14" shape-rendering="crispEdges" aria-hidden="true"><g class="bet-body"><rect x="4" y="0" width="8" height="1" fill="#845eee"/><rect x="2" y="1" width="12" height="1" fill="#845eee"/><rect x="1" y="2" width="2" height="1" fill="#845eee"/><rect x="3" y="2" width="2" height="1" fill="#c6b7fa"/><rect x="5" y="2" width="9" height="1" fill="#845eee"/><rect x="14" y="2" width="1" height="1" fill="#6441ce"/><rect x="1" y="3" width="1" height="1" fill="#845eee"/><rect x="2" y="3" width="1" height="1" fill="#c6b7fa"/><rect x="3" y="3" width="11" height="1" fill="#845eee"/><rect x="14" y="3" width="1" height="1" fill="#6441ce"/><rect x="0" y="4" width="2" height="1" fill="#845eee"/><rect x="2" y="4" width="1" height="1" fill="#c6b7fa"/><rect x="3" y="4" width="11" height="1" fill="#845eee"/><rect x="14" y="4" width="2" height="1" fill="#6441ce"/><rect x="0" y="5" width="14" height="1" fill="#845eee"/><rect x="14" y="5" width="2" height="1" fill="#6441ce"/><rect x="0" y="6" width="14" height="1" fill="#845eee"/><rect x="14" y="6" width="2" height="1" fill="#6441ce"/><rect x="0" y="7" width="14" height="1" fill="#845eee"/><rect x="14" y="7" width="2" height="1" fill="#6441ce"/><rect x="0" y="8" width="2" height="1" fill="#845eee"/><rect x="2" y="8" width="2" height="1" fill="#e89fc4"/><rect x="4" y="8" width="8" height="1" fill="#845eee"/><rect x="12" y="8" width="2" height="1" fill="#e89fc4"/><rect x="14" y="8" width="2" height="1" fill="#6441ce"/><rect x="1" y="9" width="12" height="1" fill="#845eee"/><rect x="13" y="9" width="2" height="1" fill="#6441ce"/><rect x="2" y="10" width="10" height="1" fill="#845eee"/><rect x="12" y="10" width="2" height="1" fill="#6441ce"/><rect x="1" y="11" width="2" height="1" fill="#845eee"/><rect x="4" y="11" width="2" height="1" fill="#845eee"/><rect x="7" y="11" width="2" height="1" fill="#845eee"/><rect x="10" y="11" width="2" height="1" fill="#845eee"/><rect x="13" y="11" width="2" height="1" fill="#6441ce"/><g class="eyes-open"><rect x="4" y="6" width="1" height="1" fill="#ffffff"/><rect x="5" y="6" width="1" height="1" fill="#1c1431"/><rect x="10" y="6" width="1" height="1" fill="#ffffff"/><rect x="11" y="6" width="1" height="1" fill="#1c1431"/><rect x="4" y="7" width="2" height="1" fill="#1c1431"/><rect x="10" y="7" width="2" height="1" fill="#1c1431"/></g><g class="eyes-shut"><rect x="4" y="7" width="2" height="1" fill="#1c1431"/><rect x="10" y="7" width="2" height="1" fill="#1c1431"/></g><g class="legs-a"><rect x="1" y="12" width="1" height="1" fill="#845eee"/><rect x="4" y="12" width="1" height="1" fill="#845eee"/><rect x="7" y="12" width="2" height="1" fill="#845eee"/><rect x="11" y="12" width="1" height="1" fill="#845eee"/><rect x="14" y="12" width="1" height="1" fill="#6441ce"/><rect x="0" y="13" width="2" height="1" fill="#845eee"/><rect x="3" y="13" width="2" height="1" fill="#845eee"/><rect x="7" y="13" width="2" height="1" fill="#845eee"/><rect x="11" y="13" width="2" height="1" fill="#845eee"/><rect x="14" y="13" width="2" height="1" fill="#6441ce"/></g><g class="legs-b"><rect x="2" y="12" width="1" height="1" fill="#845eee"/><rect x="5" y="12" width="1" height="1" fill="#845eee"/><rect x="7" y="12" width="2" height="1" fill="#845eee"/><rect x="10" y="12" width="1" height="1" fill="#845eee"/><rect x="13" y="12" width="1" height="1" fill="#6441ce"/><rect x="1" y="13" width="2" height="1" fill="#845eee"/><rect x="4" y="13" width="2" height="1" fill="#845eee"/><rect x="7" y="13" width="2" height="1" fill="#845eee"/><rect x="10" y="13" width="2" height="1" fill="#845eee"/><rect x="13" y="13" width="2" height="1" fill="#6441ce"/></g></g></svg>';

  // Doom scroll for jobs. The step level with the phone reads at full strength and the phone plays it:
  //   scroll  - the feed moves a job at a time under a finger;
  //   pass    - a card is dragged left, revealing "Not interested", and flies off; the next job slides up;
  //   apply   - a card is dragged right; Bet's in-app browser opens the job's real application page (Ashby),
  //             fills it in from the resume field by field, leaves it for review, and the user taps Submit;
  //   track   - the Applications tab, with the new application on top.
  // Which step is live comes from an IntersectionObserver on a line through the phone's middle, so nothing runs
  // on scroll itself. Movement is the Web Animations API (springs as linear() easings) and CSS transitions, and
  // every timeline can be cut off at any point. Loops only run while the phone is on screen. Reduced motion:
  // each step shows its finished state. Company marks are from Simple Icons (CC0), icons from Phosphor (MIT).
  function phone(sec) {
    var screen = sec && sec.querySelector('.ip-screen');
    if (!sec || !screen || !Element.prototype.animate) return;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stage = sec.querySelector('.pocket-stage');
    var box = sec.querySelector('.phone-box');
    var head = sec.querySelector('.pocket-h');
    var steps = Array.prototype.slice.call(sec.querySelectorAll('.pk-step'));
    var narrow = window.matchMedia('(max-width: 767px)');
    var panel = sec.querySelector('.phone-panel');
    if (panel && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {   // the edge glow follows the pointer, as on the bento tiles
      panel.addEventListener('pointermove', function (e) {
        var r = panel.getBoundingClientRect();
        panel.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
        panel.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
      });
    }

    var P = {"arrow-clockwise":"<path d=\"M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z\"/>","arrow-right":"<path d=\"M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z\"/>","bookmark-simple-fill":"<path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Z\"/>","bookmark-simple":"<path d=\"M184,32H72A16,16,0,0,0,56,48V224a8,8,0,0,0,12.24,6.78L128,193.43l59.77,37.35A8,8,0,0,0,200,224V48A16,16,0,0,0,184,32Zm0,177.57-51.77-32.35a8,8,0,0,0-8.48,0L72,209.57V48H184Z\"/>","briefcase":"<path d=\"M216,56H176V48a24,24,0,0,0-24-24H104A24,24,0,0,0,80,48v8H40A16,16,0,0,0,24,72V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V72A16,16,0,0,0,216,56ZM96,48a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96ZM216,72v41.61A184,184,0,0,1,128,136a184.07,184.07,0,0,1-88-22.38V72Zm0,128H40V131.64A200.19,200.19,0,0,0,128,152a200.25,200.25,0,0,0,88-20.37V200ZM104,112a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H112A8,8,0,0,1,104,112Z\"/>","calendar-blank-fill":"<path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,48H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z\"/>","cards-three-fill":"<path d=\"M224,104v96a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V104A16,16,0,0,1,48,88H208A16,16,0,0,1,224,104ZM56,72H200a8,8,0,0,0,0-16H56a8,8,0,0,0,0,16ZM72,40H184a8,8,0,0,0,0-16H72a8,8,0,0,0,0,16Z\"/>","cards-three":"<path d=\"M208,88H48a16,16,0,0,0-16,16v96a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V104A16,16,0,0,0,208,88Zm0,112H48V104H208v96ZM48,64a8,8,0,0,1,8-8H200a8,8,0,0,1,0,16H56A8,8,0,0,1,48,64ZM64,32a8,8,0,0,1,8-8H184a8,8,0,0,1,0,16H72A8,8,0,0,1,64,32Z\"/>","check-circle-fill":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z\"/>","currency-circle-dollar":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm40-68a28,28,0,0,1-28,28h-4v8a8,8,0,0,1-16,0v-8H104a8,8,0,0,1,0-16h36a12,12,0,0,0,0-24H116a28,28,0,0,1,0-56h4V72a8,8,0,0,1,16,0v8h16a8,8,0,0,1,0,16H116a12,12,0,0,0,0,24h24A28,28,0,0,1,168,148Z\"/>","file-pdf-fill":"<path d=\"M44,120H212a4,4,0,0,0,4-4V88a8,8,0,0,0-2.34-5.66l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40v76A4,4,0,0,0,44,120ZM152,44l44,44H152Zm72,108.53a8.18,8.18,0,0,1-8.25,7.47H192v16h15.73a8.17,8.17,0,0,1,8.25,7.47,8,8,0,0,1-8,8.53H192v15.73a8.17,8.17,0,0,1-7.47,8.25,8,8,0,0,1-8.53-8V152a8,8,0,0,1,8-8h32A8,8,0,0,1,224,152.53ZM64,144H48a8,8,0,0,0-8,8v55.73A8.17,8.17,0,0,0,47.47,216,8,8,0,0,0,56,208v-8h7.4c15.24,0,28.14-11.92,28.59-27.15A28,28,0,0,0,64,144Zm-.35,40H56V160h8a12,12,0,0,1,12,13.16A12.25,12.25,0,0,1,63.65,184ZM128,144H112a8,8,0,0,0-8,8v56a8,8,0,0,0,8,8h15.32c19.66,0,36.21-15.48,36.67-35.13A36,36,0,0,0,128,144Zm-.49,56H120V160h8a20,20,0,0,1,20,20.77C147.58,191.59,138.34,200,127.51,200Z\"/>","list-checks-fill":"<path d=\"M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM117.66,149.66l-32,32a8,8,0,0,1-11.32,0l-16-16a8,8,0,0,1,11.32-11.32L80,164.69l26.34-26.35a8,8,0,0,1,11.32,11.32Zm0-64-32,32a8,8,0,0,1-11.32,0l-16-16A8,8,0,0,1,69.66,90.34L80,100.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM192,168H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Zm0-64H144a8,8,0,0,1,0-16h48a8,8,0,0,1,0,16Z\"/>","list-checks":"<path d=\"M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z\"/>","lock-simple-fill":"<path d=\"M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96Z\"/>","magnifying-glass":"<path d=\"M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z\"/>","map-pin":"<path d=\"M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z\"/>","sliders-horizontal":"<path d=\"M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z\"/>","user-circle-fill":"<path d=\"M172,120a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,120Zm60,8A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.09,88.09,0,0,0-91.47-87.93C77.43,41.89,39.87,81.12,40,128.25a87.65,87.65,0,0,0,22.24,58.16A79.71,79.71,0,0,1,84,165.1a4,4,0,0,1,4.83.32,59.83,59.83,0,0,0,78.28,0,4,4,0,0,1,4.83-.32,79.71,79.71,0,0,1,21.79,21.31A87.62,87.62,0,0,0,216,128Z\"/>","user-circle":"<path d=\"M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM74.08,197.5a64,64,0,0,1,107.84,0,87.83,87.83,0,0,1-107.84,0ZM96,120a32,32,0,1,1,32,32A32,32,0,0,1,96,120Zm97.76,66.41a79.66,79.66,0,0,0-36.06-28.75,48,48,0,1,0-59.4,0,79.66,79.66,0,0,0-36.06,28.75,88,88,0,1,1,131.52,0Z\"/>","x":"<path d=\"M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z\"/>"};
    var L = {"stripe":"M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z","spotify":"M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z","airbnb":"M12.001 18.275c-1.353-1.697-2.148-3.184-2.413-4.457-.263-1.027-.16-1.848.291-2.465.477-.71 1.188-1.056 2.121-1.056s1.643.345 2.12 1.063c.446.61.558 1.432.286 2.465-.291 1.298-1.085 2.785-2.412 4.458zm9.601 1.14c-.185 1.246-1.034 2.28-2.2 2.783-2.253.98-4.483-.583-6.392-2.704 3.157-3.951 3.74-7.028 2.385-9.018-.795-1.14-1.933-1.695-3.394-1.695-2.944 0-4.563 2.49-3.927 5.382.37 1.565 1.352 3.343 2.917 5.332-.98 1.085-1.91 1.856-2.732 2.333-.636.344-1.245.558-1.828.609-2.679.399-4.778-2.2-3.825-4.88.132-.345.395-.98.845-1.961l.025-.053c1.464-3.178 3.242-6.79 5.285-10.795l.053-.132.58-1.116c.45-.822.635-1.19 1.351-1.643.346-.21.77-.315 1.246-.315.954 0 1.698.558 2.016 1.007.158.239.345.557.582.953l.558 1.089.08.159c2.041 4.004 3.821 7.608 5.279 10.794l.026.025.533 1.22.318.764c.243.613.294 1.222.213 1.858zm1.22-2.39c-.186-.583-.505-1.271-.9-2.094v-.03c-1.889-4.006-3.642-7.608-5.307-10.844l-.111-.163C15.317 1.461 14.468 0 12.001 0c-2.44 0-3.476 1.695-4.535 3.898l-.081.16c-1.669 3.236-3.421 6.843-5.303 10.847v.053l-.559 1.22c-.21.504-.317.768-.345.847C-.172 20.74 2.611 24 5.98 24c.027 0 .132 0 .265-.027h.372c1.75-.213 3.554-1.325 5.384-3.317 1.829 1.989 3.635 3.104 5.382 3.317h.372c.133.027.239.027.265.027 3.37.003 6.152-3.261 4.802-6.975z","linear":"M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z","notion":"M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z","duolingo":"M14.484 18.213c1.142 1.033 2.657 1.662 4.316 1.662l.294-.001c1.985-.038 3.749-.976 4.905-2.422v1.98c0 2.522-2.043 4.568-4.567 4.568H4.569C2.045 23.998.002 21.954.002 19.43v-1.92c1.181 1.443 2.976 2.365 4.985 2.365l.35-.001c1.61-.027 3.076-.646 4.191-1.648.555.764 1.456 1.26 2.473 1.26 1.023 0 1.928-.502 2.483-1.273zm-5.349-.996c-.989 1.022-2.375 1.658-3.909 1.658h-.239c-2.229 0-4.146-1.343-4.987-3.262v-7.16c.281-.64.68-1.216 1.169-1.699-.035-.731.132-1.469.511-2.128.256-.44.867-.504 1.21-.124l.766.851c.007-.003.014-.003.021-.005-.098-.78.037-1.587.419-2.308.24-.45.757-.53 1.114-.164 0 0 3.939 3.979 4.035 4.084 1.542 1.348 4.066 1.287 5.686-.18.002-.003.007-.005.009-.007.042-.042 3.855-3.9 3.855-3.9.3361-.3451.8619-.3101 1.113.164.385.724.518 1.535.417 2.32.002.001.003.001.004.002l.007.002c.001 0 .002 0 .003.001l.776-.86c.342-.38.954-.316 1.207.124.387.673.553 1.427.509 2.173.496.501.897 1.099 1.169 1.762v6.941c-.816 1.978-2.761 3.373-5.032 3.373H18.8c-1.547 0-2.945-.648-3.936-1.686a.8386.8386 0 0 0-.009-.067c.313-.017.528-.162.688-.33.152-.16.299-.397.299-.776 0 0-.022-.312-.024-.324.693.767 1.696 1.249 2.811 1.249 2.092 0 3.787-1.696 3.787-3.787v-2.243c0-2.092-1.697-3.787-3.787-3.787-2.093 0-3.787 1.695-3.787 3.787v2.243c0 .266.027.526.079.776-.712-.784-1.744-1.278-2.842-1.278-1.239 0-2.339.523-3.064 1.355.063-.274.097-.56.097-.853v-2.243c0-2.092-1.697-3.787-3.788-3.787-2.09 0-3.787 1.695-3.787 3.787v2.243c0 2.093 1.697 3.787 3.787 3.787 1.151 0 2.182-.513 2.876-1.322-.008.035-.039.395-.039.395 0 .378.147.616.298.775.16.168.374.312.688.331a.7783.7783 0 0 0-.012.097zm.997.073c.729.131 1.733.305 1.792.305h.157c.059 0 1.789-.303 1.789-.303-.327.705-1.041 1.194-1.869 1.194-.829 0-1.543-.49-1.869-1.196zm-.971-1.379c.246-1.313 1.462-2.259 2.918-2.259 1.324 0 2.521.97 2.763 2.259v.105c0 .082-.029.115-.103.106l-2.658.473h-.157l-2.66-.476c-.075.01-.103-.023-.103-.105Zm8.023-6.392c.255-.14.549-.22.861-.22.992 0 1.798.804 1.798 1.798v1.919c0 .991-.804 1.797-1.798 1.797-.991 0-1.797-.803-1.797-1.797v-1.542c.034.003.068.005.103.005.64 0 1.16-.518 1.16-1.156 0-.312-.125-.596-.327-.804zM5.162 9.461c.227-.104.48-.162.746-.162.991 0 1.798.804 1.798 1.798v1.919c0 .991-.804 1.797-1.798 1.797-.991 0-1.797-.803-1.797-1.797v-1.571c.089.022.182.034.278.034.641 0 1.16-.518 1.16-1.156 0-.342-.149-.65-.387-.862ZM.002 6.554V4.568C.002 2.044 2.045 0 4.569 0h14.865c2.522 0 4.565 2.044 4.565 4.568v2.041a5.1847 5.1847 0 0 0-.164-.197 4.8592 4.8592 0 0 0-.646-2.284c-.433-.754-1.315-1.037-2.07-.786a4.785 4.785 0 0 0-.327-.774h-.001c-.287-.54-.758-.835-1.248-.908-.493-.073-1.033.072-1.464.515l-3.82 3.864c-1.226 1.11-3.127 1.199-4.313.205-.103-.109-4.025-4.071-4.025-4.071-.427-.438-.966-.584-1.46-.51-.489.073-.961.367-1.248.907v.002c-.133.25-.241.508-.327.771-.753-.252-1.635.029-2.071.782 0 0-.001.001-.001.002-.4.694-.613 1.459-.645 2.23-.057.065-.113.13-.167.197z","vercel":"M24 22.525H0l12-21.05 12 21.05z"};
    function I(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 256 256" aria-hidden="true">' + P[n] + '</svg>'; }
    var TICK = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.3 4.3L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var FIGMA = '<svg viewBox="0 0 38 57" aria-hidden="true"><path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1abcfe"/><path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0acf83"/><path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#ff7262"/><path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#f24e1e"/><path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#a259ff"/></svg>';
    var CO = {   // name, tile, mark colour
      stripe: ['Stripe', '#635bff', '#fff'], figma: ['Figma', '#1e1e1e', '#fff'], spotify: ['Spotify', '#000', '#1ed760'],
      airbnb: ['Airbnb', '#fff', '#ff385c'], linear: ['Linear', '#5e6ad2', '#fff'], notion: ['Notion', '#fff', '#000'],
      duolingo: ['Duolingo', '#58cc02', '#fff'], vercel: ['Vercel', '#000', '#fff']
    };
    function markSvg(k) { return k === 'figma' ? FIGMA : '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + L[k] + '"/></svg>'; }
    function logo(k) { var c = CO[k]; return '<span class="ph-logo" style="--lg-bg:' + c[1] + ';--lg-fg:' + c[2] + '">' + markSvg(k) + '</span>'; }
    var BET = MASCOT;

    // One profile (a software engineer, three years, TypeScript, React, Node.js and Go), so every job is a believable match.
    var JOBS = [
      { co: 'stripe', role: 'Software Engineer, Payments', loc: 'Seattle, hybrid', pay: '$162k–$243k', kind: 'Full-time', age: '2h ago', n: '86 applicants', fit: 93,
        why: ['Go and TypeScript', '3 years on payment APIs'],
        about: 'Build the APIs that move money for millions of businesses. You’ll own services end to end, from the design doc to on-call.',
        todo: ['Ship features across the payments stack', 'Keep critical services fast and reliable', 'Review code and mentor engineers'],
        tags: ['Go', 'Ruby', 'Distributed systems', 'APIs'] },
      { co: 'figma', role: 'Software Engineer, Multiplayer', loc: 'San Francisco, hybrid', pay: '$149k–$226k', kind: 'Full-time', age: '5h ago', n: '112 applicants', fit: 90,
        why: ['TypeScript and React', 'Real-time sync at your last job'],
        about: 'Work on the systems that let a whole team edit the same file at once, from the sync protocol to the client.',
        todo: ['Build in TypeScript, Rust and C++', 'Make large files load and sync faster', 'Ship collaboration features with design'],
        tags: ['TypeScript', 'Rust', 'WebSockets', 'React'] },
      { co: 'spotify', role: 'Backend Engineer, Personalization', loc: 'New York, hybrid', pay: '$148k–$212k', kind: 'Full-time', age: 'Today', n: '140 applicants', fit: 88,
        why: ['Go services and Postgres', 'Shipped ranking experiments'],
        about: 'Help decide what listeners hear next. You’ll build the services behind Home, Discover Weekly and search.',
        todo: ['Build backend services in Java and Go', 'Run experiments and measure what works', 'Work with data scientists on ranking'],
        tags: ['Java', 'Go', 'Kafka', 'A/B testing'] },
      { co: 'airbnb', role: 'Software Engineer, Guest Experience', loc: 'Remote, US', pay: '$165k–$220k', kind: 'Full-time', age: '1d ago', n: '210 applicants', fit: 84,
        why: ['React and TypeScript', 'Web performance work'],
        about: 'Shape how guests search for and book a stay, on web and mobile, for millions of trips a year.',
        todo: ['Build product features in React and GraphQL', 'Speed up the key booking flows', 'Partner with design and data science'],
        tags: ['React', 'TypeScript', 'GraphQL', 'Node.js'] },
      { co: 'linear', role: 'Software Engineer, Product', loc: 'Remote, North America', pay: '$170k–$230k', kind: 'Full-time', age: '3h ago', n: '64 applicants', fit: 95,
        why: ['TypeScript, React and Node.js', 'Shipped real-time features end to end'],
        about: 'Build the tool teams use to plan and ship software. Small team, high ownership, and a real focus on craft and speed.',
        todo: ['Own features from idea to launch', 'Work on the sync engine behind the app', 'Turn customer feedback into product'],
        tags: ['TypeScript', 'React', 'Node.js', 'GraphQL'] },
      { co: 'notion', role: 'Software Engineer, Editor', loc: 'San Francisco, hybrid', pay: '$160k–$225k', kind: 'Full-time', age: '6h ago', n: '98 applicants', fit: 91,
        why: ['React and TypeScript', 'Built a rich-text editor'],
        about: 'Make the editor at the heart of Notion faster and more capable, used by millions of people every day.',
        todo: ['Build editing features in TypeScript', 'Improve performance on very large pages', 'Work across web, desktop and mobile'],
        tags: ['TypeScript', 'React', 'ProseMirror', 'Performance'] },
      { co: 'duolingo', role: 'Software Engineer, Learning', loc: 'Pittsburgh, on-site', pay: '$140k–$190k', kind: 'Full-time', age: '1d ago', n: '77 applicants', fit: 86,
        why: ['Python and TypeScript', 'Ran product experiments'],
        about: 'Build the lessons and features that help people learn every day, and test every change on real learners.',
        todo: ['Ship learning features end to end', 'Design and read A/B tests', 'Work closely with learning scientists'],
        tags: ['Python', 'TypeScript', 'Kotlin', 'Experiments'] },
      { co: 'vercel', role: 'Software Engineer, Next.js', loc: 'Remote, US', pay: '$155k–$215k', kind: 'Full-time', age: '8h ago', n: '120 applicants', fit: 92,
        why: ['React and Node.js', 'Open source contributions'],
        about: 'Work on Next.js, the React framework used by millions of developers, in the open with the community.',
        todo: ['Build framework features in TypeScript and Rust', 'Improve build and dev server speed', 'Review community pull requests'],
        tags: ['TypeScript', 'React', 'Rust', 'Open source'] }
    ];
    function cardHTML(j) {
      return '<article class="ph-card"><div class="ph-card-body">' +
        '<div class="ph-co">' + logo(j.co) + '<span class="ph-co-t"><b>' + CO[j.co][0] + '</b><span>' + j.age + ', ' + j.n + '</span></span><span class="ph-save">' + I('bookmark-simple') + '</span></div>' +
        '<h4 class="ph-title">' + j.role + '</h4>' +
        '<div class="ph-meta"><span>' + I('map-pin') + j.loc + '</span><span>' + I('currency-circle-dollar') + j.pay + '</span><span>' + I('briefcase') + j.kind + '</span></div>' +
        '<div class="ph-fit"><span class="ph-ring"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="5"/><circle cx="26" cy="26" r="22" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (138.2 * j.fit / 100).toFixed(1) + ' 138.2"/></svg><b>' + j.fit + '<small>%</small></b></span>' +
        '<span class="ph-fit-t"><b>' + (j.fit >= 90 ? 'Strong match' : 'Good match') + '</b>' + j.why.map(function (w) { return '<span>' + TICK + w + '</span>'; }).join('') + '</span></div>' +
        '<p class="ph-sec">About the role</p><p class="ph-p">' + j.about + '</p>' +
        '<p class="ph-sec">What you’ll do</p><ul class="ph-ul">' + j.todo.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
        '<div class="ph-tags">' + j.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
        '</div><div class="ph-acts"><span class="ph-x">' + I('x') + '</span><span class="ph-go">Apply with Bet<i>' + I('arrow-right') + '</i></span></div></article>';
    }

    var TRACK = [
      ['linear', 'Software Engineer, Product', 'applied', 'Applied', 'Just now'],
      ['stripe', 'Software Engineer, Payments', 'interview', 'Interview', 'Thu 2:00 PM'],
      ['notion', 'Software Engineer, Editor', 'viewed', 'Viewed', '2d ago'],
      ['figma', 'Software Engineer, Multiplayer', 'applied', 'Applied', '3d ago'],
      ['vercel', 'Software Engineer, Next.js', 'applied', 'Applied', '4d ago'],
      ['duolingo', 'Software Engineer, Learning', 'closed', 'Closed', '1w ago']
    ];
    // The next interview is always the coming Thursday (never a date that has passed).
    var NEXT_THU = (function () {
      var d = new Date();
      d.setDate(d.getDate() + ((11 - d.getDay()) % 7 || 7));
      return 'Thu, ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' at 2:00 PM';
    })();
    var trackerHTML = '<h4 class="ph-tv-h">Applications</h4><p class="ph-tv-sub">12 this week and 3 interviews</p>' +
      '<div class="ph-next"><i>' + I('calendar-blank-fill') + '</i><span class="ph-next-t"><b>Technical screen with Stripe</b><span>' + NEXT_THU + '</span></span>' + logo('stripe') + '</div>' +
      '<div class="ph-seg"><span>All<small>12</small></span><span>Interviews<small>3</small></span><span>Applied<small>9</small></span></div>' +
      '<ul class="ph-list">' + TRACK.map(function (r, i) {
        return '<li class="ph-row">' + logo(r[0]) + '<span class="ph-row-t"><b>' + r[1] + '</b><span' + (i ? '' : ' class="now"') + '>' + (i ? CO[r[0]][0] + ', ' + r[4] : r[4] + ', ' + CO[r[0]][0]) + '</span></span><span class="ph-chip ' + r[2] + '">' + r[3] + '</span></li>';
      }).join('') + '</ul>';

    // The application page: Linear's job on Ashby. Kind, label, value, required, option to pick.
    var FIELDS = [
      ['text', 'Name', 'Sam Taylor', 1],
      ['text', 'Email', 'sam@example.com', 1],
      ['text', 'Phone', '(415) 555-0132', 0],
      ['file', 'Resume', '', 1],
      ['text', 'LinkedIn profile', 'linkedin.com/in/samtaylor', 0],
      ['text', 'GitHub', 'github.com/samtaylor', 0],
      ['opt', 'Are you legally authorized to work in the United States?', '', 1, 0],
      ['opt', 'Will you require visa sponsorship?', '', 1, 1],
      ['type', 'Why do you want to work at Linear?', 'I’ve used Linear every day for three years and care a lot about fast, keyboard-first tools. At my last job I built the real-time sync layer for our web app, and I’d love to work on Linear’s sync engine.', 0]
    ];
    var tag = '<span class="aw-tag">' + BET + '</span>';
    var fieldsHTML = FIELDS.map(function (f) {
      var lab = '<label>' + f[1] + (f[3] ? '<i>*</i>' : '') + '</label>', inner;
      if (f[0] === 'text') inner = '<div class="aw-in"><span class="v">' + f[2] + '</span>' + tag + '</div>';
      else if (f[0] === 'file') inner = '<div class="aw-in aw-file"><span class="v">' + I('file-pdf-fill') + '<span><b>Sam_Taylor_Resume.pdf</b><small>184 KB, attached by Bet</small></span></span>' + tag + '</div>';
      else if (f[0] === 'opt') inner = '<div class="aw-in aw-opts"><span class="aw-opt">Yes</span><span class="aw-opt">No</span></div>';
      else inner = '<div class="aw-in aw-ta"><span class="v"></span></div><p class="aw-note">' + BET + 'Drafted by Bet from your resume. Edit it before you submit.</p>';
      return '<div class="aw-field">' + lab + inner + '</div>';
    }).join('');
    var sheetHTML = '<div class="aw-grab"></div>' +
      '<div class="aw-bar"><span class="aw-btn">' + I('x') + '</span><span class="aw-url">' + I('lock-simple-fill') + 'jobs.ashbyhq.com</span><span class="aw-btn">' + I('arrow-clockwise') + '</span></div><i class="aw-load"></i>' +
      '<div class="aw-view"><div class="aw-page">' +
        '<div class="aw-brand">' + markSvg('linear') + 'Linear</div><h1>Software Engineer, Product</h1><p class="aw-meta"><span>Engineering</span><span>Remote, North America</span><span>Full time</span></p>' +
        '<div class="aw-tabs"><span>Overview</span><span class="on">Application</span></div>' +
        '<div class="aw-form">' + fieldsHTML + '<div class="aw-submit"><span>Submit Application</span><i class="spin"></i></div><p class="aw-foot">Powered by Ashby</p></div>' +
      '</div><div class="aw-done"><i>' + TICK + '</i><b>Application submitted</b><p>Thanks for applying to Linear. The team will review it and get back to you.</p></div></div>' +
      '<div class="aw-bet ph-glass">' + BET + '<span class="aw-bet-t"><b></b><span></span></span><span class="aw-bet-r"><svg class="ring" viewBox="0 0 32 32" aria-hidden="true"><circle class="trk" cx="16" cy="16" r="13"/><circle class="bar" cx="16" cy="16" r="13"/></svg><svg class="i ok" viewBox="0 0 256 256" aria-hidden="true">' + P['check-circle-fill'] + '</svg></span></div>';

    var SYS = '<svg viewBox="0 0 18 12" aria-hidden="true"><rect y="8" width="3" height="4" rx="0.8" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="0.8" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="0.8" fill="currentColor"/><rect x="15" width="3" height="12" rx="0.8" fill="currentColor"/></svg>' +
      '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1.3 4.3a9.6 9.6 0 0 1 13.4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M3.9 7a6 6 0 0 1 8.2 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="8" cy="10" r="1.5" fill="currentColor"/></svg>' +
      '<svg viewBox="0 0 27 12" aria-hidden="true"><rect x="0.6" y="0.6" width="22" height="10.8" rx="3.2" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.2"/><rect x="2.3" y="2.3" width="18.6" height="7.4" rx="1.8" fill="currentColor"/><path d="M24.3 4v4a2.1 2.1 0 0 0 0-4Z" fill="currentColor" fill-opacity="0.45"/></svg>';
    var TABS = [['For you', 'cards-three'], ['Saved', 'bookmark-simple'], ['Applied', 'list-checks'], ['Profile', 'user-circle']];

    screen.innerHTML = '<div class="ph-app">' +
      '<div class="ph-status"><span class="ph-time">9:41</span><span></span><span class="ph-sys">' + SYS + '</span></div>' +
      '<div class="ph-main">' +
        '<div class="ph-view ph-feedview">' +
          '<div class="ph-head">' + BET + '<span class="ph-head-t"><b>For you</b><span><em>18 new</em> matches today</span></span><span class="ph-circle ph-glass">' + I('sliders-horizontal') + '</span></div>' +
          '<div class="ph-feed"><div class="ph-rv ph-rv-pass"><i>' + I('x') + '</i><span>Not interested</span></div><div class="ph-rv ph-rv-apply"><i>' + BET + '</i><span>Apply with Bet</span></div><div class="ph-cards"></div></div>' +
        '</div>' +
        '<div class="ph-view ph-trackview"><div class="ph-tv">' + trackerHTML + '</div></div>' +
        '<nav class="ph-tabbar"><div class="ph-tabs ph-glass"><span class="ph-lens"></span>' + TABS.map(function (t, i) {
          return '<span class="ph-tab' + (i ? '' : ' is-on') + '">' + I(t[1], 'r') + I(t[1] + '-fill', 'f') + t[0] + '</span>';
        }).join('') + '</div><span class="ph-search ph-glass">' + I('magnifying-glass') + '</span></nav>' +
        '<div class="ph-dim"></div>' +
      '</div>' +
      '<div class="ph-sheet aw">' + sheetHTML + '</div>' +
      '<div class="ph-toast"><div class="ph-toast-c">' + logo('linear') + '<span class="ph-toast-t"><b>Applied to Linear</b><span>Added to your tracker</span></span><i>' + TICK + '</i></div></div>' +
      '<div class="ph-cut"></div><div class="ph-touch"></div><div class="ph-island"></div><div class="ph-homebar"></div>' +
    '</div>';

    var app = screen.firstChild;
    function q(s) { return app.querySelector(s); }
    var main = q('.ph-main'), dim = q('.ph-dim'), feedEl = q('.ph-feed'), cardsEl = q('.ph-cards');
    var rvPass = q('.ph-rv-pass'), rvApply = q('.ph-rv-apply'), lens = q('.ph-lens'), tabEls = app.querySelectorAll('.ph-tab');
    var sheet = q('.ph-sheet'), load = q('.aw-load'), view = q('.aw-view'), page = q('.aw-page'), submit = q('.aw-submit'), done = q('.aw-done');
    var bet = q('.aw-bet'), betT = bet.querySelector('.aw-bet-t b'), betS = bet.querySelector('.aw-bet-t span'), betBar = bet.querySelector('.bar');
    var toast = q('.ph-toast'), toastC = q('.ph-toast-c'), touch = q('.ph-touch'), row0 = q('.ph-row'), cut = q('.ph-cut');
    var cardEls = JOBS.map(function (j) { var d = document.createElement('div'); d.innerHTML = cardHTML(j); return d.firstChild; });
    var fields = Array.prototype.map.call(app.querySelectorAll('.aw-field'), function (el, i) {
      var f = FIELDS[i], inp = el.querySelector('.aw-in');
      return { box: el, inp: inp, kind: f[0], v: inp.querySelector('.v'), text: f[2], pick: f[0] === 'opt' ? inp.children[f[4]] : null };
    });

    // Springs as linear() easings (a damped spring sampled once); a plain ease-out where linear() isn't supported.
    function spring(k, c) {
      var x = 0, v = 0, dt = 1 / 240, t = 0, pts = [];
      while (t < 2.5) {
        v += (-k * (x - 1) - c * v) * dt; x += v * dt; t += dt; pts.push(x);
        if (t > 0.1 && Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.02) break;
      }
      var out = ['0'];
      for (var i = 1; i < 40; i++) out.push(pts[Math.round(i / 40 * (pts.length - 1))].toFixed(4));
      out.push('1');
      var ok = window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)');
      return ok ? { e: 'linear(' + out.join(', ') + ')', d: Math.round(t * 1000) } : { e: 'cubic-bezier(0.22, 1, 0.36, 1)', d: 650 };
    }
    var SPR = spring(240, 26);
    var SHEET = 'cubic-bezier(0.32, 0.72, 0, 1)';   // the iOS sheet curve
    var STEP = 654;                                  // one card and the gap after it

    // Timelines: every wait and tween belongs to the current run; a new step (or the phone leaving the screen)
    // bumps the token, cancels the tweens and the pending waits, and the run stops at its next await.
    var token = 0, timers = [], mine = [];
    function Abort() {}
    function noop() {}
    function wait(ms) {
      var t = token;
      return new Promise(function (res, rej) { timers.push(setTimeout(function () { if (t === token) res(); else rej(new Abort()); }, ms)); });
    }
    function tw(el, frames, opts) {
      var t = token, o = { fill: 'forwards' };
      for (var k in opts) o[k] = opts[k];
      var a = el.animate(frames, o);
      mine.push(a);
      return a.finished.then(function () { if (t !== token) throw new Abort(); }, function () { throw new Abort(); });
    }
    function setNow(el, frame) { mine.push(el.animate([frame, frame], { duration: 1, fill: 'forwards' })); }
    function drop(el) { mine = mine.filter(function (a) { if (a.effect && a.effect.target === el) { a.cancel(); return false; } return true; }); }
    function stop() { token++; timers.forEach(clearTimeout); timers = []; mine.forEach(function (a) { a.cancel(); }); mine = []; }
    function run(fn) { fn().catch(function (e) { if (!(e instanceof Abort)) setTimeout(function () { throw e; }); }); }

    // A finger on the glass
    var tx = 0, ty = 0;
    function at(x, y, s) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
    function press(x, y) { drop(touch); tx = x; ty = y; return tw(touch, [{ opacity: 0, transform: at(x, y, 1.4) }, { opacity: 1, transform: at(x, y, 1) }], { duration: 170, easing: 'ease-out' }); }
    function lift() { return tw(touch, [{ opacity: 1, transform: at(tx, ty, 1) }, { opacity: 0, transform: at(tx, ty, 1.25) }], { duration: 220, easing: 'ease-out' }); }

    // The feed
    var ORD = { scroll: [0, 1, 2, 5, 6, 7], pass: [3, 4, 5], apply: [4, 5, 0] };
    function setFeed(order) {
      drop(cardsEl);
      cardEls.forEach(function (c) { drop(c); c.classList.remove('is-lift'); });
      while (cardsEl.firstChild) cardsEl.removeChild(cardsEl.firstChild);
      order.forEach(function (i) { cardsEl.appendChild(cardEls[i]); });
    }
    // Gestures are one continuous motion each, sampled from simple physics into a single animation per element
    // (one keyframe per frame, linear between them), so nothing stops between "finger down", "drag" and "let go":
    // the finger speeds up, lets go, and the content carries that speed into a spring (paging) or a throw.
    var FRAME = 1000 / 60;
    function frames(dur, fn) {
      var out = [], n = Math.max(2, Math.ceil(dur / FRAME));
      for (var i = 0; i <= n; i++) { var f = fn(dur * i / n); f.offset = i / n; out.push(f); }
      return out;
    }
    function springRun(x0, v0, x1, k, c) {   // position per millisecond, from x0 at v0 (px/ms) to rest at x1
      var x = x0, v = v0 * 1000, out = [x0], dt = 0.001;
      for (var i = 1; i < 3000; i++) {
        v += (-k * (x - x1) - c * v) * dt; x += v * dt; out.push(x);
        if (i > 50 && Math.abs(x - x1) < 0.3 && Math.abs(v) < 20) break;
      }
      out[out.length - 1] = x1;
      return out;
    }
    function recycle() {             // the card that left goes to the back of the feed and the feed is at rest again
      var first = cardsEl.firstElementChild;
      drop(cardsEl); drop(first); first.classList.remove('is-lift');
      cardsEl.appendChild(first);
    }
    async function advance() {       // the next job rises into place on a spring
      var sp = springRun(0, 0, -STEP, 210, 27);
      await tw(cardsEl, frames(sp.length - 1, function (t) { return { transform: 'translateY(' + sp[Math.round(t)].toFixed(2) + 'px)' }; }), { duration: sp.length - 1, easing: 'linear' });
      recycle();
    }
    function ease3(u) { return 1 - Math.pow(1 - u, 3); }
    async function fadeFeed(order) {
      await tw(feedEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease' });
      setFeed(order);
      await tw(feedEl, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
      drop(feedEl);
    }
    async function scrollOnce() {     // a flick up: the finger speeds up and lets go, the feed pages on with that speed
      drop(touch);
      var D = 310, Tp = 150, Td = 300, Tl = 220, x0 = 214, y0 = 650, v = 2 * D / Td;   // v: speed at release (px/ms)
      var sp = springRun(-D, -v, -STEP, 190, 25), T = Tp + Td + sp.length - 1;
      tw(touch, frames(Tp + Td + Tl, function (t) {
        if (t < Tp) { var e = ease3(t / Tp); return { opacity: e, transform: at(x0, y0, 1.3 - 0.3 * e) }; }
        if (t < Tp + Td) { var u = (t - Tp) / Td; return { opacity: 1, transform: at(x0 - 8 * u, y0 - D * u * u, 1) }; }
        var s = (t - Tp - Td) / Tl, g = 1 - (1 - s) * (1 - s);   // lifting off, still moving for a moment
        return { opacity: 1 - g, transform: at(x0 - 8 - 4 * s, y0 - D - v * Tl * 0.5 * g, 1 + 0.15 * g) };
      }), { duration: Tp + Td + Tl, easing: 'linear' }).catch(noop);
      await tw(cardsEl, frames(T, function (t) {
        var y = t < Tp ? 0 : t < Tp + Td ? -D * Math.pow((t - Tp) / Td, 2) : sp[Math.min(sp.length - 1, Math.round(t - Tp - Td))];
        return { transform: 'translateY(' + y.toFixed(2) + 'px)' };
      }), { duration: T, easing: 'linear' });
      recycle();
    }
    async function swipe(dir) {      // -1 passes, 1 applies. Resolves just after the throw, while the card is still flying off.
      var card = cardsEl.firstElementChild, rv = dir < 0 ? rvPass : rvApply;
      drop(touch); drop(rv);
      var x0 = dir < 0 ? 292 : 110, y0 = 430, D = 165, Tp = 150, Td = 430, Tf = 300, Tl = 200;
      var v = D / Td, acc = 2 * (560 - D - v * Tf) / (Tf * Tf);   // speed at release; the throw speeds up to leave by 560px
      function fx(u) { return D * u * u * (2 - u); }               // the finger starts gently and is still moving when it lets go
      function cardX(t) {
        if (t < Tp) return 0;
        if (t < Tp + Td) return fx((t - Tp) / Td);
        var f = t - Tp - Td;
        return D + v * f + 0.5 * acc * f * f;
      }
      tw(touch, frames(Tp + Td + Tl, function (t) {
        if (t < Tp) { var e = ease3(t / Tp); return { opacity: e, transform: at(x0, y0, 1.3 - 0.3 * e) }; }
        if (t < Tp + Td) { var u = (t - Tp) / Td; return { opacity: 1, transform: at(x0 + dir * fx(u), y0 + 14 * fx(u) / D, 1) }; }
        var s = (t - Tp - Td) / Tl, g = 1 - (1 - s) * (1 - s);
        return { opacity: 1 - g, transform: at(x0 + dir * (D + v * Tl * 0.5 * g), y0 + 14, 1 + 0.15 * g) };
      }), { duration: Tp + Td + Tl, easing: 'linear' }).catch(noop);
      var T = Tp + Td + Tf;
      tw(card, frames(T, function (t) {
        var x = cardX(t), r = Math.min(22, x / 150 * 6);
        return { transform: 'translate(' + (dir * x).toFixed(2) + 'px,' + (14 * Math.min(1, x / D)).toFixed(2) + 'px) rotate(' + (dir * r).toFixed(3) + 'deg)' };
      }), { duration: T, easing: 'linear' }).catch(noop);
      var Tr = Tp + Td + 380;      // what the swipe reveals grows with the drag, then pops as the card is thrown
      tw(rv, frames(Tr, function (t) {
        if (t < Tp + Td) { var q = Math.min(1, cardX(t) / 150); return { opacity: q, transform: 'scale(' + (0.6 + 0.4 * q).toFixed(3) + ')' }; }
        var s = (t - Tp - Td) / 380, pop = s < 0.35 ? Math.sin(s / 0.35 * Math.PI / 2) : Math.cos((s - 0.35) / 0.65 * Math.PI / 2);
        return { opacity: s < 0.35 ? 1 : 1 - ease3((s - 0.35) / 0.65), transform: 'scale(' + (1 + 0.12 * pop).toFixed(3) + ')' };
      }), { duration: Tr, easing: 'linear' }).catch(noop);
      await wait(Tp);
      card.classList.add('is-lift');
      await wait(Td + 140);
    }

    // Applying
    var webY = 0;
    function setBet(state, n) {
      var N = fields.length;
      bet.classList.toggle('is-ready', state !== 'fill');
      if (state === 'fill') { betT.textContent = 'Filling in your application'; betS.textContent = n + ' of ' + N + ' fields from Sam_Taylor_Resume.pdf'; betBar.style.strokeDashoffset = (81.7 * (1 - n / N)).toFixed(1); }
      if (state === 'ready') { betT.textContent = 'Ready for you to review'; betS.textContent = 'All ' + N + ' filled. Check it, then submit.'; }
      if (state === 'sent') { betT.textContent = 'Applied to Linear'; betS.textContent = 'Saved to your tracker'; }
    }
    function resetSheet() {
      [sheet, main, dim, load, page, bet, toast, toastC].forEach(drop);
      app.classList.remove('sheet-open');
      webY = 0;
      fields.forEach(function (f) {
        drop(f.v);
        f.inp.classList.remove('is-focus', 'is-filled');
        f.box.classList.remove('is-done');
        if (f.pick) f.pick.classList.remove('on');
        if (f.kind === 'type') f.v.textContent = '';
      });
      submit.classList.remove('is-press', 'is-busy');
      done.classList.remove('on');
      setBet('fill', 0);
    }
    async function openSheet() {
      app.classList.add('sheet-open');
      tw(main, [{ transform: 'none' }, { transform: 'translateY(8px) scale(0.92)' }], { duration: 560, easing: SHEET }).catch(noop);
      tw(dim, [{ opacity: 0 }, { opacity: 1 }], { duration: 560, easing: SHEET }).catch(noop);
      await tw(sheet, [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 560, easing: SHEET });
      await tw(load, [{ opacity: 1, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(1)' }], { duration: 480, easing: 'cubic-bezier(0.3, 0.7, 0.4, 1)' });
      tw(load, [{ opacity: 1, transform: 'scaleX(1)' }, { opacity: 0, transform: 'scaleX(1)' }], { duration: 220 }).catch(noop);
      await tw(page, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease' });
    }
    function maxScroll() { return Math.max(0, page.offsetHeight - view.clientHeight); }
    async function scrollPage(y, d) {
      y = Math.round(Math.max(0, Math.min(maxScroll(), y)));
      if (Math.abs(y - webY) < 4) return;
      var f = [{ transform: 'translateY(' + -webY + 'px)' }, { transform: 'translateY(' + -y + 'px)' }];
      webY = y;
      await tw(page, f, { duration: d || 520, easing: 'cubic-bezier(0.25, 0.8, 0.3, 1)' });
    }
    function keepInView(el) {        // the Bet bar covers the bottom of the page
      var top = el.offsetTop, h = el.offsetHeight;
      if (top - webY < 12 || top + h - webY > view.clientHeight - 120) return scrollPage(top - 150, 420);
      return Promise.resolve();
    }
    async function type(el, text) {
      for (var k = 0; k < text.length; k += 4) { el.textContent = text.slice(0, k); await wait(16); }
      el.textContent = text;
    }
    async function fillForm() {
      setBet('fill', 0);
      await tw(bet, [{ opacity: 0, transform: 'translateY(16px) scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: SPR.d, easing: SPR.e });
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i];
        await keepInView(f.box);
        f.inp.classList.add('is-focus');
        if (f.kind === 'text') await tw(f.v, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: Math.max(180, f.text.length * 17), easing: 'steps(' + f.text.length + ', end)' });
        else if (f.kind === 'file') { await wait(180); f.inp.classList.add('is-filled'); await wait(280); }
        else if (f.kind === 'opt') { await wait(170); f.pick.classList.add('on'); await wait(200); }
        else await type(f.v, f.text);
        f.inp.classList.remove('is-focus');
        f.inp.classList.add('is-filled');
        if (f.kind === 'type') f.box.classList.add('is-done');
        setBet('fill', i + 1);
        await wait(110);
      }
      setBet('ready');
    }
    async function reviewAndSubmit() {
      await wait(500);
      await scrollPage(maxScroll(), 800);    // a look over the whole form
      await wait(400);
      var y = sheet.offsetTop + view.offsetTop + submit.offsetTop - webY + submit.offsetHeight / 2;
      await press(201, y);
      submit.classList.add('is-press');
      await wait(120);
      lift().catch(noop);
      submit.classList.remove('is-press');
      submit.classList.add('is-busy');
      await wait(800);
      done.classList.add('on');
      setBet('sent');
    }
    async function closeSheet() {
      app.classList.remove('sheet-open');
      tw(main, [{ transform: 'translateY(8px) scale(0.92)' }, { transform: 'none' }], { duration: 520, easing: SHEET }).catch(noop);
      tw(dim, [{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: SHEET }).catch(noop);
      await tw(sheet, [{ transform: 'translateY(0)' }, { transform: 'translateY(105%)' }], { duration: 520, easing: SHEET });
    }
    var ISL = { opacity: 1, width: '126px', height: '37px', marginLeft: '-63px', borderRadius: '20px' };
    var ISL_OPEN = { opacity: 1, width: '370px', height: '76px', marginLeft: '-185px', borderRadius: '38px' };
    async function showToast() {   // the island grows into the alert, holds, and shrinks back into the island
      var grow = tw(toast, [ISL, ISL_OPEN], { duration: SPR.d, easing: SPR.e });
      await wait(150);
      await tw(toastC, [{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      await grow;
      await wait(2000);
      tw(toastC, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in' }).catch(noop);
      await tw(toast, [ISL_OPEN, ISL], { duration: 420, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
      drop(toast); drop(toastC);
    }
    function setTab(i, instant) {
      if (instant) lens.style.transition = 'none';
      lens.style.setProperty('--t', i);
      Array.prototype.forEach.call(tabEls, function (t, k) { t.classList.toggle('is-on', k === i); });
      if (instant) { void lens.offsetWidth; lens.style.transition = ''; }
    }

    // The four steps
    var RUN = {
      scroll: async function () {
        setFeed(ORD.scroll);
        for (;;) { await wait(1500); await scrollOnce(); }
      },
      pass: async function () {
        setFeed(ORD.pass);
        for (;;) {
          await wait(900);
          await swipe(-1);
          await advance();                 // the next job rises while the last one is still on its way out
          await wait(2000);
          await fadeFeed(ORD.pass);
        }
      },
      apply: async function () {
        setFeed(ORD.apply);
        for (;;) {
          await wait(600);
          await swipe(1);
          advance().catch(noop);           // the feed moves on behind the sheet
          await openSheet();
          await fillForm();
          await reviewAndSubmit();
          await wait(1100);
          await closeSheet();
          await showToast();
          await wait(900);
          await fadeFeed(ORD.apply);
          resetSheet();
        }
      },
      track: async function () {
        setFeed(ORD.apply);
        await wait(200);
        setTab(2);
        main.classList.add('show-track');
        await tw(row0, [{ opacity: 0, transform: 'translateY(-12px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' });
      }
    };
    function still(k) {              // reduced motion: the finished state of each step
      setFeed(k === 'scroll' ? ORD.scroll : k === 'pass' ? ORD.pass : ORD.apply);
      if (k === 'pass') { setNow(cardsEl.firstElementChild, { transform: 'translateX(-150px) rotate(-6deg)' }); setNow(rvPass, { opacity: 1, transform: 'none' }); }
      if (k === 'apply') {
        app.classList.add('sheet-open');
        setNow(main, { transform: 'translateY(8px) scale(0.92)' }); setNow(dim, { opacity: 1 }); setNow(sheet, { transform: 'none' });
        setNow(page, { opacity: 1 }); setNow(bet, { opacity: 1, transform: 'none' });
        fields.forEach(function (f) {
          f.inp.classList.add('is-filled');
          if (f.pick) f.pick.classList.add('on');
          if (f.kind === 'type') { f.v.textContent = f.text; f.box.classList.add('is-done'); }
        });
        setBet('ready');
      }
      if (k === 'track') { setTab(2, true); main.classList.add('show-track'); }
    }

    var active = steps.length ? steps[0].getAttribute('data-step') : null;
    var live = false;
    function resetAll() { resetSheet(); main.classList.remove('show-track'); setTab(0, true); }
    function play(switching) {
      stop();
      if (!live || !active) { resetAll(); setFeed(ORD.scroll); return; }
      if (calm) { resetAll(); still(active); return; }
      run(async function () {
        // A new step: the screen dips to the app's background, the next demo is set up behind it, and it comes up.
        if (switching) await tw(cut, [{ opacity: 0 }, { opacity: 1 }], { duration: 170, easing: 'ease-in' });
        resetAll();
        if (switching) {
          tw(cut, [{ opacity: 1 }, { opacity: 1, offset: 0.18 }, { opacity: 0 }], { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).then(function () { drop(cut); }, noop);
          tw(main, [{ transform: 'translateY(18px)' }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).catch(noop);
        }
        await RUN[active]();
      });
    }
    function setStep(li) {
      var k = li.getAttribute('data-step');
      steps.forEach(function (s) { s.classList.toggle('is-on', s === li); });
      if (k === active) return;
      active = k;
      play(true);
    }


    // Size: as large as fits under the top bar with a little room below, and no wider than its column. On phones
    // what's left under the pinned phone must still fit a step's text. The CSS values are the no-script fallback.
    function fit() {
      var vh = window.innerHeight, s, pp;
      if (!narrow.matches) {
        pp = Math.round(Math.max(22, Math.min(40, vh * 0.04)));
        s = Math.max(0.42, Math.min(0.84, (vh - 92 - 20 - 2 * pp) / 904, ((stage.clientWidth || 520) - 2 * pp) / 432));
      } else {
        pp = 14;
        s = vh <= 560 ? 0.5 : Math.max(0.4, Math.min(0.5, (vh - 76 - 2 * pp - 12 - 150) / 904));
      }
      // (Every height is read before anything is written, so this lays the page out once, not three times. The
      // phone's size doesn't change the heights read: the heading and the steps sit in the other column.)
      var headH = head ? head.offsetHeight : 0;
      // each step's text is centred on the phone by its own height, so steps of different lengths never overlap
      var ins = sec.querySelectorAll('.pk-step-in');
      var halves = Array.prototype.map.call(ins, function (el) { return (el.offsetHeight / 2).toFixed(1) + 'px'; });
      sec.style.setProperty('--pp', pp + 'px');
      sec.style.setProperty('--ph-s', s.toFixed(3));
      if (head) sec.style.setProperty('--head-h', (headH + 8) + 'px');
      Array.prototype.forEach.call(ins, function (el, i) { el.style.setProperty('--half', halves[i]); });
      if (ins[0]) sec.style.setProperty('--half1', halves[0]);
    }
    fit();
    setFeed(ORD.scroll);
    setBet('fill', 0);

    if (!('IntersectionObserver' in window)) { live = true; play(); return; }
    new IntersectionObserver(function (entries) {   // only runs while the phone is on screen
      var on = entries[entries.length - 1].isIntersecting;
      if (on === live) return;
      live = on;
      play();
    }, { threshold: 0.15 }).observe(box);
    // The live step is the one crossing a line through the phone's middle (on phones: the middle of the space
    // under the pinned iPhone). The line is one pixel of root, so exactly one step is ever in it.
    var io = null;
    function watch() {
      if (io) io.disconnect();
      var vh = window.innerHeight, cs = getComputedStyle(stage), top = parseFloat(cs.top), h = stage.offsetHeight;
      var line = cs.position !== 'sticky' || !isFinite(top) ? vh / 2 : narrow.matches ? (top + h + 36 + vh) / 2 : top + h / 2;
      line = Math.round(Math.max(1, Math.min(vh - 2, line)));
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setStep(en.target); });
      }, { rootMargin: (-line) + 'px 0px ' + (-(vh - line - 1)) + 'px 0px' });
      steps.forEach(function (s) { io.observe(s); });
    }
    watch();
    var queued = false;
    window.addEventListener('resize', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fit(); watch(); });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); watch(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
