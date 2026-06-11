/* ============================================================
   TPN | Toekomst Plan Nederland — gedeeld script
   Elke feature is afgeschermd: code draait alleen als de
   bijbehorende elementen op de pagina aanwezig zijn.
   ============================================================ */
(function () {
  "use strict";

  /* {{EMAIL}} — vul hier het contactadres in zodra het beschikbaar is */
  var TPN_EMAIL = "";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: compacter + schaduw bij scrollen ---------- */
  var header = document.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobiel menu ---------- */
  var menuToggle = document.getElementById("menuToggle");
  var mainNav = document.getElementById("mainNav");
  if (menuToggle && mainNav) {
    var setMenu = function (open) {
      menuToggle.setAttribute("aria-expanded", String(open));
      mainNav.classList.toggle("open", open);
    };
    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    mainNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuToggle.focus();
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (revealEls.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("visible"); });
    } else {
      var revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      revealEls.forEach(function (el) { revealIO.observe(el); });
    }
  }

  /* ---------- Jaartal in footer ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".js-year"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- "Deel het plan" (Web Share API + kopieer-fallback) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".js-share"), function (btn) {
    var feedback = document.getElementById(btn.getAttribute("data-feedback") || "");
    var shareData = {
      title: "TPN | Toekomst Plan Nederland",
      text: "Nederland heeft geen behoefte aan meer loze beloftes. Nederland heeft een plan nodig.",
      url: window.location.href
    };
    var showCopied = function () {
      if (!feedback) return;
      feedback.classList.add("show");
      window.setTimeout(function () { feedback.classList.remove("show"); }, 4000);
    };
    var copyFallback = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareData.url).then(showCopied, function () {
          window.prompt("Kopieer deze link:", shareData.url);
        });
      } else {
        window.prompt("Kopieer deze link:", shareData.url);
      }
    };
    btn.addEventListener("click", function () {
      if (navigator.share) {
        navigator.share(shareData).catch(function (err) {
          if (err && err.name !== "AbortError") copyFallback();
        });
      } else {
        copyFallback();
      }
    });
  });

  /* ---------- Accordions (standpunten) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".acc"), function (acc) {
    var btn = acc.querySelector(".acc-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      acc.classList.toggle("open", open);
    });
  });

  /* ---------- Kompas-visual: samenvatting tonen bij hover/focus ---------- */
  var kompasCaption = document.getElementById("kompasCaption");
  if (kompasCaption) {
    var defaultCaption = kompasCaption.innerHTML;
    Array.prototype.forEach.call(document.querySelectorAll(".kompas-point"), function (point) {
      var show = function () {
        var naam = point.textContent.trim();
        var samenvatting = point.getAttribute("data-summary") || "";
        kompasCaption.innerHTML = "";
        var strong = document.createElement("strong");
        strong.textContent = naam + " — ";
        kompasCaption.appendChild(strong);
        kompasCaption.appendChild(document.createTextNode(samenvatting));
      };
      var hide = function () { kompasCaption.innerHTML = defaultCaption; };
      point.addEventListener("mouseenter", show);
      point.addEventListener("focus", show);
      point.addEventListener("mouseleave", hide);
      point.addEventListener("blur", hide);
    });
  }

  /* ---------- Scroll-spy voor de sticky sub-navigatie ---------- */
  var subnavLinks = Array.prototype.slice.call(document.querySelectorAll(".subnav a"));
  var themaSections = Array.prototype.slice.call(document.querySelectorAll(".thema"));
  if (subnavLinks.length && themaSections.length && "IntersectionObserver" in window) {
    var setActive = function (id) {
      subnavLinks.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + id;
        link.classList.toggle("active", active);
        if (active) {
          link.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
        }
      });
    };
    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    themaSections.forEach(function (section) { spyIO.observe(section); });
  }

  /* ---------- Live zoeken in standpunten ---------- */
  var searchInput = document.getElementById("standpuntenZoek");
  if (searchInput) {
    var searchCount = document.getElementById("zoekTeller");
    var searchEmpty = document.getElementById("zoekLeeg");
    var clearBtn = document.getElementById("zoekWissen");
    var voorstellen = Array.prototype.slice.call(document.querySelectorAll(".acc"));
    var totaal = voorstellen.length;

    var applyFilter = function () {
      var q = searchInput.value.trim().toLowerCase();
      var matches = 0;

      voorstellen.forEach(function (acc) {
        var titel = acc.querySelector(".acc-title");
        var toelichting = acc.querySelector(".acc-inner");
        var tekst = ((titel ? titel.textContent : "") + " " + (toelichting ? toelichting.textContent : "")).toLowerCase();
        var match = q === "" || tekst.indexOf(q) !== -1;
        acc.hidden = !match;
        if (match) matches++;
        if (q !== "" && match) {
          var btn = acc.querySelector(".acc-btn");
          if (btn) {
            btn.setAttribute("aria-expanded", "true");
            acc.classList.add("open");
          }
        }
      });

      themaSections.forEach(function (section) {
        var zichtbaar = section.querySelectorAll(".acc:not([hidden])").length > 0;
        section.hidden = q !== "" && !zichtbaar;
      });

      if (searchCount) {
        if (q === "") {
          searchCount.textContent = "";
        } else if (matches === 1) {
          searchCount.textContent = "1 voorstel gevonden";
        } else {
          searchCount.textContent = matches + " voorstellen gevonden";
        }
      }
      if (searchEmpty) {
        searchEmpty.classList.toggle("show", q !== "" && matches === 0);
      }
      return matches;
    };

    searchInput.addEventListener("input", applyFilter);
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        applyFilter();
        searchInput.focus();
      });
    }
  }

  /* ---------- Contact: e-mailadres tonen zodra ingevuld ---------- */
  var emailLine = document.getElementById("contactEmail");
  if (emailLine) {
    if (TPN_EMAIL) {
      var mailLink = document.createElement("a");
      mailLink.href = "mailto:" + TPN_EMAIL;
      mailLink.textContent = TPN_EMAIL;
      emailLine.innerHTML = "";
      emailLine.appendChild(mailLink);
    } else {
      emailLine.textContent = "volgt binnenkort";
    }
  }

  /* ---------- Contactformulier: validatie + mailto ---------- */
  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    var velden = [
      {
        el: document.getElementById("veldNaam"),
        fout: document.getElementById("foutNaam"),
        check: function (v) { return v.trim().length > 0; }
      },
      {
        el: document.getElementById("veldEmail"),
        fout: document.getElementById("foutEmail"),
        check: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
      },
      {
        el: document.getElementById("veldOnderwerp"),
        fout: document.getElementById("foutOnderwerp"),
        check: function (v) { return v !== ""; }
      },
      {
        el: document.getElementById("veldBericht"),
        fout: document.getElementById("foutBericht"),
        check: function (v) { return v.trim().length >= 10; }
      }
    ];

    var toonFout = function (veld, ongeldig) {
      if (!veld.el || !veld.fout) return;
      veld.el.setAttribute("aria-invalid", ongeldig ? "true" : "false");
      veld.fout.classList.toggle("show", ongeldig);
    };

    velden.forEach(function (veld) {
      if (!veld.el) return;
      veld.el.addEventListener("input", function () {
        if (veld.el.getAttribute("aria-invalid") === "true" && veld.check(veld.el.value)) {
          toonFout(veld, false);
        }
      });
    });

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var eersteFout = null;
      velden.forEach(function (veld) {
        if (!veld.el) return;
        var ongeldig = !veld.check(veld.el.value);
        toonFout(veld, ongeldig);
        if (ongeldig && !eersteFout) eersteFout = veld.el;
      });
      if (eersteFout) {
        eersteFout.focus();
        return;
      }

      var naam = document.getElementById("veldNaam").value.trim();
      var email = document.getElementById("veldEmail").value.trim();
      var onderwerp = document.getElementById("veldOnderwerp").value;
      var bericht = document.getElementById("veldBericht").value.trim();

      var subject = encodeURIComponent("[TPN] " + onderwerp + " — " + naam);
      var body = encodeURIComponent(
        bericht + "\n\n---\nNaam: " + naam + "\nE-mail: " + email + "\nOnderwerp: " + onderwerp
      );
      var mailto = "mailto:" + encodeURIComponent(TPN_EMAIL) + "?subject=" + subject + "&body=" + body;

      var status = document.getElementById("formStatus");
      if (status) {
        status.textContent = TPN_EMAIL
          ? "Je e-mailprogramma wordt geopend om het bericht te versturen."
          : "Je e-mailprogramma wordt geopend. Het contactadres van TPN volgt binnenkort — vul het ontvangstadres zelf in.";
      }
      window.location.href = mailto;
    });
  }
})();
