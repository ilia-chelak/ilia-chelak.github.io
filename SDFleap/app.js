(() => {
  "use strict";

  const DATA = window.SDFLEAP_DATA;
  const META = DATA.meta;
  const METHOD = DATA.method;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    objects: { scene: 0, base: DATA.objects.baselines[0].id, pct: 50 },
    scenes: { scene: Math.max(0, DATA.scenes.scenes.findIndex((s) => s.id === DATA.scenes.defaultScene)), base: DATA.scenes.baselines[0].id, pct: 50 },
    initAlt: METHOD.init.defaultAlt,
    abl: { step: METHOD.ablation.defaultStepIdx, ref: METHOD.ablation.defaultRef, pct: 50 },
    dataset: Object.keys(DATA.datasets)[0]
  };

  const stroke = (body, size = 20) =>
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  const ICON = {
    paper: stroke('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
    code: stroke('<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5"/>'),
    mesh: stroke('<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
    video: stroke('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/>'),
    cite: stroke('<path d="M10 6.5H5.5V11H9c0 2.6-1.3 4.6-3.5 5.5M18.5 6.5H14V11h3.5c0 2.6-1.3 4.6-3.5 5.5"/>'),
    copy: stroke('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h4"/>', 18),
    check: stroke('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 18),
    play: '<svg class="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.4-6.4a.8.8 0 0 0 0-1.4L9.2 4.9A.8.8 0 0 0 8 5.6z" fill="currentColor"/></svg>',
    pause: '<svg class="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    close: stroke('<path d="M6 6l12 12M18 6 6 18"/>', 22),
    chevrons: '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 6.5-5.5 5.5L9 17.5M15 6.5l5.5 5.5-5.5 5.5"/></svg>'
  };

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const rich = (value) => esc(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const panel = (mod, inner) => `<div class="panel panel--${mod}">${inner}</div>`;

  function sectionHtml(id, body, action = "") {
    const intro = DATA.intros[id] ? `<p class="section-intro">${esc(DATA.intros[id])}</p>` : "";
    return `
      <section class="section section--${id}" id="${id}" aria-labelledby="${id}-title">
        <div class="section-inner">
          <header class="section-head${action ? " section-head--with-action" : ""}">
            <h2 class="section-title" id="${id}-title">${esc(DATA.sections[id])}</h2>${action}${intro}
          </header>
          ${body}
        </div>
      </section>`;
  }

  const subsectionHtml = (mod, body) => `<div class="subsection subsection--${mod}">${body}</div>`;

  function toggleGroup(label, items, active, key) {
    return `<div class="toggle-group" role="group" aria-label="${esc(label)}">${items.map((it) =>
      `<button type="button" class="toggle" data-${key}="${esc(it.id)}" aria-pressed="${it.id === active}">${esc(it.label)}</button>`
    ).join("")}</div>`;
  }

  const stageLabels = (left, right) =>
    `<div class="stage-labels" aria-hidden="true"><span class="stage-label stage-label--left">${esc(left)}</span><span class="stage-label stage-label--right">${esc(right)}</span></div>`;

  function setPressed(buttons, isOn) {
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(Boolean(isOn(b)))));
  }

  function preload(src) {
    const im = new Image();
    im.src = src;
    return (im.decode ? im.decode() : Promise.resolve()).catch(() => {});
  }

  function swipeStageHtml(cls, aspect, left, right, label) {
    return `
      <div class="swipe-stage ${cls}" style="--aspect: ${aspect[0]} / ${aspect[1]}">
        <div class="swipe-layer"><img class="swipe-img" data-side="right" src="${esc(right.src)}" alt="${esc(right.alt)}" draggable="false"></div>
        <div class="swipe-overlay"><img class="swipe-img" data-side="left" src="${esc(left.src)}" alt="${esc(left.alt)}" draggable="false"></div>
        <input class="swipe-range" type="range" min="0" max="100" step="1" value="50" aria-label="${esc(label)}">
        <div class="swipe-divider" aria-hidden="true"><span class="swipe-handle">${ICON.chevrons}</span></div>
      </div>`;
  }

  function wireSwipe(stage, startPct, onChange, onPoint) {
    const overlay = stage.querySelector(".swipe-overlay");
    const divider = stage.querySelector(".swipe-divider");
    const range = stage.querySelector(".swipe-range");
    let drag = null;

    function apply(v) {
      const pct = clamp(v, 0, 100);
      overlay.style.clipPath = `inset(0 ${(100 - pct).toFixed(3)}% 0 0)`;
      divider.style.left = `${pct}%`;
      range.value = String(Math.round(pct));
      onChange(pct);
    }

    const toPct = (clientX) => {
      const r = stage.getBoundingClientRect();
      return r.width ? ((clientX - r.left) / r.width) * 100 : 50;
    };

    range.addEventListener("input", () => apply(Number(range.value)));
    stage.addEventListener("pointerdown", (e) => {
      if (range.disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
      drag = { id: e.pointerId, x0: e.clientX, active: e.pointerType !== "touch" };
      if (drag.active) {
        e.preventDefault();
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
        apply(toPct(e.clientX));
      }
    });
    stage.addEventListener("pointermove", (e) => {
      if (drag && drag.id === e.pointerId) {
        if (e.pointerType === "mouse" && !(e.buttons & 1)) {
          drag = null;
          return;
        }
        if (!drag.active && Math.abs(e.clientX - drag.x0) > 6) {
          drag.active = true;
          try { stage.setPointerCapture(e.pointerId); } catch (_) {}
        }
        if (drag.active) apply(toPct(e.clientX));
      } else if (onPoint && e.pointerType === "mouse") {
        onPoint(e.clientX, e.clientY);
      }
    });
    const end = (e) => {
      if (drag && drag.id === e.pointerId && !drag.active && e.type === "pointerup" && onPoint) onPoint(e.clientX, e.clientY);
      drag = null;
    };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);

    apply(startPct);
    return { set: apply };
  }

  let lightbox = null;
  function openLightbox(src, alt) {
    if (!lightbox) {
      lightbox = document.createElement("dialog");
      lightbox.className = "lightbox";
      lightbox.setAttribute("aria-label", "Enlarged figure");
      lightbox.innerHTML = `
        <form method="dialog" class="lightbox-bar"><button class="icon-btn lightbox-close" aria-label="Close">${ICON.close}</button></form>
        <img class="lightbox-img" src="" alt="">
        <p class="lightbox-caption"></p>`;
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) lightbox.close();
      });
      document.body.appendChild(lightbox);
    }
    const img = lightbox.querySelector(".lightbox-img");
    img.src = src;
    img.alt = alt;
    lightbox.querySelector(".lightbox-caption").textContent = alt;
    lightbox.showModal();
  }

  function wireLightboxes(root) {
    root.querySelectorAll("[data-lightbox-src]").forEach((btn) => {
      btn.addEventListener("click", () => openLightbox(btn.dataset.lightboxSrc, btn.dataset.lightboxAlt));
    });
  }

  function fig1Svg() {
    const H = 400;
    const stops = [[0xE8, 0x73, 0x0D], [0xE5, 0x4A, 0x6E], [0x78, 0x5C, 0xDB]];
    function lerpHex(f) {
      const c = clamp(f, 0, 1) * (stops.length - 1);
      const i = Math.min(Math.floor(c), stops.length - 2);
      const t = c - i;
      return `#${[0, 1, 2].map((j) => Math.round(stops[i][j] * (1 - t) + stops[i + 1][j] * t).toString(16).padStart(2, "0")).join("")}`;
    }

    const p0u = [394, H - 146];
    const p2u = [580, H - 96];
    const loopR = 16.5;
    const loopLen = 0.175;
    const stretch = 1.15;
    const n = 420;

    function evalLeap(p1y) {
      const p1u = [488, p1y];
      const loopCenterT = 0.48;
      const pts = [];
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const bx = (1 - t) * (1 - t) * p0u[0] + 2 * (1 - t) * t * p1u[0] + t * t * p2u[0];
        const by = (1 - t) * (1 - t) * p0u[1] + 2 * (1 - t) * t * p1u[1] + t * t * p2u[1];
        const dx = 2 * (1 - t) * (p1u[0] - p0u[0]) + 2 * t * (p2u[0] - p1u[0]);
        const dy = 2 * (1 - t) * (p1u[1] - p0u[1]) + 2 * t * (p2u[1] - p1u[1]);
        const ln = Math.hypot(dx, dy) || 1;
        const tx = dx / ln;
        const ty = dy / ln;
        let x = bx;
        let y = by;
        const u = (t - (loopCenterT - loopLen / 2)) / loopLen;
        if (u > 0 && u < 1) {
          const ph = u * u * u * (u * (6 * u - 15) + 10);
          const s = Math.sin(2 * Math.PI * ph);
          const c = 1 - Math.cos(2 * Math.PI * ph);
          x += loopR * (stretch * s * tx - c * ty);
          y += loopR * (stretch * s * ty + c * tx);
        }
        pts.push([x, H - y]);
      }
      return pts;
    }

    let lo = Math.max(p0u[1], p2u[1]);
    let hi = 560;
    for (let iter = 0; iter < 32; iter++) {
      const mid = (lo + hi) / 2;
      const minY = evalLeap(mid).reduce((acc, p) => Math.min(acc, p[1]), Infinity);
      if (minY > 50) lo = mid;
      else hi = mid;
    }
    const pts = evalLeap(lo);

    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const totalLen = acc[acc.length - 1];
    const headLen = 19;
    const headW = 16;
    let cut = pts.length - 1;
    let back = pts.length - 1;
    for (let i = 0; i < pts.length; i++) {
      if (totalLen - acc[i] >= 0.6 * headLen) cut = i;
      if (totalLen - acc[i] >= headLen) back = i;
    }

    const tip = pts[pts.length - 1];
    const hl = Math.hypot(tip[0] - pts[back][0], tip[1] - pts[back][1]) || 1;
    const ux = (tip[0] - pts[back][0]) / hl;
    const uy = (tip[1] - pts[back][1]) / hl;
    const headPts = [
      tip,
      [tip[0] - headLen * ux - (headW / 2) * uy, tip[1] - headLen * uy + (headW / 2) * ux],
      [tip[0] - 0.7 * headLen * ux, tip[1] - 0.7 * headLen * uy],
      [tip[0] - headLen * ux + (headW / 2) * uy, tip[1] - headLen * uy - (headW / 2) * ux]
    ];
    const pathOf = (list) => list.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ");
    const headD = `M ${pathOf(headPts)} Z`;

    const halos = [];
    const strokes = [];
    for (let i = 0; i < cut; i += 7) {
      const end = Math.min(i + 7, cut);
      const f = acc[i] / totalLen;
      const w = 2.9 + 3.0 * f;
      const d = `M ${pathOf(pts.slice(i, end + 1))}`;
      halos.push(`<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${(w + 3.4).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`);
      strokes.push(`<path d="${d}" fill="none" stroke="${lerpHex(f)}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`);
    }

    const bx = 191;
    const by0 = 76;
    const by1 = 359;
    const bym = (by0 + by1) / 2;
    const bd = 11;
    const braceD = [
      `M ${bx} ${by0}`,
      `C ${bx + bd} ${by0}, ${bx + bd} ${by0 + 16}, ${bx + bd} ${(by0 + bym) / 2}`,
      `C ${bx + bd} ${bym - 16}, ${bx + bd} ${bym}, ${bx + 2 * bd} ${bym}`,
      `C ${bx + bd} ${bym}, ${bx + bd} ${bym + 16}, ${bx + bd} ${(by1 + bym) / 2}`,
      `C ${bx + bd} ${by1 - 16}, ${bx + bd} ${by1}, ${bx} ${by1}`
    ].join(" ");

    let topPt = pts[0];
    for (const p of pts) if (p[1] < topPt[1]) topPt = p;

    return `
      <svg class="fig1-svg" viewBox="0 0 1080 ${H}" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="fig1-wordmark-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#D96206"/>
            <stop offset="50%" stop-color="#D73C62"/>
            <stop offset="100%" stop-color="#694DC7"/>
          </linearGradient>
          <mask id="fig1-leap-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="${H}">
            <path class="fig1-leap-reveal" d="M ${pathOf(pts)}" pathLength="1" fill="none" stroke="#FFFFFF" stroke-width="26" stroke-linejoin="round"/>
          </mask>
        </defs>
        <path class="fig1-brace" d="${braceD}" fill="none" stroke="#8C869E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <g class="fig1-leap" mask="url(#fig1-leap-mask)">
          ${halos.join("")}
          <path d="${headD}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="3.2" stroke-linejoin="round"/>
          ${strokes.join("")}
          <path d="${headD}" fill="#785CDB"/>
        </g>
        <g class="fig1-leap-tag">
          <text class="fig1-wordmark" x="${topPt[0].toFixed(1)}" y="${(topPt[1] - 13).toFixed(1)}" text-anchor="middle" font-weight="700" font-size="29" letter-spacing="-0.02em" fill="url(#fig1-wordmark-grad)">SDFleap</text>
          <g transform="translate(${(topPt[0] + 64).toFixed(1)}, ${(topPt[1] - 18.2).toFixed(1)})">
            <circle cx="8" cy="0" r="7.6" fill="#FFFFFF" stroke="#694DC7" stroke-width="1.6"/>
            <path d="M 8 0 L 8 -4.6 M 8 0 L 11.6 1.6" fill="none" stroke="#694DC7" stroke-width="1.6" stroke-linecap="round"/>
            <text class="fig1-time" x="21" y="5.2" font-weight="700" font-size="15" fill="#5942A5">11 min</text>
          </g>
        </g>
      </svg>`;
  }

  function fig1Cards(prefix, alt) {
    return `
      <div class="fig1-cards">
        <div class="fig1-card fig1-card--back"><img src="assets/hero/${prefix}0.webp" alt="" width="800" height="600"></div>
        <div class="fig1-card fig1-card--mid"><img src="assets/hero/${prefix}1.webp" alt="" width="800" height="600"></div>
        <div class="fig1-card fig1-card--front"><img src="assets/hero/${prefix}2.webp" alt="${esc(alt)}" width="800" height="600"></div>
      </div>`;
  }

  function fig1Html() {
    const fineAlt = "Sharp Dragon mesh reconstructed by SDFleap in 11 minutes";
    const coarseAlt = "Coarse closed mesh of the dragon";
    const photosAlt = "Input photos of the dragon";
    const depthAlt = "Depth maps predicted from the input photos";
    return `
      <div class="fig1">
        <div class="fig1-desktop">
          <div class="fig1-stack fig1-stack--photos">${fig1Cards("photo", photosAlt)}</div>
          <div class="fig1-stack fig1-stack--depths">${fig1Cards("depth", depthAlt)}</div>
          <div class="fig1-coarse"><img src="assets/hero/hero_coarse.webp" alt="${coarseAlt}" width="1100" height="800" fetchpriority="high"></div>
          <div class="fig1-fine"><img src="assets/hero/hero_fine.webp" alt="${fineAlt}" width="2189" height="1529" fetchpriority="high"></div>
          ${fig1Svg()}
          <span class="fig1-label fig1-label--photos">Input photos</span>
          <span class="fig1-label fig1-label--depths">Predicted depth</span>
          <span class="fig1-label fig1-label--coarse">Coarse start</span>
          <span class="fig1-label fig1-label--fine">Sharp reconstruction</span>
        </div>
        <div class="fig1-mobile">
          <div class="fig1-m-row">
            <div class="fig1-m-inputs">
              <div class="fig1-m-block">${fig1Cards("photo", photosAlt)}<span class="fig1-label">Input photos</span></div>
              <div class="fig1-m-block">${fig1Cards("depth", depthAlt)}<span class="fig1-label">Predicted depth</span></div>
            </div>
            <svg class="fig1-m-brace" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1 2 C6 2 6 6 6 25 C6 44 6 50 11 50 C6 50 6 56 6 75 C6 94 6 98 1 98" fill="none" stroke="#8C869E" stroke-width="1.4" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>
            <div class="fig1-m-coarse"><img src="assets/hero/hero_coarse.webp" alt="${coarseAlt}" width="1100" height="800"><span class="fig1-label">Coarse start</span></div>
          </div>
          <div class="fig1-m-leap" aria-hidden="true">
            <svg class="fig1-m-arrow" width="30" height="34" viewBox="0 0 30 34" focusable="false">
              <defs><linearGradient id="fig1-m-arrow-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8730D"/><stop offset=".48" stop-color="#E54A6E"/><stop offset="1" stop-color="#785CDB"/></linearGradient></defs>
              <path d="M3 4C15 3 22 10 21 25" fill="none" stroke="url(#fig1-m-arrow-grad)" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M15.5 21.5 21 29.5l5.5-7.5" fill="none" stroke="#785CDB" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="fig1-m-wordmark">SDFleap</span>
            <span class="fig1-m-time"><svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" focusable="false"><circle cx="10" cy="10" r="8"/><path d="M10 5.5V10l3.4 1.8"/></svg>11 min</span>
          </div>
          <div class="fig1-m-fine"><img src="assets/hero/hero_fine.webp" alt="${fineAlt}" width="2189" height="1529"><span class="fig1-label">Sharp reconstruction</span></div>
        </div>
      </div>`;
  }

  function wireFig1Draw(root) {
    const svg = root.querySelector(".fig1-svg");
    if (!svg || reduceMotion) return;
    svg.classList.add("will-draw");
    const imgs = [...root.querySelectorAll(".fig1-desktop .fig1-coarse img, .fig1-desktop .fig1-fine img")];
    const ready = Promise.all(imgs.map((im) => (im.decode ? im.decode() : Promise.resolve()).catch(() => {})));
    let started = false;
    const finish = () => svg.classList.remove("will-draw", "is-drawing");
    const start = () => {
      if (started) return;
      started = true;
      requestAnimationFrame(() => svg.classList.add("is-drawing"));
      setTimeout(finish, 2600);
    };
    svg.addEventListener("animationend", (e) => {
      if (e.animationName === "fig1-fade") finish();
    });
    ready.then(start);
    setTimeout(start, 1600);
  }

  function heroHtml() {
    const links = [
      { mod: "paper", label: "Paper", href: META.paperUrl, note: "soon", icon: ICON.paper },
      { mod: "code", label: "Code", href: META.codeUrl, icon: ICON.code },
      { mod: "meshes", label: "Meshes", href: META.meshesUrl, icon: ICON.mesh },
      { mod: "video", label: "Video", href: META.videoUrl, icon: ICON.video },
      { mod: "bibtex", label: "BibTeX", href: "#bibtex", icon: ICON.cite, local: true }
    ];
    const linkHtml = (l) => {
      const inner = `<span class="link-icon">${l.icon}</span><span class="link-label">${esc(l.label)}</span>`;
      if (!l.href) return `<span class="link-btn link-btn--${l.mod} is-disabled" aria-disabled="true">${inner}<span class="link-note">${esc(l.note)}</span></span>`;
      const ext = l.local ? "" : ' target="_blank" rel="noopener"';
      return `<a class="link-btn link-btn--${l.mod}" href="${esc(l.href)}"${ext}>${inner}</a>`;
    };
    return `
      <header class="hero" id="top">
        <div class="hero-inner">
          <h1 class="hero-title">${META.titleLines.map((t) => `<span class="hero-title-line">${esc(t)}</span>`).join(" ")}</h1>
          <p class="hero-authors">${META.authors.map((a) =>
            `<span class="author"><a class="author-link" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.name)}</a><sup class="author-affil">${esc(a.affils.join(","))}</sup></span>`
          ).join(" ")}</p>
          <p class="hero-affiliations">${META.affiliations.map((af) =>
            `<span class="affiliation"><sup class="affiliation-id">${esc(af.id)}</sup>${esc(af.name)}</span>`
          ).join(" ")}</p>
          <nav class="link-row hero-links" aria-label="Paper resources">${links.map(linkHtml).join("")}</nav>
        </div>
        <div class="hero-figure">
          ${panel("hero", `<figure class="figure figure--hero">${fig1Html()}<figcaption class="caption">${rich(META.heroCaption)}</figcaption></figure>`)}
        </div>
      </header>`;
  }

  function tldrHtml() {
    const { columns, rows } = DATA.tldr;
    const head = (c) => `${esc(c.label)}${c.sub ? `<span class="tldr-sub">${esc(c.sub)}</span>` : ""}`;
    const cell = (r, i) => `<td class="${[columns[i].ours ? "is-ours" : "", r.weak.includes(i) ? "is-weak" : ""].join(" ").trim()}">${esc(r.values[i])}</td>`;
    const wide = `
      <table class="tldr-table tldr-table--wide" aria-labelledby="tldr-title">
        <thead><tr><td></td>${columns.map((c) => `<th scope="col"${c.ours ? ' class="is-ours"' : ""}>${head(c)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th>${columns.map((c, i) => cell(r, i)).join("")}</tr>`).join("")}</tbody>
      </table>`;
    const narrow = `
      <table class="tldr-table tldr-table--narrow" aria-labelledby="tldr-title">
        <thead><tr><td></td>${rows.map((r) => `<th scope="col">${esc(r.label)}</th>`).join("")}</tr></thead>
        <tbody>${columns.map((c, i) => `<tr${c.ours ? ' class="is-ours"' : ""}><th scope="row">${head(c)}</th>${rows.map((r) => cell(r, i)).join("")}</tr>`).join("")}</tbody>
      </table>`;
    return panel("tldr", wide + narrow);
  }

  const sceneImg = (scene, method) => `assets/gallery/${scene.id}/${method}.webp`;
  const baseAlt = (scene, base) =>
    base.id === "rgb" ? `${scene.label}, input photo` : base.id === "gt" ? `${scene.label}, ground truth` : `${scene.label} mesh reconstructed by ${base.label}`;

  function compareHtml(key) {
    const cfg = DATA[key];
    const st = state[key];
    const sc = cfg.scenes[st.scene];
    const base = cfg.baselines.find((b) => b.id === st.base);
    const thumbSize = key === "objects" ? [240, 180] : [256, 160];
    return panel("compare", `
      <div class="compare compare--${key}">
        <div class="controls controls--scenes">
          <div class="thumb-group" role="group" aria-label="Scene">
            ${cfg.scenes.map((s, i) => `
              <button type="button" class="thumb" data-scene="${i}" aria-pressed="${i === st.scene}">
                <img class="thumb-img" src="assets/gallery/${s.id}/thumb.webp" alt="" width="${thumbSize[0]}" height="${thumbSize[1]}" decoding="async">
                <span class="thumb-label">${esc(s.label)}</span>
              </button>`).join("")}
          </div>
        </div>
        <div class="compare-grid">
          <div class="controls controls--sides">${toggleGroup("Compare with", cfg.baselines, base.id, "base")}</div>
          ${stageLabels(base.label, "SDFleap")}
          ${swipeStageHtml("compare-stage", cfg.aspect,
            { src: sceneImg(sc, base.id), alt: baseAlt(sc, base) },
            { src: sceneImg(sc, "ours"), alt: `${sc.label} mesh reconstructed by SDFleap` },
            `Divider: ${base.label} on the left, SDFleap on the right`)}
          <div class="zoom-col">
            <figure class="zoom zoom--ours"><div class="zoom-view" role="img"></div><figcaption class="zoom-label">SDFleap</figcaption></figure>
            <figure class="zoom zoom--base"><div class="zoom-view" role="img"></div><figcaption class="zoom-label">${esc(base.label)}</figcaption></figure>
          </div>
        </div>
        <p class="caption">${esc(cfg.caption)}</p>
      </div>`);
  }

  function wireCompare(root, key) {
    const cfg = DATA[key];
    const st = state[key];
    const stage = root.querySelector(".swipe-stage");
    const imgL = stage.querySelector('[data-side="left"]');
    const imgR = stage.querySelector('[data-side="right"]');
    const range = stage.querySelector(".swipe-range");
    const zoomOurs = root.querySelector(".zoom--ours .zoom-view");
    const zoomBase = root.querySelector(".zoom--base .zoom-view");
    const zoomBaseLabel = root.querySelector(".zoom--base .zoom-label");
    const baseStageLabel = root.querySelector(".stage-label--left");
    const thumbs = [...root.querySelectorAll("[data-scene]")];
    const baseBtns = [...root.querySelectorAll("[data-base]")];
    const imgAspect = cfg.aspect[0] / cfg.aspect[1];
    const scene = () => cfg.scenes[st.scene];
    const base = () => cfg.baselines.find((b) => b.id === st.base);
    let focus = [...scene().focus];
    let token = 0;

    function paintZoom() {
      const box = zoomOurs.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const boxAspect = box.width / box.height;
      const zx = Math.max(scene().zoom, 1.15 * (imgAspect / boxAspect));
      const zy = zx * (boxAspect / imgAspect);
      const fw = 1 / zx;
      const fh = 1 / zy;
      const cx = clamp(focus[0], fw / 2, 1 - fw / 2);
      const cy = clamp(focus[1], fh / 2, 1 - fh / 2);
      const size = `${(zx * 100).toFixed(2)}% auto`;
      const pos = `${(((cx - fw / 2) / (1 - fw)) * 100).toFixed(3)}% ${(((cy - fh / 2) / (1 - fh)) * 100).toFixed(3)}%`;
      for (const z of [zoomOurs, zoomBase]) {
        z.style.backgroundSize = size;
        z.style.backgroundPosition = pos;
      }
    }

    function point(clientX, clientY) {
      const r = stage.getBoundingClientRect();
      focus = [clamp((clientX - r.left) / r.width, 0, 1), clamp((clientY - r.top) / r.height, 0, 1)];
      paintZoom();
    }

    function paintImages(first) {
      const sc = scene();
      const b = base();
      const ours = sceneImg(sc, "ours");
      const other = sceneImg(sc, b.id);
      const my = ++token;
      setPressed(thumbs, (t) => Number(t.dataset.scene) === st.scene);
      setPressed(baseBtns, (t) => t.dataset.base === b.id);
      zoomBaseLabel.textContent = b.label;
      baseStageLabel.textContent = b.label;
      zoomOurs.setAttribute("aria-label", `Close-up of ${sc.label}, SDFleap`);
      zoomBase.setAttribute("aria-label", `Close-up of ${sc.label}, ${b.label}`);
      range.setAttribute("aria-label", `Divider: ${b.label} on the left, SDFleap on the right`);
      const show = () => {
        if (my !== token) return;
        root.removeAttribute("aria-busy");
        imgL.src = other;
        imgL.alt = baseAlt(sc, b);
        imgR.src = ours;
        imgR.alt = `${sc.label} mesh reconstructed by SDFleap`;
        zoomOurs.style.backgroundImage = `url("${ours}")`;
        zoomBase.style.backgroundImage = `url("${other}")`;
        paintZoom();
      };
      if (first) show();
      else {
        root.setAttribute("aria-busy", "true");
        Promise.all([preload(ours), preload(other)]).then(show);
      }
    }

    thumbs.forEach((t) => t.addEventListener("click", () => {
      if (Number(t.dataset.scene) === st.scene) return;
      st.scene = Number(t.dataset.scene);
      focus = [...scene().focus];
      paintImages(false);
    }));
    baseBtns.forEach((btn) => btn.addEventListener("click", () => {
      if (btn.dataset.base === st.base) return;
      st.base = btn.dataset.base;
      paintImages(false);
    }));

    wireSwipe(stage, st.pct, (p) => { st.pct = p; }, point);
    paintImages(true);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(paintZoom).observe(zoomOurs);
    requestAnimationFrame(paintZoom);
  }

  const mmss = (s) => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;

  function raceHtml() {
    const r = METHOD.race;
    const [w, h] = r.size;
    return subsectionHtml("race", panel("race", `
        <figure class="figure race">
          <div class="race-stage">
            <div class="race-head" aria-hidden="true">
              ${r.runs.map((run) => `<p class="race-label race-label--${run.id}"><span class="race-name">${esc(run.label)}</span><span class="race-phase"></span></p>`).join("")}
              <p class="race-clock"><span class="race-clock-label">${esc(r.clockLabel)}</span><span class="race-clock-value">0:00</span></p>
            </div>
            <div class="race-media" style="--aspect: ${w} / ${h}">
              <video class="race-video" muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback width="${w}" height="${h}" poster="${esc(reduceMotion ? r.still : r.poster)}" aria-label="${esc(r.alt)}"><source src="${esc(r.clip)}" type="video/mp4"></video>
            </div>
          </div>
          <div class="player player--race">
            <button type="button" class="icon-btn player-toggle" aria-label="Play">${ICON.play}</button>
            <input class="player-range" type="range" min="0" max="${r.clock[r.clock.length - 1][0]}" step="0.05" value="0" aria-label="Training time">
          </div>
        </figure>
        <figure class="figure chart">
          <figcaption class="caption chart-caption">${esc(r.chartLead)}</figcaption>
          <div class="chart-plot"></div>
        </figure>`));
  }

  function wireRace(root, onClock) {
    const r = METHOD.race;
    const stage = root.querySelector(".race-stage");
    const vid = root.querySelector(".race-video");
    const btn = root.querySelector(".player-toggle");
    const range = root.querySelector(".player-range");
    const clockEl = root.querySelector(".race-clock-value");
    const phaseEls = [...root.querySelectorAll(".race-phase")];
    const keys = r.clock;
    const end = keys[keys.length - 1][0];
    let userPaused = reduceMotion;
    let raf = 0;
    let scrubbing = false;
    let resume = false;

    const clockAt = (t) => {
      const i = keys.findIndex((k) => k[0] >= t);
      if (i <= 0) return i === 0 ? keys[0][1] : keys[keys.length - 1][1];
      const [t0, c0] = keys[i - 1];
      const [t1, c1] = keys[i];
      return c0 + ((c1 - c0) * (t - t0)) / (t1 - t0);
    };
    const timeAt = (c) => {
      const i = keys.findIndex((k) => k[1] >= c);
      const [t0, c0] = keys[i - 1];
      const [t1, c1] = keys[i];
      return t0 + ((t1 - t0) * (c - c0)) / (c1 - c0);
    };

    function paint(t) {
      const c = clockAt(t);
      clockEl.textContent = mmss(c);
      phaseEls.forEach((el, i) => { el.textContent = r.runs[i].phases.filter((p) => p.from <= c).pop().label; });
      range.value = t.toFixed(2);
      range.style.setProperty("--fill", `${((t / end) * 100).toFixed(2)}%`);
      range.setAttribute("aria-valuetext", mmss(c));
      onClock(c);
    }
    const syncBtn = () => {
      const on = !vid.paused;
      btn.innerHTML = on ? ICON.pause : ICON.play;
      btn.setAttribute("aria-label", on ? "Pause" : "Play");
    };
    function tick() {
      paint(vid.currentTime);
      raf = vid.paused ? 0 : requestAnimationFrame(tick);
    }
    const play = () => vid.play().catch(() => {});

    vid.addEventListener("play", () => {
      syncBtn();
      if (!raf) raf = requestAnimationFrame(tick);
    });
    vid.addEventListener("pause", syncBtn);
    vid.addEventListener("seeked", () => {
      if (vid.paused) paint(vid.currentTime);
    });
    btn.addEventListener("click", () => {
      userPaused = !vid.paused;
      if (userPaused) vid.pause();
      else play();
    });
    range.addEventListener("input", () => {
      if (!scrubbing) {
        scrubbing = true;
        resume = !vid.paused;
        vid.pause();
        vid.preload = "auto";
      }
      vid.currentTime = Number(range.value);
      paint(Number(range.value));
    });
    range.addEventListener("change", () => {
      scrubbing = false;
      userPaused = !resume;
      if (resume) play();
    });

    const start = reduceMotion ? timeAt(r.stillClock) : 0;
    vid.currentTime = start;
    paint(start);
    syncBtn();
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reduceMotion) vid.preload = "auto";
    }, { rootMargin: "400px 0px" }).observe(stage);
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused) play();
      else if (!entry.isIntersecting) vid.pause();
    }, { threshold: 0.35 }).observe(stage);
  }

  function chartSvg(c, width) {
    const W = Math.round(clamp(width, 280, 640));
    const compact = W < 460;
    const H = compact ? 258 : 298;
    const padL = 34;
    const padR = compact ? 94 : 100;
    const padT = 30;
    const padB = 52;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const x = (m) => padL + (m / c.xMax) * pw;
    const y = (v) => padT + ph - (v / c.yMax) * ph;
    const f = (v) => v.toFixed(1);
    const line = (k) => c.points.map((p) => `${f(x(p.min))},${f(y(p[k]))}`).join(" ");
    const dots = (k) => c.points.map((p) => `<circle class="chart-dot chart-dot--${k}" cx="${f(x(p.min))}" cy="${f(y(p[k]))}" r="3.4"/>`).join("");
    const last = c.points[c.points.length - 1];
    const initW = x(c.initEndMin) - padL;
    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`Mean F1 over training time on ten Skoltech3D objects. After ${last.min} minutes: ${c.oursLabel} ${last.ours}%, ${c.sphereLabel} ${last.sphere}%.`)}">
        <rect class="chart-init" x="${padL}" y="${padT}" width="${f(initW)}" height="${ph}"/>
        <line class="chart-now" x1="0" x2="0" y1="${padT}" y2="${padT + ph}" data-x0="${padL}" data-k="${f(pw / c.xMax)}"/>
        ${[0, 20, 40, 60, 80].map((v) => `
          <line class="chart-grid${v === 0 ? " chart-grid--base" : ""}" x1="${padL}" x2="${padL + pw}" y1="${f(y(v))}" y2="${f(y(v))}"/>
          <text class="chart-tick" x="${padL - 8}" y="${f(y(v))}" text-anchor="end" dominant-baseline="central">${v}</text>`).join("")}
        ${[0, 2, 4, 6, 8, 10].map((t) => `<text class="chart-tick" x="${f(x(t))}" y="${padT + ph + 19}" text-anchor="middle">${t}</text>`).join("")}
        <text class="chart-init-label" x="${f(padL + initW + 5)}" y="${padT + 14}">${esc(c.initLabel)}</text>
        <text class="chart-axis" x="${f(padL + pw / 2)}" y="${H - 6}" text-anchor="middle">${esc(c.xLabel)}</text>
        <text class="chart-axis" x="0" y="${padT - 14}">${esc(c.yLabel)}</text>
        <polyline class="chart-line chart-line--sphere" points="${line("sphere")}"/>
        <polyline class="chart-line chart-line--ours" points="${line("ours")}"/>
        ${dots("sphere")}${dots("ours")}
        <text class="chart-end chart-end--ours" x="${f(x(last.min) + 10)}" y="${f(y(last.ours))}" dominant-baseline="central">${esc(c.oursLabel)}</text>
        <text class="chart-end chart-end--sphere" x="${f(x(last.min) + 10)}" y="${f(y(last.sphere))}" dominant-baseline="central">${esc(c.sphereLabel)}</text>
      </svg>`;
  }

  function wireChart(root) {
    const c = METHOD.race.chart;
    const plot = root.querySelector(".chart-plot");
    let lastW = 0;
    let now = 0;
    let mark = null;
    const place = () => {
      if (mark) mark.setAttribute("transform", `translate(${(Number(mark.dataset.x0) + Number(mark.dataset.k) * now).toFixed(1)} 0)`);
    };
    const draw = () => {
      const w = Math.round(plot.clientWidth);
      if (!w || w === lastW) return;
      lastW = w;
      plot.innerHTML = chartSvg(c, w);
      mark = plot.querySelector(".chart-now");
      place();
    };
    draw();
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(draw).observe(plot);
    return (seconds) => {
      now = clamp(seconds / 60, 0, c.xMax);
      place();
    };
  }

  function initHtml() {
    const c = METHOD.init;
    const alt = c.alternatives.find((a) => a.id === state.initAlt) || c.alternatives[0];
    const imgBtn = (mod, item) => `
      <button type="button" class="init-img init-img--${mod}" data-lightbox-src="${esc(item.img)}" data-lightbox-alt="${esc(item.alt)}" aria-label="Enlarge: ${esc(item.alt)}">
        <img src="${esc(item.img)}" alt="${esc(item.alt)}" width="900" height="1626" loading="lazy" decoding="async">
      </button>`;
    return subsectionHtml("init", panel("init", `
      <figure class="figure init">
        <div class="init-grid">
          <div class="controls controls--sides">${toggleGroup("Starting shape", c.alternatives, alt.id, "alt")}</div>
          ${stageLabels(alt.label, c.ours.label)}
          ${imgBtn("alt", alt)}
          ${imgBtn("ours", c.ours)}
        </div>
        <img class="init-colorbar" src="${esc(c.colorbar)}" alt="${esc(c.colorbarAlt)}" width="1553" height="113" loading="lazy" decoding="async">
        <figcaption class="caption" aria-live="polite">${esc(alt.caption)}</figcaption>
      </figure>`));
  }

  function wireInit(root) {
    const c = METHOD.init;
    const btns = [...root.querySelectorAll("[data-alt]")];
    const altBtn = root.querySelector(".init-img--alt");
    const altImg = altBtn.querySelector("img");
    const cap = root.querySelector(".caption");
    let token = 0;
    btns.forEach((b) => b.addEventListener("click", () => {
      const alt = c.alternatives.find((a) => a.id === b.dataset.alt);
      if (!alt || alt.id === state.initAlt) return;
      state.initAlt = alt.id;
      setPressed(btns, (x) => x.dataset.alt === alt.id);
      root.querySelector(".stage-label--left").textContent = alt.label;
      cap.textContent = alt.caption;
      altBtn.dataset.lightboxSrc = alt.img;
      altBtn.dataset.lightboxAlt = alt.alt;
      altBtn.setAttribute("aria-label", `Enlarge: ${alt.alt}`);
      const my = ++token;
      preload(alt.img).then(() => {
        if (my !== token) return;
        altImg.src = alt.img;
        altImg.alt = alt.alt;
      });
    }));
  }

  function overviewHtml() {
    const o = METHOD.overview;
    const s0 = o.steps[0];
    const chev = (d) => `<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
    return subsectionHtml("overview", panel("overview", `
      <div class="ov">
        <div class="ov-tabs" role="group" aria-label="${esc(o.label)}">${o.steps.map((s, i) => `
          <button type="button" class="toggle ov-tab" data-step="${i}" aria-pressed="${i === 0}" aria-label="${i + 1}. ${esc(s.short)}"><span class="ov-tab-num" aria-hidden="true">${i + 1}</span><span class="ov-tab-name" aria-hidden="true">${esc(s.short)}</span></button>`).join("")}
        </div>
        <div class="ov-stage">
          <img class="ov-poster" src="${esc((reduceMotion && s0.still) || s0.poster)}" alt="${esc(s0.alt)}" width="1920" height="1080" loading="lazy" decoding="async" draggable="false">
          <video class="ov-video" muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback aria-hidden="true" tabindex="-1"></video>
          <div class="ov-overlay" aria-hidden="true">
            ${o.steps.map((s, i) => (s.labels || []).map((l) => `<span class="ov-label" data-for="${i}" style="left: ${l.x}%; top: ${l.y}%">${esc(l.text)}</span>`).join("")).join("")}
            <span class="ov-legend" data-for="${o.steps.findIndex((s) => s.legend)}">${o.legend.map((l) => `<span class="ov-key ov-key--${l.id}">${esc(l.label)}</span>`).join("")}</span>
            <figure class="ov-photo" data-for="${o.steps.map((s, i) => (s.photo ? i : "")).filter(String).join(" ")}">${fig1Cards("photo", "")}<figcaption class="ov-photo-label">${esc(o.photoLabel)}</figcaption></figure>
          </div>
          <button type="button" class="ov-pause" aria-label="Pause the animation">${ICON.pause}</button>
        </div>
        <div class="ov-text">
          <div class="ov-copy">
            <div class="ov-copy-now" aria-live="polite">
              <h3 class="ov-title">${esc(s0.title)}</h3>
              <p class="ov-line">${esc(s0.line)}</p>
            </div>
            <div class="ov-sizer" aria-hidden="true">${o.steps.map((s) => `<div><p class="ov-title">${esc(s.title)}</p><p class="ov-line">${esc(s.line)}</p></div>`).join("")}</div>
          </div>
          <div class="ov-nav">
            <button type="button" class="ov-btn ov-prev" aria-disabled="true">${chev("m14.5 6-6 6 6 6")}<span>Back</span></button>
            <button type="button" class="ov-btn ov-next"><span class="ov-swap"><span class="ov-next-text">Next</span><span class="ov-next-size" aria-hidden="true">Start over</span></span>${chev("m9.5 6 6 6-6 6")}</button>
          </div>
        </div>
      </div>`));
  }

  function wireOverview(root) {
    const o = METHOD.overview;
    const steps = o.steps;
    const last = steps.length - 1;
    const ov = root.querySelector(".ov");
    const stage = root.querySelector(".ov-stage");
    const img = root.querySelector(".ov-poster");
    const vid = root.querySelector(".ov-video");
    const pauseBtn = root.querySelector(".ov-pause");
    const tabs = [...root.querySelectorAll(".ov-tab")];
    const marks = [...root.querySelectorAll("[data-for]")];
    const title = root.querySelector(".ov-title");
    const line = root.querySelector(".ov-line");
    const prev = root.querySelector(".ov-prev");
    const next = root.querySelector(".ov-next");
    const FADE_MS = 240;
    let cur = 0;
    let inView = false;
    let userPaused = reduceMotion;
    let token = 0;
    let swiped = false;

    const wanted = () => inView && !userPaused;
    const clipOf = (i) => steps[i].clip;
    const picOf = (i) => (userPaused && steps[i].still) || steps[i].poster;

    function syncPause() {
      const on = !userPaused;
      pauseBtn.innerHTML = on ? ICON.pause : ICON.play;
      pauseBtn.setAttribute("aria-label", on ? "Pause the animation" : "Play the animation");
      ov.dataset.paused = String(!on);
    }

    function play() {
      if (!wanted()) return;
      if (vid.dataset.step !== String(cur)) {
        vid.dataset.step = String(cur);
        vid.src = clipOf(cur);
      }
      vid.play().catch(() => {});
    }

    vid.addEventListener("playing", () => {
      if (vid.dataset.step === String(cur)) stage.classList.add("has-video");
    });

    function paint() {
      const s = steps[cur];
      setPressed(tabs, (b) => Number(b.dataset.step) === cur);
      marks.forEach((m) => m.classList.toggle("is-on", m.dataset.for.split(" ").includes(String(cur))));
      title.textContent = s.title;
      line.textContent = s.line;
      prev.setAttribute("aria-disabled", String(cur === 0));
      const again = cur === last;
      next.querySelector(".ov-next-text").textContent = again ? "Start over" : "Next";
      ov.dataset.step = s.id;
    }

    function show(i) {
      i = clamp(i, 0, last);
      if (i === cur) return;
      cur = i;
      const my = ++token;
      paint();
      if (cur < last) preload(picOf(cur + 1));
      preload(picOf(i)).then(() => {
        if (my !== token) return;
        img.src = picOf(i);
        img.alt = steps[i].alt;
        stage.classList.remove("has-video");
        setTimeout(() => {
          if (my !== token) return;
          vid.pause();
          play();
        }, reduceMotion ? 0 : FADE_MS);
      });
    }

    function togglePause() {
      userPaused = !userPaused;
      syncPause();
      if (userPaused) vid.pause();
      else play();
    }

    tabs.forEach((b) => b.addEventListener("click", () => show(Number(b.dataset.step))));
    prev.addEventListener("click", () => show(cur - 1));
    next.addEventListener("click", () => show(cur === last ? 0 : cur + 1));
    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePause();
    });
    stage.addEventListener("click", () => {
      if (swiped) {
        swiped = false;
        return;
      }
      togglePause();
    });

    ov.addEventListener("keydown", (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const onTab = e.target instanceof Element && e.target.closest(".ov-tab");
      const from = onTab ? Number(onTab.dataset.step) : cur;
      const to = { ArrowRight: from + 1, ArrowLeft: from - 1 }[e.key] ?? (onTab ? { Home: 0, End: last }[e.key] : undefined);
      if (to === undefined) return;
      e.preventDefault();
      show(to);
      if (onTab) tabs[cur].focus();
    });

    let touch = null;
    stage.addEventListener("pointerdown", (e) => {
      touch = e.pointerType === "mouse" ? null : { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    stage.addEventListener("pointerup", (e) => {
      if (!touch || e.pointerId !== touch.id) return;
      const dx = e.clientX - touch.x;
      const dy = e.clientY - touch.y;
      touch = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        swiped = true;
        setTimeout(() => { swiped = false; }, 400);
        show(cur + (dx < 0 ? 1 : -1));
      }
    });
    stage.addEventListener("pointercancel", () => { touch = null; });

    paint();
    syncPause();
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) preload(picOf(Math.min(last, cur + 1)));
    }, { rootMargin: "400px 0px" }).observe(stage);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) play();
      else vid.pause();
    }, { threshold: 0.35 }).observe(stage);
  }

  function ablationHtml() {
    const a = METHOD.ablation;
    const cur = a.steps[state.abl.step];
    return subsectionHtml("ablation", panel("ablation", `
      <figure class="figure ablation">
        <div class="steps" role="group" aria-label="Training stage">
          <div class="steps-head" aria-hidden="true">
            <span class="steps-corner"></span>
            ${a.rows.map((r) => `<span class="steps-rowlabel">${esc(r.label)}</span>`).join("")}
          </div>
          ${a.steps.map((s, i) => `
            <button type="button" class="step" data-step="${i}" aria-pressed="${i === state.abl.step}" aria-label="${esc(`${s.label}: ${a.rows.map((r) => `${r.label} ${s[r.key]}`).join(", ")}`)}">
              <span class="step-name">${esc(s.label)}</span>
              ${a.rows.map((r) => `<span class="step-value">${esc(s[r.key])}</span>`).join("")}
            </button>`).join("")}
        </div>
        <div class="controls controls--refs">${toggleGroup("Left image", a.refs, state.abl.ref, "ref")}</div>
        ${stageLabels("", cur.label)}
        ${swipeStageHtml("ablation-stage", [2000, 1333],
          { src: a.steps[0].img, alt: "" }, { src: cur.img, alt: "" }, "Divider")}
        <figcaption class="caption" aria-live="polite"></figcaption>
      </figure>`));
  }

  function wireAblation(root) {
    const a = METHOD.ablation;
    const st = state.abl;
    const stage = root.querySelector(".swipe-stage");
    const imgL = stage.querySelector('[data-side="left"]');
    const imgR = stage.querySelector('[data-side="right"]');
    const range = stage.querySelector(".swipe-range");
    const stepBtns = [...root.querySelectorAll("[data-step]")];
    const refBtns = [...root.querySelectorAll("[data-ref]")];
    const refGroup = root.querySelector(".controls--refs .toggle-group");
    const labelL = root.querySelector(".stage-label--left");
    const labelR = root.querySelector(".stage-label--right");
    const cap = root.querySelector(".caption");
    let token = 0;

    function paint() {
      const cur = a.steps[st.step];
      const single = st.step === 0;
      const ref = a.steps[single || st.ref === "sphere" ? 0 : st.step - 1];
      setPressed(stepBtns, (b) => Number(b.dataset.step) === st.step);
      setPressed(refBtns, (b) => b.dataset.ref === st.ref);
      refGroup.hidden = single;
      labelL.textContent = single ? "" : ref.label;
      labelR.textContent = cur.label;
      cap.textContent = cur.caption;
      range.disabled = single;
      range.setAttribute("aria-label", `Divider: ${ref.label} on the left, ${cur.label} on the right`);
      const my = ++token;
      Promise.all([preload(cur.img), preload(ref.img)]).then(() => {
        if (my !== token) return;
        stage.classList.toggle("is-single", single);
        imgR.src = cur.img;
        imgR.alt = `${a.scene} reconstruction: ${cur.label}`;
        imgL.src = ref.img;
        imgL.alt = single ? "" : `${a.scene} reconstruction: ${ref.label}`;
      });
    }

    stepBtns.forEach((b) => b.addEventListener("click", () => {
      st.step = Number(b.dataset.step);
      paint();
    }));
    refBtns.forEach((b) => b.addEventListener("click", () => {
      st.ref = b.dataset.ref;
      paint();
    }));
    wireSwipe(stage, st.pct, (p) => { st.pct = p; }, null);
    paint();
  }

  function formatScore(v, ds) {
    if (v == null) return "–";
    return v.toFixed(ds.digits === 2 && v >= 10 ? 1 : ds.digits);
  }

  function ranks(values, direction) {
    const sorted = [...new Set(values.filter((v) => v != null))].sort((p, q) => (direction === "higher" ? q - p : p - q));
    return { best: sorted[0], second: sorted[1] };
  }

  const summaryFirst = window.matchMedia("(max-width: 640px)");

  function tableHtml(ds) {
    const rankCls = (v, r) => (v === r.best ? " is-best" : v === r.second ? " is-second" : "");
    const meanRank = ranks(ds.methods.map((m) => m.mean), ds.direction);
    const sceneRanks = ds.scenes.map((sc) => ranks(ds.methods.map((m) => sc.scores[m.id]), ds.direction));
    const first = summaryFirst.matches;
    const order = (scenes, mean, time) => (first ? [mean, time, scenes] : [scenes, mean, time]).join("");
    return `
      <div class="table-wrap" role="region" aria-label="${esc(ds.name)} scores" tabindex="0">
        <table class="results-table${first ? " is-summary-first" : ""}">
          <thead>
            <tr>
              <th scope="col" class="col-method">Method</th>
              ${order(
                ds.scenes.map((sc) => `<th scope="col" class="col-num col-scene">${sc.name.split("\n").map(esc).join("<br>")}</th>`).join(""),
                `<th scope="col" class="col-num col-mean">Mean</th>`,
                `<th scope="col" class="col-num col-time">Time</th>`)}
            </tr>
          </thead>
          <tbody>
            ${ds.methods.map((m) => `
              <tr class="row${m.highlight ? " row--ours" : ""}">
                <th scope="row" class="col-method">${esc(m.name)}</th>
                ${order(
                  ds.scenes.map((sc, i) => `<td class="col-num${rankCls(sc.scores[m.id], sceneRanks[i])}">${formatScore(sc.scores[m.id], ds)}</td>`).join(""),
                  `<td class="col-num col-mean${rankCls(m.mean, meanRank)}">${formatScore(m.mean, ds)}</td>`,
                  `<td class="col-num col-time">${esc(m.time)}</td>`)}
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <p class="footnote">${esc(ds.footnote)}</p>`;
  }

  function resultsHtml() {
    const sets = Object.values(DATA.datasets).map((d) => ({ id: d.id, label: d.name }));
    return panel("results", `
      <div class="results">
        <div class="controls controls--datasets">${toggleGroup("Benchmark", sets, state.dataset, "dataset")}</div>
        <div class="results-body">${tableHtml(DATA.datasets[state.dataset])}</div>
      </div>`);
  }

  function wireResults(root) {
    const btns = [...root.querySelectorAll("[data-dataset]")];
    const body = root.querySelector(".results-body");
    const show = () => { body.innerHTML = tableHtml(DATA.datasets[state.dataset]); };
    btns.forEach((b) => b.addEventListener("click", () => {
      state.dataset = b.dataset.dataset;
      setPressed(btns, (x) => x.dataset.dataset === state.dataset);
      show();
    }));
    summaryFirst.addEventListener("change", show);
  }

  function bibtexHtml() {
    const copy = `<button type="button" class="copy-btn"><span class="copy-icon">${ICON.copy}</span><span class="copy-label">Copy</span></button>`;
    const lines = META.bibtex.split("\n").map((l) => `<span class="bibtex-line">${esc(l)}</span>`).join("");
    return sectionHtml("bibtex", `<div class="bibtex"><pre class="bibtex-code"><code>${lines}</code></pre></div>`, copy);
  }

  function wireCopy(root) {
    const btn = root.querySelector(".copy-btn");
    const label = btn.querySelector(".copy-label");
    const icon = btn.querySelector(".copy-icon");
    let timer = 0;
    const done = () => {
      label.textContent = "Copied";
      icon.innerHTML = ICON.check;
      btn.classList.add("is-copied");
      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = "Copy";
        icon.innerHTML = ICON.copy;
        btn.classList.remove("is-copied");
      }, 1800);
    };
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = META.bibtex;
      ta.setAttribute("readonly", "");
      ta.className = "visually-hidden";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
      done();
    };
    btn.addEventListener("click", () => {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(META.bibtex).then(done, fallback);
      else fallback();
    });
  }

  function ackHtml() {
    const para = (item) => `<p>${esc(item.text)}${(item.links || []).map((seg) =>
      seg.url ? `<a href="${esc(seg.url)}" target="_blank" rel="noopener">${esc(seg.label)}</a>` : esc(seg.text)
    ).join("")}</p>`;
    return sectionHtml("acknowledgements", `<div class="ack-text">${META.acknowledgements.map(para).join("")}</div>`);
  }

  function renderPage() {
    const root = document.getElementById("app-root");
    root.innerHTML = `
      ${heroHtml()}
      <main id="main-content">
        ${sectionHtml("tldr", tldrHtml())}
        ${sectionHtml("objects", compareHtml("objects"))}
        ${sectionHtml("training-time", raceHtml())}
        ${sectionHtml("overview", overviewHtml())}
        ${sectionHtml("scenes", compareHtml("scenes"))}
        ${sectionHtml("closed-mesh", initHtml())}
        ${sectionHtml("stages", ablationHtml())}
        ${sectionHtml("results", resultsHtml())}
        ${bibtexHtml()}
        ${ackHtml()}
      </main>
      <footer class="footer"><div class="footer-inner"><p class="footer-text">${esc(META.footer)}</p></div></footer>`;

    wireFig1Draw(root.querySelector(".hero"));
    wireCompare(root.querySelector(".compare--objects"), "objects");
    wireCompare(root.querySelector(".compare--scenes"), "scenes");
    wireRace(root.querySelector(".subsection--race"), wireChart(root.querySelector(".subsection--race")));
    wireOverview(root.querySelector(".subsection--overview"));
    wireInit(root.querySelector(".subsection--init"));
    wireAblation(root.querySelector(".subsection--ablation"));
    wireResults(root.querySelector(".section--results"));
    wireCopy(root.querySelector(".section--bibtex"));
    wireLightboxes(root);

    if (window.location.hash.length > 1) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) requestAnimationFrame(() => target.scrollIntoView());
    }
  }

  renderPage();
})();
