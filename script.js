(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- Code rain background ---------- */
  var canvas = $("code-rain");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var chars = "01{}[]()<>/;=+-*&|$#@!?:~abcdefxyz".split("");
    var fontSize = 16, drops = [], timer = null;

    var resize = function () {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      var cols = Math.ceil(canvas.width / fontSize);
      drops = [];
      for (var i = 0; i < cols; i++) drops.push(Math.random() * -50);
      if (reduceMotion) drawStatic();
    };

    var drawStatic = function () {
      ctx.fillStyle = "#0a0e14";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(0,255,156,0.18)";
      ctx.font = fontSize + "px monospace";
      for (var i = 0; i < drops.length; i++) {
        for (var j = 0; j < 8; j++) {
          ctx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fontSize, Math.random() * canvas.height);
        }
      }
    };

    var draw = function () {
      ctx.fillStyle = "rgba(10,14,20,0.09)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = fontSize + "px monospace";
      for (var i = 0; i < drops.length; i++) {
        var ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.97 ? "#d6fff0" : "rgba(0,255,156,0.55)";
        ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduceMotion) {
      timer = setInterval(draw, 55);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) { clearInterval(timer); timer = null; }
        else if (!timer) { timer = setInterval(draw, 55); }
      });
    }
  }

  /* ---------- Typing effect ---------- */
  var typedEl = $("typed");
  if (typedEl) {
    var words = ["Web Developer", "Front-End Engineer", "UI Enthusiast", "Problem Solver"];
    var w = 0, c = 0, del = false;
    if (reduceMotion) {
      typedEl.textContent = words[0];
    } else {
      (function tick() {
        var word = words[w];
        typedEl.textContent = word.substring(0, c);
        var speed = del ? 45 : 95;
        if (!del && c === word.length) { del = true; speed = 1400; }
        else if (del && c === 0) { del = false; w = (w + 1) % words.length; speed = 350; }
        c += del ? -1 : 1;
        setTimeout(tick, speed);
      })();
    }
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $("menuToggle"), nav = $("nav");
  var closeMenu = function () {
    if (!menuBtn || !nav) return;
    nav.classList.remove("open");
    menuBtn.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  };
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- Projects dropdown ---------- */
  var dd = $("projectsDropdown"), ddBtn = $("dropdownBtn");
  var closeDropdown = function () {
    if (!dd) return;
    dd.classList.remove("open");
    ddBtn.setAttribute("aria-expanded", "false");
  };
  if (dd && ddBtn) {
    ddBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = dd.classList.toggle("open");
      ddBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", function (e) { if (!dd.contains(e.target)) closeDropdown(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeDropdown(); closeLightbox(); } });
    dd.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { closeDropdown(); closeMenu(); });
    });
  }
  document.querySelectorAll(".nav a").forEach(function (a) {
    a.addEventListener("click", closeMenu);
  });

  /* ---------- Navbar shadow, back-to-top, active link ---------- */
  var navbar = $("navbar"), toTop = $("toTop");
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav > ul > li > a[href^="#"]'));
  var sections = links.map(function (l) { return document.querySelector(l.getAttribute("href")); });

  var onScroll = function () {
    var y = window.scrollY || window.pageYOffset;
    if (navbar) navbar.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > 500);
    var current = -1;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i] && sections[i].getBoundingClientRect().top <= 120) current = i;
    }
    links.forEach(function (l, i) { l.classList.toggle("active", i === current); });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal, skill bars & counters ---------- */
  document.querySelectorAll(".section, .card, .cert, .stats li").forEach(function (el) { el.classList.add("reveal"); });

  var animateCount = function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0, n = 0;
    var step = Math.max(1, Math.ceil(target / 40));
    var t = setInterval(function () {
      n = Math.min(target, n + step);
      el.textContent = n;
      if (n >= target) clearInterval(t);
    }, 35);
  };
  var reveal = function (el) {
    el.classList.add("visible");
    el.querySelectorAll(".skill").forEach(function (s) {
      var bar = s.querySelector(".bar i");
      if (bar) bar.style.width = s.getAttribute("data-level") + "%";
    });
    el.querySelectorAll("[data-count]").forEach(animateCount);
    if (el.matches && el.matches("[data-count]")) animateCount(el);
  };

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(reveal);
  }

  /* ---------- Certificate lightbox ---------- */
  var lb = $("lightbox"), lbImg = $("lightboxImg"), lbTitle = $("lightboxTitle");
  function closeLightbox() { if (lb) { lb.hidden = true; lbImg.src = ""; } }
  document.querySelectorAll(".cert-open").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lbImg.src = btn.getAttribute("data-full");
      lbImg.alt = btn.getAttribute("data-title") || "Certificate";
      lbTitle.textContent = btn.getAttribute("data-title") || "";
      lb.hidden = false;
    });
  });
  if (lb) {
    lb.addEventListener("click", function (e) { if (e.target !== lbImg) closeLightbox(); });
  }

  /* ---------- Placeholder project links ---------- */
  document.querySelectorAll("[data-demo]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); });
  });

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = $("contactForm"), note = $("formNote");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("cName").value.trim(), email = $("cEmail").value.trim(), msg = $("cMsg").value.trim();
      var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!name || !okEmail || !msg) {
        note.className = "form-note err";
        note.textContent = "Please fill in all fields with a valid email address.";
        return;
      }
      var subject = encodeURIComponent("Portfolio enquiry from " + name);
      var body = encodeURIComponent(msg + "\n\n— " + name + " (" + email + ")");
      note.className = "form-note ok";
      note.textContent = "Thanks, " + name + "! Opening your email app...";
      window.location.href = "mailto:drushti.mahajan@example.com?subject=" + subject + "&body=" + body;
      form.reset();
    });
  }

  var yr = $("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();
