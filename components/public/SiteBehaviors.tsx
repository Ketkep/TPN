"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Ports the DOM behaviours from the original js/main.js (reveal-on-scroll,
// accordions, compass caption, scroll-spy and "deel het plan" share). Each
// feature is guarded by element presence, exactly like the original, so it is
// safe to mount on every public page. Header/menu, the contact form and the
// standpunten search are handled by dedicated React components instead.
export default function SiteBehaviors() {
  const pathname = usePathname();

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];

    // ---------- Reveal on scroll ----------
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (revealEls.length) {
      if (reducedMotion || !("IntersectionObserver" in window)) {
        revealEls.forEach((el) => el.classList.add("visible"));
      } else {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                io.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
        );
        revealEls.forEach((el) => io.observe(el));
        cleanups.push(() => io.disconnect());
      }
    }

    // ---------- "Deel het plan" ----------
    document.querySelectorAll<HTMLElement>(".js-share").forEach((btn) => {
      const feedback = document.getElementById(btn.getAttribute("data-feedback") || "");
      const shareData = {
        title: "TPN | Toekomst Plan Nederland",
        text: "Nederland heeft geen behoefte aan meer loze beloftes. Nederland heeft een plan nodig.",
        url: window.location.href,
      };
      const showCopied = () => {
        if (!feedback) return;
        feedback.classList.add("show");
        window.setTimeout(() => feedback.classList.remove("show"), 4000);
      };
      const copyFallback = () => {
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(shareData.url).then(showCopied, () => {
            window.prompt("Kopieer deze link:", shareData.url);
          });
        } else {
          window.prompt("Kopieer deze link:", shareData.url);
        }
      };
      const handler = () => {
        if (navigator.share) {
          navigator.share(shareData).catch((err: unknown) => {
            if (err && (err as { name?: string }).name !== "AbortError") copyFallback();
          });
        } else {
          copyFallback();
        }
      };
      btn.addEventListener("click", handler);
      cleanups.push(() => btn.removeEventListener("click", handler));
    });

    // ---------- Accordions ----------
    document.querySelectorAll<HTMLElement>(".acc").forEach((acc) => {
      const btn = acc.querySelector<HTMLButtonElement>(".acc-btn");
      if (!btn) return;
      const handler = () => {
        const isOpen = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(isOpen));
        acc.classList.toggle("open", isOpen);
      };
      btn.addEventListener("click", handler);
      cleanups.push(() => btn.removeEventListener("click", handler));
    });

    // ---------- Compass caption (standpunten) ----------
    const kompasCaption = document.getElementById("kompasCaption");
    if (kompasCaption) {
      const defaultCaption = kompasCaption.innerHTML;
      document.querySelectorAll<HTMLElement>(".kompas-point").forEach((point) => {
        const show = () => {
          const naam = point.textContent?.trim() ?? "";
          const samenvatting = point.getAttribute("data-summary") || "";
          kompasCaption.innerHTML = "";
          const strong = document.createElement("strong");
          strong.textContent = naam + " — ";
          kompasCaption.appendChild(strong);
          kompasCaption.appendChild(document.createTextNode(samenvatting));
        };
        const hide = () => {
          kompasCaption.innerHTML = defaultCaption;
        };
        point.addEventListener("mouseenter", show);
        point.addEventListener("focus", show);
        point.addEventListener("mouseleave", hide);
        point.addEventListener("blur", hide);
        cleanups.push(() => {
          point.removeEventListener("mouseenter", show);
          point.removeEventListener("focus", show);
          point.removeEventListener("mouseleave", hide);
          point.removeEventListener("blur", hide);
        });
      });
    }

    // ---------- Live search in standpunten ----------
    const searchInput = document.getElementById("standpuntenZoek") as HTMLInputElement | null;
    if (searchInput) {
      const searchCount = document.getElementById("zoekTeller");
      const searchEmpty = document.getElementById("zoekLeeg");
      const clearBtn = document.getElementById("zoekWissen");
      const voorstellen = Array.from(document.querySelectorAll<HTMLElement>(".acc"));
      const sections = Array.from(document.querySelectorAll<HTMLElement>(".thema"));

      const applyFilter = () => {
        const q = searchInput.value.trim().toLowerCase();
        let matches = 0;
        voorstellen.forEach((acc) => {
          const titel = acc.querySelector(".acc-title");
          const toelichting = acc.querySelector(".acc-inner");
          const tekst = ((titel?.textContent ?? "") + " " + (toelichting?.textContent ?? "")).toLowerCase();
          const match = q === "" || tekst.indexOf(q) !== -1;
          acc.hidden = !match;
          if (match) matches++;
          if (q !== "" && match) {
            const btn = acc.querySelector(".acc-btn");
            if (btn) {
              btn.setAttribute("aria-expanded", "true");
              acc.classList.add("open");
            }
          }
        });
        sections.forEach((section) => {
          const zichtbaar = section.querySelectorAll(".acc:not([hidden])").length > 0;
          section.hidden = q !== "" && !zichtbaar;
        });
        if (searchCount) {
          searchCount.textContent =
            q === "" ? "" : matches === 1 ? "1 voorstel gevonden" : `${matches} voorstellen gevonden`;
        }
        if (searchEmpty) searchEmpty.classList.toggle("show", q !== "" && matches === 0);
      };

      searchInput.addEventListener("input", applyFilter);
      cleanups.push(() => searchInput.removeEventListener("input", applyFilter));
      if (clearBtn) {
        const clear = () => {
          searchInput.value = "";
          applyFilter();
          searchInput.focus();
        };
        clearBtn.addEventListener("click", clear);
        cleanups.push(() => clearBtn.removeEventListener("click", clear));
      }
    }

    // ---------- Scroll-spy for the sticky sub-navigation ----------
    const subnavLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".subnav a"));
    const themaSections = Array.from(document.querySelectorAll<HTMLElement>(".thema"));
    if (subnavLinks.length && themaSections.length && "IntersectionObserver" in window) {
      const setActive = (id: string) => {
        subnavLinks.forEach((link) => {
          const active = link.getAttribute("href") === "#" + id;
          link.classList.toggle("active", active);
          if (active) {
            link.scrollIntoView({
              block: "nearest",
              inline: "nearest",
              behavior: reducedMotion ? "auto" : "smooth",
            });
          }
        });
      };
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActive(entry.target.id);
          });
        },
        { rootMargin: "-35% 0px -60% 0px" },
      );
      themaSections.forEach((section) => spy.observe(section));
      cleanups.push(() => spy.disconnect());
    }

    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);

  return null;
}
