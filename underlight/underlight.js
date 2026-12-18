/* Underlight 0.5 runtime. No dependencies.
   Everything on the page is a pure function of one number: idx, the position along the scenes.
   Scroll is the default input. */
(function () {
  "use strict";
  var root = document.documentElement,
    body = document.body,
    stage = document.querySelector(".ul-stage"),
    rail = document.querySelector(".ul-rail"),
    crown = document.querySelector(".ul-crown"),
    S = [],
    N = 0,
    links = [],
    stepValue = parseFloat(
      getComputedStyle(root).getPropertyValue("--ul-step"),
    ),
    step = Number.isFinite(stepValue) && stepValue > 0 ? stepValue : 0.75,
    th = null,
    ax = false,
    navY = 0,
    tick = 0,
    act = -1,
    railH = 0,
    thH = 0,
    first = true,
    pkT = 0,
    dragging = false,
    settleT = 0,
    lastIn = 0,
    hud = null,
    modes = {},
    byId = {};
  var DEF = {
    prelude: "thin",
    plate: "cut",
    screen: "screen",
    endcap: "sealed",
  };
  function cl(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  /* HOLDS: a scene may carry data-hold="n": n extra steps of scroll during which its hidden content
     ([data-reveal]) is revealed. The scene stays put, --ul-r on it runs 0 to 1, then the next scene arrives.
     C[i] is the scroll position (in steps) where scene i settles; span is the total length of all scenes. */
  var H = [],
    C = [],
    span = 0,
    progUntil = 0,
    lastK = -1;
  function computeHolds() {
    H = [];
    C = [];
    span = 0;
    S.forEach(function (s, i) {
      H[i] = Math.max(0, parseFloat(s.getAttribute("data-hold")) || 0);
      C[i] = i ? C[i - 1] + H[i - 1] + 1 : 0;
    });
    if (S.length) span = C[S.length - 1] + H[S.length - 1];
    root.style.setProperty("--ul-n", span);
  }
  /* scroll position in steps to a continuous scene index: constant through a hold, moving between scenes */
  function virt(s) {
    for (var i = 0; i < S.length; i++) {
      var e = C[i] + H[i];
      if (s <= e) return i;
      if (i < S.length - 1 && s < e + 1) return i + (s - e);
    }
    return Math.max(0, S.length - 1);
  }
  function rv(i, s) {
    return i < 0 || i >= S.length || !H[i] ? 0 : cl((s - C[i]) / H[i]);
  }
  function reveal(s, v) {
    S.forEach(function (sc, i) {
      var r = H[i] ? rv(i, s) : 1;
      if (sc._r !== r) {
        sc._r = r;
        sc.style.setProperty("--ul-r", r.toFixed(3));
        [].forEach.call(sc.querySelectorAll("[data-reveal]"), function (el) {
          if (el._i == null) el._i = parseFloat(el.style.getPropertyValue("--i")) || 0;
          el.inert = !(H[i] && r * 3 - el._i > 0.02);
        });
      }
    });
    var i0 = Math.min(S.length - 1, Math.floor(v)),
      t = v - i0;
    set("--ul-lv", rv(i0, s) * (1 - t) + rv(i0 + 1, s) * t);
    var k = Math.min(S.length - 1, Math.max(0, Math.round(v)));
    if (k !== lastK) {
      lastK = k;
      document.dispatchEvent(
        new CustomEvent("ul:scene", { detail: { index: k, id: S[k].id } }),
      );
    }
  }
  function kind(el) {
    return el.dataset.kind || "plate";
  }
  function state(el) {
    return el.dataset.state || DEF[kind(el)] || "cut";
  }
  function showRail(el) {
    return kind(el) === "plate" ? 1 : 0;
  }
  function showNav(el) {
    var k = kind(el);
    return k === "plate" || k === "endcap" ? 1 : 0;
  }
  function set(n, v) {
    root.style.setProperty(n, v.toFixed(3));
  }
  function at(i) {
    return C[i] * innerHeight * step;
  }
  function cur() {
    if (!N) return 0;
    return Math.min(
      N - 1,
      Math.max(0, Math.round(virt(scrollY / (innerHeight * step)))),
    );
  }
  function go(i) {
    if (!N) return;
    i = Number(i);
    if (!Number.isFinite(i)) return;
    i = Math.max(0, Math.min(N - 1, Math.round(i)));
    scrollTo({
      top: at(i),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  /* dev tools: layers view and a live readout. Off unless asked for */
  var dev =
    root.hasAttribute("data-ul-dev") || /[?&]ul=dev\b/.test(location.search);
  try {
    dev = dev || localStorage.getItem("ulDev") === "1";
  } catch (e) {}
  if (dev) {
    body.setAttribute("data-ul-dev", "");
    hud = document.createElement("div");
    hud.className = "ul-hud";
    body.appendChild(hud);
    [].forEach.call(document.querySelectorAll("[data-layer]"), function (el) {
      var s = document.createElement("span");
      s.className = "ul-lbl";
      s.setAttribute("aria-hidden", "true");
      s.textContent = el.dataset.layer;
      el.appendChild(s);
    });
    addEventListener("keydown", function (e) {
      if (
        (e.key === "l" || e.key === "L") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
      )
        body.toggleAttribute("data-layers");
    });
  }

  try {
    modes = JSON.parse((crown && crown.dataset.ulModes) || "{}");
  } catch (e) {}
  /* build(): read the scenes of the current page (or the document) and rebuild everything derived from them */
  function linkClick(a) {
    return function (ev) {
      ev.preventDefault();
      progUntil = Date.now() + 2200;
      if (a._end) scrollTo({ top: root.scrollHeight - innerHeight, behavior: "smooth" });
      else if (a._i != null) go(a._i);
    };
  }
  function build() {
    var pg = document.querySelector(".ul-page:not([hidden])");
    S = [].slice.call((pg || document).querySelectorAll(".ul-scene"));
    N = S.length;
    byId = {};
    S.forEach(function (s, i) {
      s._r = undefined;
      if (s.id) byId[s.id] = i;
    });
    computeHolds();
    var nav = document.querySelector(".ul-nav");
    if (nav && nav.hasAttribute("data-ul-auto")) {
      nav.textContent = "";
      S.forEach(function (s) {
        if (s.dataset.nav && s.id) {
          var a = document.createElement("a");
          a.href = "#" + s.id;
          a.textContent = s.dataset.nav;
          nav.appendChild(a);
        }
      });
      var ecn = document.querySelector(".ul-endcap[data-nav]");
      if (ecn) {
        var ea = document.createElement("a");
        ea.href = "#" + ecn.id;
        ea.textContent = ecn.dataset.nav;
        nav.appendChild(ea);
      }
    }
    links = [].slice.call(document.querySelectorAll(".ul-nav a"));
    links.forEach(function (a) {
      var id = (a.getAttribute("href") || "").slice(1);
      a._i = byId[id];
      a._end = !!(document.getElementById(id) && document.getElementById(id).classList.contains("ul-endcap"));
      if (!a._b) {
        a._b = 1;
        a.addEventListener("click", linkClick(a));
      }
    });
    [].forEach.call(
      document.querySelectorAll("[data-ul-home],.ul-crown a.nm"),
      function (a) {
        var id = (a.getAttribute("href") || "").slice(1);
        a._i = byId[id] != null ? byId[id] : 0;
        if (!a._b) {
          a._b = 1;
          a.addEventListener("click", function (ev) {
            ev.preventDefault();
            go(a._i);
          });
        }
      },
    );
    buildRail();
    act = -1;
    first = true;
    lastK = -1;
  }

  [].forEach.call(document.querySelectorAll("[data-ul-letters]"), function (h) {
    var s = h.textContent;
    h.textContent = "";
    h.setAttribute("aria-label", s);
    s.split(" ").forEach(function (word, wi) {
      if (wi) h.appendChild(document.createTextNode(" "));
      var w = document.createElement("span");
      w.className = "ul-w";
      w.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (c) {
        var e = document.createElement("span");
        e.className = "ul-l";
        e.textContent = c;
        e.style.setProperty("--r", Math.random().toFixed(2));
        e.style.setProperty("--q", Math.random().toFixed(2));
        e.style.setProperty("--d", Math.round(Math.random() * 90));
        w.appendChild(e);
      });
      h.appendChild(w);
    });
  });

  function buildRail() {
    if (!rail) return;
    ax = rail.dataset.axis === "x";
    [].slice.call(rail.querySelectorAll("u")).forEach(function (n) {
      n.remove();
    });
    if (!th) {
      th = document.createElement("i");
      rail.appendChild(th);
    }
    S.forEach(function (s, i) {
      if (!showRail(s)) return;
      var u = document.createElement("u");
      u.style[ax ? "left" : "top"] = (C[i] / Math.max(1, span)) * 100 + "%";
      rail.appendChild(u);
    });
  }
  function size() {
    if (rail) {
      railH = ax ? rail.clientWidth : rail.clientHeight;
      thH = ax ? th.offsetWidth : th.offsetHeight;
    }
  }
  function nmw() {
    var n = crown && crown.querySelector(".nm");
    if (n) root.style.setProperty("--ul-nmw", n.offsetWidth + "px");
  }
  function peek(ms) {
    if (!crown || crown.hasAttribute("data-notch")) return;
    crown.classList.add("open");
    clearTimeout(pkT);
    pkT = setTimeout(function () {
      if (!(box && box._open)) crown.classList.remove("open");
    }, ms || 1700);
  }
  function setT(sel, v) {
    [].forEach.call(document.querySelectorAll(sel), function (n) {
      if (n.textContent === v) return;
      n.textContent = v;
      n.classList.remove("roll");
      void n.offsetWidth;
      n.classList.add("roll");
    });
  }

  /* the one function that draws the page. idx 0 is the first scene, 1 the second, and so on */
  function render(idx, p) {
    if (!N) return;
    idx = Number(idx);
    if (!Number.isFinite(idx)) idx = 0;
    idx = Math.max(0, Math.min(N - 1, idx));
    if (p == null || !Number.isFinite(Number(p))) p = N > 1 ? idx / (N - 1) : 0;
    else p = cl(Number(p));
    var i0 = Math.min(N - 1, Math.max(0, Math.floor(idx))),
      i1 = Math.min(N - 1, i0 + 1),
      g = cl((idx - i0 - 0.25) / 0.5);
    g = g * g * (3 - 2 * g);
    var a = S[i0],
      b = S[i1],
      sa = state(a),
      sb = state(b);
    function mix(x, y) {
      return x * (1 - g) + y * g;
    }
    set("--ul-p", p);
    set("--ul-open", mix(sa === "cut" ? 1 : 0, sb === "cut" ? 1 : 0));
    set(
      "--ul-lit",
      mix(
        sa === "sealed" || sa === "screen" ? 0 : 1,
        sb === "sealed" || sb === "screen" ? 0 : 1,
      ),
    );
    set("--ul-screen", mix(sa === "screen" ? 1 : 0, sb === "screen" ? 1 : 0));
    set("--ul-rail", mix(showRail(a), showRail(b)));
    set("--ul-navv", mix(showNav(a), showNav(b)));
    S.forEach(function (el, i) {
      var d = idx - i,
        ad = Math.abs(d),
        side = el.dataset.enter,
        v,
        c = 1,
        x = 0;
      if (side === "left" || side === "right") {
        v = cl(1.8 - 2 * ad);
        c = cl(1.5 - 2.7 * ad);
        x = (d < 0 ? -1 : 1) * (1 - v) * 60 * (side === "right" ? -1 : 1);
      } else v = cl(1.7 - 2.4 * ad);
      el.style.setProperty("--ul-a", v.toFixed(3));
      el.style.setProperty("--ul-c", c.toFixed(3));
      el.style.setProperty("--ul-x", x.toFixed(1) + "px");
      el.inert = ad >= 0.5;
    });
    var k = Math.min(N - 1, Math.max(0, Math.round(idx)));
    if (k !== act) {
      act = k;
      var e = S[k],
        kd = kind(e),
        st = state(e);
      body.dataset.ulState = st;
      body.dataset.ulKind = kd;
      if (crown) {
        if (kd === "screen") crown.setAttribute("data-notch", "");
        else crown.removeAttribute("data-notch");
      }
      var ex = e.dataset.exhibit;
      if (stage && ex)
        [].forEach.call(stage.querySelectorAll(".ul-exhibit"), function (s) {
          s.classList.toggle("on", s.dataset.exhibit === ex);
        });
      var own = e.hasAttribute("data-title"),
        title = own ? e.getAttribute("data-title") : "";
      links.forEach(function (l) {
        var on = l._i === k;
        if (on) {
          l.setAttribute("aria-current", "true");
          if (!own) title = l.textContent.toLowerCase();
        } else l.removeAttribute("aria-current");
      });
      setT("[data-ul-title]", title);
      setT("[data-ul-label]", modes[st] || st);
      [].forEach.call(
        document.querySelectorAll("[data-ul-title]"),
        function (n) {
          if (n.parentElement) n.parentElement.hidden = !title;
        },
      );
      if (first) first = false;
      else peek();
    }
    if (hud)
      hud.textContent =
        body.dataset.ulKind +
        " / " +
        body.dataset.ulState +
        "\nopen " +
        root.style.getPropertyValue("--ul-open") +
        "  lit " +
        root.style.getPropertyValue("--ul-lit") +
        "\nscreen " +
        root.style.getPropertyValue("--ul-screen") +
        "  p " +
        root.style.getPropertyValue("--ul-p");
  }
  /* TAIL: after the last scene, scrolling is plain document scrolling. The endcap card rises under
     the last scene, which moves up with it. No fades and no scene transitions in this stretch. */
  var endcap = document.querySelector(".ul-endcap"),
    tLen = 0,
    tKey = "";
  function measureTail() {
    tKey = innerWidth + "x" + innerHeight;
    tLen = endcap
      ? endcap.offsetHeight + (parseFloat(getComputedStyle(endcap).bottom) || 0)
      : 0;
    root.style.setProperty("--ul-tail-len", tLen + "px");
  }
  function tail() {
    if (!endcap) return;
    if (tKey !== innerWidth + "x" + innerHeight) measureTail();
    var t = Math.max(0, Math.min(tLen, scrollY - span * innerHeight * step));
    root.style.setProperty("--ul-tail", t.toFixed(1));
    var seen = t > 0;
    if (endcap._seen !== seen && !alt) {
      endcap._seen = seen;
      endcap.inert = !seen;
    }
  }
  if (endcap && document.fonts)
    document.fonts.ready.then(function () {
      tKey = "";
      req();
    });
  function upd() {
    tick = 0;
    var s = scrollY / (innerHeight * step),
      v = virt(s),
      p = span > 0 ? cl(s / span) : 0;
    render(v, p);
    reveal(s, v);
    tail();
    if (body.hasAttribute("data-nav-open") && Math.abs(scrollY - navY) > 16)
      body.removeAttribute("data-nav-open");
    if (th)
      th.style.transform =
        "translate" +
        (ax ? "X" : "Y") +
        "(" +
        (p * (railH - thH)).toFixed(1) +
        "px)";
  }
  function req() {
    if (!tick) {
      tick = 1;
      requestAnimationFrame(upd);
    }
  }

  /* a gentle settle: only after scrolling has been idle, and only when close to a scene */
  function settle() {
    if (
      Date.now() - lastIn < 320 ||
      dragging ||
      matchMedia("(prefers-reduced-motion:reduce)").matches
    )
      return;
    if (Date.now() < progUntil) return;
    var v = virt(scrollY / (innerHeight * step)),
      k = Math.round(v),
      d = Math.abs(v - k);
    /* inside a hold v is constant, so nothing snaps; between scenes it settles to the nearer edge */
    if (scrollY <= span * innerHeight * step + 2 && d > 0.03 && d < 0.22)
      scrollTo({
        top: (v > k ? C[k] + H[k] : C[k]) * innerHeight * step,
        behavior: "smooth",
      });
  }
  ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"].forEach(
    function (t) {
      addEventListener(
        t,
        function () {
          lastIn = Date.now();
        },
        { passive: true },
      );
    },
  );
  addEventListener(
    "scroll",
    function () {
      req();
      clearTimeout(settleT);
      settleT = setTimeout(settle, 360);
    },
    { passive: true },
  );
  addEventListener("resize", function () {
    size();
    nmw();
    req();
  });

  /* dive and surface: sideways scroll enters the next screen scene, and leaves one */
  var dx = 0,
    dxT = 0;
  function dive(dir) {
    if (!N) return;
    var c = cur();
    if (dir > 0) {
      for (var i = c + 1; i < N; i++)
        if (kind(S[i]) === "screen") {
          go(i);
          return;
        }
    } else if (kind(S[c]) === "screen") go(Math.max(0, c - 1));
  }
  addEventListener(
    "wheel",
    function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.5) return;
      if (e.target.closest && e.target.closest("[data-ul-capture], .ul-alt, .ul-menu, .ul-crownbox")) return;
      dx += e.deltaX;
      clearTimeout(dxT);
      dxT = setTimeout(function () {
        dx = 0;
      }, 180);
      if (dx > 140) {
        dx = 0;
        dive(1);
      } else if (dx < -140) {
        dx = 0;
        dive(-1);
      }
    },
    { passive: true },
  );
  addEventListener("keydown", function (e) {
    if (e.key === "Escape") esc();
  });

  function seek(ev) {
    var r = rail.getBoundingClientRect(),
      f = cl(
        ax ? (ev.clientX - r.left) / r.width : (ev.clientY - r.top) / r.height,
      );
    scrollTo({
      top: f * span * innerHeight * step,
      behavior: "instant",
    });
  }
  if (rail) {
    rail.addEventListener("pointerdown", function (ev) {
      dragging = true;
      rail.setPointerCapture(ev.pointerId);
      seek(ev);
      rail.onpointermove = seek;
    });
    function drop() {
      rail.onpointermove = null;
      dragging = false;
    }
    rail.addEventListener("pointerup", drop);
    rail.addEventListener("pointercancel", drop);
  }

  /* the crown opens when the pointer comes near the space it would take */
  addEventListener(
    "pointermove",
    function (e) {
      if (!crown || e.pointerType === "touch") return;
      var lim = crown.classList.contains("near") ? 104 : 78;
      crown.classList.toggle(
        "near",
        e.clientY < lim && e.clientX > 52 && e.clientX < innerWidth - 18,
      );
    },
    { passive: true },
  );
  document.addEventListener("mouseleave", function () {
    if (crown) crown.classList.remove("near");
  });
  /* touch: drag right to draw the nav in (or surface from a screen), drag left to put it away (or dive) */
  var tx = 0,
    ty = 0,
    tm = false;
  addEventListener(
    "touchstart",
    function (e) {
      var t = e.touches[0];
      tx = t.clientX;
      ty = t.clientY;
      tm = false;
    },
    { passive: true },
  );
  addEventListener(
    "touchmove",
    function (e) {
      if (tm) return;
      var t = e.touches[0],
        dx = t.clientX - tx,
        dy = t.clientY - ty;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        tm = true;
        if (dx > 0) {
          if (kind(S[cur()]) === "screen") dive(-1);
          else {
            body.setAttribute("data-nav-open", "");
            navY = scrollY;
          }
        } else if (body.hasAttribute("data-nav-open"))
          body.removeAttribute("data-nav-open");
        else dive(1);
      }
    },
    { passive: true },
  );
  /* the current duet's name, wherever a page wants to show it */
  function duet() {
    [].forEach.call(document.querySelectorAll("[data-ul-duet]"), function (n) {
      n.textContent = root.dataset.duet || "paragon";
    });
  }
  new MutationObserver(duet).observe(root, {
    attributes: true,
    attributeFilter: ["data-duet"],
  });
  duet();

  /* ================= PAGES =================
     A page is a .ul-page group of scenes (a route: #/name). Sections are the scenes inside the current page.
     The crown name block shows the product on the home page and the page name elsewhere. */
  var pages = [].slice.call(document.querySelectorAll(".ul-page")),
    pageName = "",
    swapT = 0,
    reduceM = matchMedia("(prefers-reduced-motion: reduce)");
  function homePage() {
    return (
      pages.filter(function (p) {
        return p.hasAttribute("data-home");
      })[0] || pages[0]
    );
  }
  function pageFromHash() {
    var m = /^#\/([\w-]*)/.exec(location.hash),
      name = m ? m[1] : "";
    return (
      pages.filter(function (p) {
        return p.dataset.page === name;
      })[0] || homePage()
    );
  }
  function showPage(name, opts) {
    if (!pages.length) return;
    opts = opts || {};
    var next =
      pages.filter(function (p) {
        return p.dataset.page === name;
      })[0] || homePage();
    closeBox();
    if (next.dataset.page === pageName && !opts.force) {
      go(0);
      return;
    }
    function swap() {
      pages.forEach(function (p) {
        p.hidden = p !== next;
      });
      pageName = next.dataset.page;
      root.setAttribute("data-ul-page", pageName);
      build();
      var home = next === homePage(),
        prod = (crown && crown.dataset.product) || "";
      [].forEach.call(document.querySelectorAll("[data-ul-name]"), function (n) {
        n.textContent = home ? prod || next.dataset.title : next.dataset.title;
      });
      document.title =
        (home ? "" : next.dataset.title + " — ") + (prod || document.title);
      scrollTo({ top: 0, left: 0, behavior: "instant" });
      nmw();
      size();
      boxBuild();
      upd();
      if (!opts.silent) {
        var h = home ? "#/" : "#/" + pageName;
        try {
          history.pushState(null, "", h);
        } catch (e) {
          try {
            location.hash = h;
          } catch (e2) {}
        }
      }
      body.classList.remove("ul-swap");
      document.dispatchEvent(
        new CustomEvent("ul:page", {
          detail: { page: pageName, title: next.dataset.title },
        }),
      );
    }
    clearTimeout(swapT);
    if (reduceM.matches || opts.instant) swap();
    else {
      body.classList.add("ul-swap");
      swapT = setTimeout(swap, 200);
    }
  }
  addEventListener("hashchange", function () {
    if (pages.length) showPage(pageFromHash().dataset.page, { silent: true });
  });
  addEventListener("popstate", function () {
    if (pages.length) showPage(pageFromHash().dataset.page, { silent: true });
  });

  /* ================= CROWNBOX =================
     A rectangle the width of the crown, levitating under it, with the content beneath blurred.
     Desktop: opens from the chevron, or when the pointer rests on the expanded crown. Mobile: drag the crown down. */
  var box = document.querySelector(".ul-crownbox"),
    cb = crown && crown.querySelector(".ul-cb"),
    dwellT = 0,
    leaveT = 0,
    boxHideT = 0;
  function boxBuild() {
    if (!box) return;
    var cur = pages.length
      ? pages.filter(function (p) {
          return !p.hidden;
        })[0]
      : null;
    var h = '<div class="ul-cbx-in"><button type="button" class="ul-cbx-x" aria-label="Close">×</button>';
    h += '<nav aria-label="Pages" class="ul-cbx-pages">';
    pages.forEach(function (p) {
      var on = p === cur;
      h +=
        '<a href="#/' +
        (p === homePage() ? "" : p.dataset.page) +
        '" data-page-link="' +
        p.dataset.page +
        '"' +
        (on ? ' aria-current="page"' : "") +
        "><b>" +
        p.dataset.title +
        "</b><span>" +
        (p.dataset.blurb || "") +
        "</span></a>";
    });
    h += "</nav>";
    if (cur) {
      h += '<div class="ul-cbx-secs" aria-label="This page">';
      S.forEach(function (s, i) {
        if (s.dataset.nav) h += '<a href="#' + s.id + '" data-sec="' + i + '">' + s.dataset.nav + "</a>";
      });
      h += "</div>";
    }
    h += "</div>";
    box.innerHTML = h;
  }
  function openBox() {
    if (!box || box._open) return;
    box._open = true;
    clearTimeout(boxHideT);
    box.hidden = false;
    boxBuild();
    void box.offsetWidth;
    body.setAttribute("data-crownbox", "");
    if (cb) cb.setAttribute("aria-expanded", "true");
    if (crown) crown.classList.add("open");
  }
  function closeBox() {
    if (!box || !box._open) return;
    box._open = false;
    body.removeAttribute("data-crownbox");
    if (cb) cb.setAttribute("aria-expanded", "false");
    boxHideT = setTimeout(
      function () {
        if (!box._open) box.hidden = true;
      },
      reduceM.matches ? 0 : 240,
    );
    if (crown && !crown.matches(":hover")) crown.classList.remove("open");
  }
  if (box) {
    box.addEventListener("click", function (e) {
      var a = e.target.closest("a"),
        x = e.target.closest(".ul-cbx-x");
      if (x) return closeBox();
      if (!a) return;
      e.preventDefault();
      if (a.dataset.pageLink) showPage(a.dataset.pageLink);
      else if (a.dataset.sec != null) {
        closeBox();
        go(Number(a.dataset.sec));
      }
    });
    box.addEventListener("pointerenter", function () {
      clearTimeout(leaveT);
    });
    box.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      leaveT = setTimeout(closeBox, 450);
    });
    if (cb)
      cb.addEventListener("click", function (e) {
        e.stopPropagation();
        box._open ? closeBox() : openBox();
      });
    if (crown) {
      crown.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        clearTimeout(leaveT);
        clearTimeout(dwellT);
        dwellT = setTimeout(openBox, 650);
      });
      crown.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "touch") return;
        clearTimeout(dwellT);
        if (box._open) leaveT = setTimeout(closeBox, 450);
      });
      /* touch: drag the crown down to open; drag up on the box to close */
      var ty = null;
      crown.addEventListener(
        "touchstart",
        function (e) {
          ty = e.touches[0].clientY;
        },
        { passive: true },
      );
      crown.addEventListener(
        "touchmove",
        function (e) {
          if (ty != null && e.touches[0].clientY - ty > 36) {
            ty = null;
            openBox();
          }
        },
        { passive: true },
      );
      box.addEventListener(
        "touchstart",
        function (e) {
          ty = e.touches[0].clientY;
        },
        { passive: true },
      );
      box.addEventListener(
        "touchmove",
        function (e) {
          if (ty != null && ty - e.touches[0].clientY > 48) {
            ty = null;
            closeBox();
          }
        },
        { passive: true },
      );
    }
    document.addEventListener("pointerdown", function (e) {
      if (box._open && !box.contains(e.target) && !(crown && crown.contains(e.target)))
        closeBox();
    });
  }

  /* ================= MENU, COPY =================
     Pages and exhibits supply the items through the ul:menu event or Underlight.menu(items, x, y). */
  var menuEl = null,
    toastT = 0;
  function closeMenu() {
    if (menuEl) {
      menuEl.remove();
      menuEl = null;
    }
  }
  function openMenu(items, x, y) {
    closeMenu();
    if (!items || !items.length) return;
    var m = document.createElement("div");
    m.className = "ul-menu";
    m.setAttribute("role", "menu");
    items.forEach(function (it) {
      if (it.sep) return m.appendChild(document.createElement("hr"));
      if (it.heading) {
        var h = document.createElement("p");
        h.textContent = it.heading;
        return m.appendChild(h);
      }
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "menuitem");
      b.textContent = it.label;
      if (it.hint) {
        var sp = document.createElement("span");
        sp.textContent = it.hint;
        b.appendChild(sp);
      }
      if (it.checked) b.setAttribute("aria-checked", "true");
      if (it.disabled) b.disabled = true;
      b.addEventListener("click", function () {
        closeMenu();
        if (it.action) it.action();
      });
      m.appendChild(b);
    });
    document.body.appendChild(m);
    menuEl = m;
    var r = m.getBoundingClientRect();
    m.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + "px";
    m.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + "px";
    var bs = [].slice.call(m.querySelectorAll("button:not(:disabled)"));
    if (bs[0]) bs[0].focus({ preventScroll: true });
    m.addEventListener("keydown", function (e) {
      var i = bs.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        bs[(i + 1) % bs.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        bs[(i - 1 + bs.length) % bs.length].focus();
      } else if (e.key === "Tab") closeMenu();
    });
  }
  document.addEventListener(
    "pointerdown",
    function (e) {
      if (menuEl && !menuEl.contains(e.target)) closeMenu();
    },
    true,
  );
  addEventListener("scroll", closeMenu, { passive: true });
  function toast(msg) {
    var t = document.querySelector(".ul-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "ul-toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.setAttribute("data-on", "");
    clearTimeout(toastT);
    toastT = setTimeout(function () {
      t.removeAttribute("data-on");
    }, 1800);
  }
  /* copy text; downloads are blocked in some hosts, so a copy with a visible fallback is the export path */
  function copyText(text, label) {
    function done() {
      toast((label || "Copied") + (label ? " copied" : ""));
    }
    function fallback() {
      var d = document.createElement("div");
      d.className = "ul-copy";
      d.innerHTML =
        '<div role="dialog" aria-label="' + (label || "Copy") + '"><p>' + (label || "Copy") +
        '</p><textarea readonly></textarea><button type="button">Close</button></div>';
      var ta = d.querySelector("textarea");
      ta.value = text;
      d.querySelector("button").addEventListener("click", function () {
        d.remove();
      });
      document.body.appendChild(d);
      ta.focus();
      ta.select();
    }
    try {
      navigator.clipboard.writeText(text).then(done, fallback);
    } catch (e) {
      fallback();
    }
  }

  /* ================= EXHIBITS: clickable, with a context menu ================= */
  var pressT = 0;
  function exhibitOf(t) {
    var ex = t.closest && t.closest(".ul-exhibit.on");
    return ex && t !== ex ? ex : null;
  }
  function activate(ex) {
    var ev = new CustomEvent("ul:exhibit", {
      detail: { id: ex.dataset.exhibit, el: ex },
      cancelable: true,
    });
    if (document.dispatchEvent(ev) && ex.dataset.opens) openAlt(ex.dataset.opens, ex);
  }
  function showMenuFor(ex, x, y) {
    var items = [],
      ev = new CustomEvent("ul:menu", {
        detail: { id: ex.dataset.exhibit, el: ex, items: items },
      });
    document.dispatchEvent(ev);
    if (ex.dataset.opens)
      items.unshift(
        { label: "Open", hint: "Enter", action: function () { activate(ex); } },
        { sep: true },
      );
    openMenu(items, x, y);
  }
  if (stage) {
    stage.addEventListener("click", function (e) {
      var ex = exhibitOf(e.target);
      if (ex && !stage._moved) activate(ex);
    });
    stage.addEventListener("keydown", function (e) {
      var ex = e.target.classList && e.target.classList.contains("ul-exhibit") ? e.target : null;
      if (ex && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        activate(ex);
      }
    });
    stage.addEventListener("contextmenu", function (e) {
      var ex = exhibitOf(e.target);
      if (!ex) return;
      e.preventDefault();
      showMenuFor(ex, e.clientX, e.clientY);
    });
    /* touch has no right click: a long press opens the same menu */
    stage.addEventListener(
      "pointerdown",
      function (e) {
        if (e.pointerType !== "touch") return;
        var ex = exhibitOf(e.target);
        if (!ex) return;
        clearTimeout(pressT);
        pressT = setTimeout(function () {
          stage._moved = true;
          showMenuFor(ex, e.clientX, e.clientY);
        }, 520);
      },
      { passive: true },
    );
    ["pointerup", "pointercancel", "pointermove"].forEach(function (t) {
      stage.addEventListener(
        t,
        function (e) {
          if (t !== "pointermove" || e.pointerType === "touch") clearTimeout(pressT);
        },
        { passive: true },
      );
    });
  }

  /* ================= ALTERNATE SCREEN =================
     An .ul-alt element is a full-screen field an exhibit opens into: the stage card expands to the whole screen.
     Esc, the close button, or Back (when the host pushes state) surface it. */
  var alt = null,
    altFrom = null;
  var INERT = ".ul-stage,.ul-scenes,.ul-endcap,.ul-nav,.ul-rail,.ul-crown,.ul-crownbox";
  function openAlt(id, from) {
    var el = document.getElementById(id);
    if (!el || !el.classList.contains("ul-alt") || alt === el) return;
    closeBox();
    closeMenu();
    alt = el;
    altFrom = from || stage;
    el.hidden = false;
    body.setAttribute("data-alt", id);
    root.style.overflow = "hidden";
    [].forEach.call(document.querySelectorAll(INERT), function (n) {
      n.inert = true;
    });
    var r = (altFrom || document.body).getBoundingClientRect();
    if (!reduceM.matches && el.animate)
      el.animate(
        [
          {
            clipPath:
              "inset(" + r.top + "px " + (innerWidth - r.right) + "px " + (innerHeight - r.bottom) + "px " + r.left + "px round 10px)",
          },
          { clipPath: "inset(0px 0px 0px 0px round 0px)" },
        ],
        { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      );
    var f = el.querySelector("[data-alt-close]");
    if (f) f.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent("ul:alt", { detail: { id: id, open: true } }));
  }
  function closeAlt() {
    if (!alt) return;
    var el = alt,
      from = altFrom;
    alt = null;
    body.removeAttribute("data-alt");
    root.style.overflow = "";
    [].forEach.call(document.querySelectorAll(INERT), function (n) {
      n.inert = false;
    });
    var r = (from || document.body).getBoundingClientRect(),
      fin = function () {
        el.hidden = true;
        if (from && from.focus) from.focus({ preventScroll: true });
      };
    if (!reduceM.matches && el.animate)
      el
        .animate(
          [
            { clipPath: "inset(0px 0px 0px 0px round 0px)" },
            {
              clipPath:
                "inset(" + r.top + "px " + (innerWidth - r.right) + "px " + (innerHeight - r.bottom) + "px " + r.left + "px round 10px)",
            },
          ],
          { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
        )
        .addEventListener("finish", fin);
    else fin();
    document.dispatchEvent(new CustomEvent("ul:alt", { detail: { id: el.id, open: false } }));
  }
  [].forEach.call(document.querySelectorAll("[data-alt-close]"), function (b) {
    b.addEventListener("click", closeAlt);
  });

  /* ================= STAGE: movable and resizable (desktop, fine pointer) =================
     Drag the dotted margin to move it; drag the right edge, bottom edge or corner to resize it. It snaps to the
     left and right docks, the scenes column moves to whichever side has the room, and a double click resets it. */
  var SG = { x: 0, y: 0, w: 0, h: 0 },
    sgOn = false,
    MINW = 360,
    MINH = 320,
    TXT = 340;
  function applyStage() {
    root.style.setProperty("--ul-dx", SG.x + "px");
    root.style.setProperty("--ul-dy", SG.y + "px");
    root.style.setProperty("--ul-dw", SG.w + "px");
    root.style.setProperty("--ul-dh", SG.h + "px");
    if (!sgOn) {
      root.style.removeProperty("--ul-slx");
      root.style.removeProperty("--ul-srx");
      return;
    }
    var l = stage.offsetLeft,
      w = stage.offsetWidth,
      vw = innerWidth;
    if (l + w / 2 < vw / 2) {
      root.style.setProperty("--ul-slx", l + w + 0.05 * vw + "px");
      root.style.removeProperty("--ul-srx");
    } else {
      root.style.setProperty("--ul-slx", "104px");
      root.style.setProperty("--ul-srx", vw - l + 0.05 * vw + "px");
    }
  }
  function saveStage() {
    try {
      sessionStorage.setItem("ulStage", JSON.stringify(sgOn ? SG : null));
    } catch (e) {}
  }
  function stageInit() {
    if (!stage || !stage.hasAttribute("data-movable")) return;
    if (matchMedia("(max-width: 760px)").matches || matchMedia("(pointer: coarse)").matches) return;
    try {
      var sv = JSON.parse(sessionStorage.getItem("ulStage"));
      if (sv && typeof sv.x === "number") {
        SG = sv;
        sgOn = true;
      }
    } catch (e) {}
    ["r", "b", "c"].forEach(function (k) {
      var h = document.createElement("i");
      h.className = "ul-rz " + k;
      h.setAttribute("aria-hidden", "true");
      h.dataset.rz = k;
      stage.appendChild(h);
    });
    applyStage();
    var mode = null,
      sx = 0,
      sy = 0,
      o = null,
      b0 = null;
    function clampSG(snap) {
      var vw = innerWidth,
        vh = innerHeight,
        w = b0.w + SG.w,
        h = b0.h + SG.h;
      w = Math.max(MINW, Math.min(vw - 64 - TXT, w));
      h = Math.max(MINH, Math.min(vh - 76, h));
      SG.w = w - b0.w;
      SG.h = h - b0.h;
      var l = Math.max(64, Math.min(vw - w - 24, b0.l + SG.x)),
        t = Math.max(60, Math.min(vh - h - 16, b0.t + SG.y));
      if (snap) {
        if (Math.abs(l - b0.l) < 22) l = b0.l;
        if (Math.abs(l + w - (vw - 24)) < 22) l = vw - 24 - w;
        if (Math.abs(t - b0.t) < 22) t = b0.t;
      }
      SG.x = l - b0.l;
      SG.y = t - b0.t;
    }
    stage.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.pointerType === "touch") return;
      var t = e.target,
        rz = t.dataset && t.dataset.rz,
        ring = t === stage || t.classList.contains("ul-exhibit");
      stage._moved = false;
      if (!rz && !ring) return;
      /* two quick presses on the margin reset the stage (also covers hosts that swallow dblclick) */
      var now = Date.now();
      if (ring && now - (stage._lt || 0) < 350) {
        stage._lt = 0;
        return resetStage();
      }
      stage._lt = ring ? now : 0;
      mode = rz || "move";
      sx = e.clientX;
      sy = e.clientY;
      o = { x: SG.x, y: SG.y, w: SG.w, h: SG.h };
      b0 = {
        l: stage.offsetLeft - SG.x,
        t: stage.offsetTop - SG.y,
        w: stage.offsetWidth - SG.w,
        h: stage.offsetHeight - SG.h,
      };
      stage.setPointerCapture(e.pointerId);
      body.setAttribute("data-stage-drag", mode);
      e.preventDefault();
    });
    stage.addEventListener("pointermove", function (e) {
      if (!mode) return;
      var dx = e.clientX - sx,
        dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) stage._moved = true;
      SG = { x: o.x, y: o.y, w: o.w, h: o.h };
      if (mode === "move") {
        SG.x = o.x + dx;
        SG.y = o.y + dy;
      } else {
        if (mode === "r" || mode === "c") SG.w = o.w + dx;
        if (mode === "b" || mode === "c") SG.h = o.h + dy;
      }
      clampSG(mode === "move");
      sgOn = true;
      applyStage();
    });
    function end() {
      if (!mode) return;
      mode = null;
      body.removeAttribute("data-stage-drag");
      /* keep room for the text: if neither side has it, snap to the nearer dock */
      var l = stage.offsetLeft,
        w = stage.offsetWidth,
        vw = innerWidth;
      if (Math.max(l - 0.05 * vw - 104, vw - (l + w) - 0.11 * vw) < TXT) {
        if (l + w / 2 < vw / 2) SG.x = 76 - (stage.offsetLeft - SG.x);
        else SG.x = vw - 24 - w - (stage.offsetLeft - SG.x);
        applyStage();
      }
      saveStage();
      setTimeout(function () {
        stage._moved = false;
      }, 0);
    }
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    function resetStage() {
      SG = { x: 0, y: 0, w: 0, h: 0 };
      sgOn = false;
      applyStage();
      saveStage();
    }
    stage.addEventListener("dblclick", function (e) {
      if (e.target === stage || e.target.classList.contains("ul-exhibit")) resetStage();
    });
    addEventListener("resize", function () {
      if (!sgOn) return;
      b0 = {
        l: stage.offsetLeft - SG.x,
        t: stage.offsetTop - SG.y,
        w: stage.offsetWidth - SG.w,
        h: stage.offsetHeight - SG.h,
      };
      clampSG(false);
      applyStage();
    });
  }

  function esc() {
    if (menuEl) return closeMenu();
    if (alt) return closeAlt();
    if (box && box._open) return closeBox();
    dive(-1);
  }

  window.Underlight = {
    render: render,
    go: go,
    get scenes() {
      return S;
    },
    get dev() {
      return dev;
    },
    page: showPage,
    menu: openMenu,
    copy: copyText,
    toast: toast,
    open: openAlt,
    close: closeAlt,
  };
  stageInit();
  if (pages.length)
    showPage(pageFromHash().dataset.page, { silent: true, force: true, instant: true });
  else {
    build();
    boxBuild();
  }
  size();
  upd();
  nmw();
  setTimeout(function () {
    peek(2800);
  }, 350);
  if (document.fonts) document.fonts.ready.then(nmw);
})();
