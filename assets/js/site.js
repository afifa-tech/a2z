/* A2Z Cement Products — static site interactions. No backend, no database. */
(function () {
  "use strict";
  var PHONE = "917033322296";
  var EMAIL = "info@a2zcementproducts.com";
  var ROOT = document.body.getAttribute("data-root") || "";
  var KEY = "a2z_quote_v1";

  /* ---------- storage (safe) ---------- */
  var memStore = [];
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
    catch (e) { return memStore; }
  }
  function save(list) {
    memStore = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    updateBadge();
  }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.querySelector("[data-toast-text]").textContent = msg;
    t.classList.remove("hide");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.add("hide"); }, 2600);
  }

  /* ---------- badge ---------- */
  function updateBadge() {
    var n = load().length;
    document.querySelectorAll("[data-quote-count]").forEach(function (el) {
      el.textContent = n;
      el.classList.toggle("hidden", n === 0);
    });
  }

  /* ---------- add to quote ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add-quote]");
    if (!btn) return;
    e.preventDefault();
    var list = load();
    var slug = btn.getAttribute("data-slug");
    var qtyInput = document.getElementById("qty-" + slug);
    var qty = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;
    var found = list.find(function (i) { return i.slug === slug; });
    if (found) { found.qty += qty; }
    else list.push({ slug: slug, name: btn.getAttribute("data-name"), img: btn.getAttribute("data-img"), qty: qty, unit: "pcs" });
    save(list);
    btn.classList.add("scale-95");
    setTimeout(function () { btn.classList.remove("scale-95"); }, 160);
    toast(btn.getAttribute("data-name") + " added to your price list ✓");
  });

  /* ---------- header + mobile menu ---------- */
  var header = document.getElementById("site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var menuBtn = document.getElementById("menu-btn");
  var menu = document.getElementById("mobile-menu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.hasAttribute("hidden");
      if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
      menuBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("overflow-hidden", open);
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) { menu.setAttribute("hidden", ""); document.body.classList.remove("overflow-hidden"); menuBtn.setAttribute("aria-expanded", "false"); } });
  }

  /* ---------- reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal,.pop").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal,.pop").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- tilt cards (pointer devices only) ---------- */
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateY(" + x * 8 + "deg) rotateX(" + -y * 8 + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- hero product rotator ---------- */
  var heroImg = document.getElementById("hero-product");
  var heroName = document.getElementById("hero-product-name");
  if (heroImg && window.A2Z_HERO) {
    var idx = 0;
    setInterval(function () {
      idx = (idx + 1) % window.A2Z_HERO.length;
      var item = window.A2Z_HERO[idx];
      heroImg.classList.add("out");
      setTimeout(function () {
        heroImg.src = ROOT + "assets/img/products/" + item.slug + ".webp";
        heroImg.alt = item.name + " by A2Z Cement Products";
        if (heroName) { heroName.textContent = item.name; var hi = document.getElementById("hero-product-hi"); if (hi) hi.textContent = item.hi || ""; heroName.closest("a").href = ROOT + "product/" + item.slug + "/"; }
        heroImg.classList.remove("out");
      }, 450);
    }, 3200);
  }

  /* ---------- product filter / search ---------- */
  var search = document.getElementById("product-search");
  if (search) {
    var cards = document.querySelectorAll("[data-product-card]");
    var empty = document.getElementById("no-results");
    var chips = document.querySelectorAll("[data-filter]");
    var activeTag = "all";
    function apply() {
      var q = search.value.trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var okQ = !q || c.getAttribute("data-search").indexOf(q) > -1;
        var okT = activeTag === "all" || (c.getAttribute("data-tags") || "").indexOf(activeTag) > -1;
        var ok = okQ && okT; c.classList.toggle("hidden", !ok); if (ok) shown++;
      });
      if (empty) empty.classList.toggle("hidden", shown > 0);
    }
    search.addEventListener("input", apply);
    chips.forEach(function (ch) {
      ch.addEventListener("click", function () {
        activeTag = ch.getAttribute("data-filter");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === ch)); c.classList.toggle("!bg-[#c6f432]", c === ch); c.classList.toggle("!text-[#0c0a10]", c === ch); });
        apply();
      });
    });
    var params = new URLSearchParams(location.search);
    if (params.get("q")) { search.value = params.get("q"); }
    apply();
  }

  /* ---------- qty steppers ---------- */
  document.addEventListener("click", function (e) {
    var s = e.target.closest("[data-step]");
    if (!s) return;
    var input = document.getElementById(s.getAttribute("data-target"));
    if (!input) return;
    input.value = Math.max(1, (parseInt(input.value, 10) || 1) + parseInt(s.getAttribute("data-step"), 10));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });

  /* ---------- quote page ---------- */
  var qWrap = document.getElementById("quote-items");
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function renderQuote() {
    if (!qWrap) return;
    var list = load();
    var emptyBox = document.getElementById("quote-empty");
    var formBox = document.getElementById("quote-form-box");
    emptyBox.classList.toggle("hidden", list.length > 0);
    formBox.classList.toggle("opacity-50", list.length === 0);
    qWrap.innerHTML = list.map(function (it, i) {
      return '<li class="glass rounded-3xl p-4 flex items-center gap-4">' +
        '<img src="' + ROOT + 'assets/img/products/' + esc(it.slug) + '-400.webp" alt="' + esc(it.name) + '" width="80" height="80" class="w-20 h-20 object-contain rounded-2xl bg-white">' +
        '<div class="flex-1 min-w-0"><a href="' + ROOT + 'product/' + esc(it.slug) + '/" class="font-display font-bold text-lg text-[#17131d] hover:text-[#892f67]">' + esc(it.name) + '</a>' +
        '<div class="mt-2 flex flex-wrap items-center gap-2">' +
        '<div class="flex items-center rounded-full border border-black/10 bg-white">' +
        '<button type="button" class="w-9 h-9 grid place-items-center text-lg" data-q-step="-1" data-i="' + i + '" aria-label="Decrease quantity">−</button>' +
        '<input type="number" min="1" inputmode="numeric" value="' + it.qty + '" data-q-qty="' + i + '" class="w-20 bg-transparent text-center font-bold outline-none" aria-label="Quantity for ' + esc(it.name) + '">' +
        '<button type="button" class="w-9 h-9 grid place-items-center text-lg" data-q-step="1" data-i="' + i + '" aria-label="Increase quantity">+</button></div>' +
        '<select data-q-unit="' + i + '" class="field !w-auto !py-2 !rounded-full text-sm" aria-label="Unit">' +
        ["pcs", "sq ft", "sq m", "running ft", "truck load"].map(function (u) { return '<option' + (u === it.unit ? " selected" : "") + ">" + u + "</option>"; }).join("") +
        "</select></div></div>" +
        '<button type="button" data-q-remove="' + i + '" class="w-10 h-10 rounded-full grid place-items-center bg-black/5 hover:bg-[#e0389a] hover:text-white transition" aria-label="Remove ' + esc(it.name) + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button></li>';
    }).join("");
    var cnt = document.getElementById("quote-total");
    if (cnt) cnt.textContent = list.length + (list.length === 1 ? " product" : " products");
  }
  if (qWrap) {
    renderQuote();
    qWrap.addEventListener("click", function (e) {
      var list = load(), b;
      if ((b = e.target.closest("[data-q-remove]"))) { list.splice(+b.getAttribute("data-q-remove"), 1); save(list); renderQuote(); }
      else if ((b = e.target.closest("[data-q-step]"))) { var i = +b.getAttribute("data-i"); list[i].qty = Math.max(1, list[i].qty + +b.getAttribute("data-q-step")); save(list); renderQuote(); }
    });
    qWrap.addEventListener("change", function (e) {
      var list = load(), t = e.target;
      if (t.hasAttribute("data-q-qty")) list[+t.getAttribute("data-q-qty")].qty = Math.max(1, parseInt(t.value, 10) || 1);
      if (t.hasAttribute("data-q-unit")) list[+t.getAttribute("data-q-unit")].unit = t.value;
      save(list); renderQuote();
    });
    var clear = document.getElementById("quote-clear");
    if (clear) clear.addEventListener("click", function () { save([]); renderQuote(); toast("Price list cleared"); });
  }

  /* ---------- forms → WhatsApp / Email (no server needed) ---------- */
  function collect(form) {
    var d = {}; new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); }); return d;
  }
  function buildMessage(form) {
    var d = collect(form), lines = [];
    var isQuote = form.hasAttribute("data-quote-form");
    lines.push(isQuote ? "Hi A2Z Cement Products, please send me the price for these products." : "Hi A2Z Cement Products, I have a question.");
    lines.push("");
    if (d.name) lines.push("Name: " + d.name);
    if (d.phone) lines.push("Phone: " + d.phone);
    if (d.email) lines.push("Email: " + d.email);
    if (d.location) lines.push("Site location: " + d.location);
    if (d.service) lines.push("Need: " + d.service);
    if (isQuote) {
      var list = load();
      if (list.length) { lines.push(""); lines.push("Products:"); list.forEach(function (it, i) { lines.push((i + 1) + ". " + it.name + " — " + it.qty + " " + it.unit); }); }
    }
    if (d.message) { lines.push(""); lines.push("Note: " + d.message); }
    return { text: lines.join("\n"), data: d, isQuote: isQuote };
  }
  document.querySelectorAll("form[data-wa-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var m = buildMessage(form);
      if (m.isQuote && !load().length) { toast("Add at least one product first"); return; }
      var via = (e.submitter && e.submitter.getAttribute("data-via")) || "wa";
      if (via === "mail") {
        location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent((m.isQuote ? "Quote request" : "Website enquiry") + (m.data.name ? " — " + m.data.name : "")) + "&body=" + encodeURIComponent(m.text);
      } else {
        window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(m.text), "_blank", "noopener");
      }
      toast("Opening " + (via === "mail" ? "your email app" : "WhatsApp") + "…");
    });
  });

  /* ---------- product stage: switch view, 3D tilt, scroll spin ---------- */
  var stage = document.getElementById("stage"), stageImg = document.getElementById("stage-img"), stageTilt = document.getElementById("stage-tilt");
  if (stage && stageImg) {
    document.querySelectorAll("[data-stage-src]").forEach(function (t) {
      t.addEventListener("click", function () {
        document.querySelectorAll("[data-stage-src]").forEach(function (o) { o.setAttribute("aria-pressed", String(o === t)); });
        stageImg.classList.add("out");
        setTimeout(function () {
          var cover = t.getAttribute("data-stage-fit") === "cover";
          stageImg.src = t.getAttribute("data-stage-src");
          stageImg.classList.toggle("rock", !cover);
          stageImg.style.objectFit = cover ? "cover" : "contain";
          stageImg.style.width = cover ? "100%" : ""; stageImg.style.height = cover ? "100%" : "";
          stageImg.style.borderRadius = cover ? "2.5rem" : "";
          stageImg.classList.remove("out");
        }, 380);
      });
    });
    var reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (!reduce && stageTilt) {
      stage.addEventListener("mousemove", function (e) {
        var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        stageTilt.style.transform = "perspective(800px) rotateY(" + x * 22 + "deg) rotateX(" + -y * 22 + "deg) scale(1.04)";
      });
      stage.addEventListener("mouseleave", function () { stageTilt.style.transform = ""; });
      stageTilt.style.transition = "transform .25s ease-out";
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () { stage.style.setProperty("--spin", (window.scrollY * 0.08) + "deg"); stageTilt.style.rotate = (window.scrollY * 0.04) + "deg"; ticking = false; });
      }, { passive: true });
    }
  }

  /* ---------- year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  updateBadge();
})();
