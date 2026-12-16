document.addEventListener("DOMContentLoaded", () => {
  /* ==========================================================================
     0. Register GSAP Plugins & Defaults
     ========================================================================== */
  if (typeof gsap === "undefined") return;

  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }
  if (typeof CustomEase !== "undefined") {
    gsap.registerPlugin(CustomEase);
    CustomEase.create("main", "0.65, 0.01, 0.05, 0.99");
    gsap.defaults({
      ease: "main",
      duration: 0.9
    });
  }

  /* ==========================================================================
     1. Lenis Smooth Inertial Scrolling
     ========================================================================== */
  let lenis = null;
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 0.7,
      gestureOrientation: "vertical",
      normalizeWheel: false,
      smoothTouch: false
    });

    if (typeof ScrollTrigger !== "undefined") {
      lenis.on("scroll", ScrollTrigger.update);
    }

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  /* ==========================================================================
     2. Page Intro Curtain & Hero Knockout Reveal
     ========================================================================== */
  const introTl = gsap.timeline({
    onComplete: () => {
      document.dispatchEvent(new CustomEvent("pageIntroFinished"));
    }
  });

  introTl.to(".transition_column", {
    yPercent: -100,
    stagger: 0.06,
    duration: 0.85,
    delay: 0.35
  });
  introTl.set(".transition_wrap", { display: "none" });

  // Hero Clip-Path & Stencil SVG Reveal
  const heroTop = document.querySelector(".home-hero_top");
  const heroSvg = document.querySelector(".hero-svg");
  const heroTextWrap = document.querySelector(".home-hero_text-wrap");

  if (heroTop && heroSvg && heroTextWrap) {
    heroTop.classList.remove("hidden");
    heroSvg.classList.remove("hidden");
    heroTextWrap.classList.remove("hidden");

    const heroTl = gsap.timeline({ defaults: { ease: "power2.out" } }).delay(0.55);

    heroTl.from(heroTop, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 1.05,
      clearProps: "clipPath"
    });

    heroTl.from(
      heroSvg,
      {
        opacity: 0,
        duration: 1.0
      },
      "-=0.2"
    );

    heroTl.from(
      ".home-hero_text-wrap > *:not([data-rb-blur]):not([data-rb-split])",
      {
        opacity: 0,
        y: 24,
        duration: 0.75,
        stagger: 0.12
      },
      "-=0.5"
    );
  }

  /* ==========================================================================
     3. Full-Screen Staggered GSAP Menu
     ========================================================================== */
  function initMenu() {
    const navWrap = document.querySelector(".nav");
    if (!navWrap) return;

    const menu = navWrap.querySelector(".menu");
    const bgPanels = navWrap.querySelectorAll(".bg-panel");
    const menuToggles = document.querySelectorAll("[data-menu-toggle]");
    const menuLinks = navWrap.querySelectorAll(".menu-link");
    const fadeTargets = navWrap.querySelectorAll("[data-menu-fade]");
    const menuButton = document.querySelector(".menu-button");
    const menuButtonTexts = menuButton ? menuButton.querySelectorAll("p") : [];

    const tl = gsap.timeline();

    const openNav = () => {
      navWrap.setAttribute("data-nav", "open");
      if (lenis) lenis.stop();

      tl.clear()
        .set(navWrap, { display: "block" })
        .set(menu, { yPercent: 0 }, "<")
        .fromTo(menuButtonTexts, { yPercent: 0 }, { yPercent: -100, stagger: 0.15, duration: 0.55 })
        .fromTo(bgPanels, { yPercent: -101 }, { yPercent: 0, stagger: 0.12, duration: 0.7 }, "<")
        .fromTo(menu, { yPercent: -100 }, { yPercent: 0, duration: 0.8 }, "<+=0.15")
        .fromTo(menuLinks, { yPercent: 140 }, { yPercent: 0, rotate: 0, stagger: 0.05, duration: 0.75 }, "<+=0.45")
        .fromTo(fadeTargets, { autoAlpha: 0 }, { autoAlpha: 1, yPercent: 0, stagger: 0.05, duration: 0.6 }, "<+=0.2");
    };

    const closeNav = () => {
      navWrap.setAttribute("data-nav", "closed");
      if (lenis) lenis.start();

      tl.clear()
        .to(menu, { yPercent: -120, duration: 0.65 })
        .to(bgPanels, { yPercent: -101, stagger: 0.06, duration: 0.55 }, "<")
        .to(menuButtonTexts, { yPercent: 0, duration: 0.5 }, "<")
        .set(navWrap, { display: "none" });
    };

    menuToggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const state = navWrap.getAttribute("data-nav");
        if (state === "open") {
          closeNav();
        } else {
          openNav();
        }
      });
    });

    // Close menu when clicking navigation links
    menuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (navWrap.getAttribute("data-nav") === "open") {
          closeNav();
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navWrap.getAttribute("data-nav") === "open") {
        closeNav();
      }
    });
  }
  initMenu();

  /* ==========================================================================
     4. Header Logo Eyebrow SplitType Scroll Fade
     ========================================================================== */
  if (typeof SplitType !== "undefined" && document.querySelector(".logo-text")) {
    const splitLogo = new SplitType(".logo-text", { types: "words, chars" });
    const chars = splitLogo.chars;

    chars.forEach((char) => {
      const wrapper = document.createElement("div");
      wrapper.classList.add("char-wrapper");
      char.parentNode.insertBefore(wrapper, char);
      wrapper.appendChild(char);
    });

    gsap.set(chars, { opacity: 1, x: 0 });
    let isFadedOut = false;

    window.addEventListener(
      "scroll",
      () => {
        const scrollPosition = window.scrollY;
        if (scrollPosition >= 64 && !isFadedOut) {
          isFadedOut = true;
          gsap.killTweensOf(chars);
          gsap.to(chars, {
            opacity: 0,
            x: -20,
            duration: 0.9,
            ease: "power4.out"
          });
        } else if (scrollPosition < 64 && isFadedOut) {
          isFadedOut = false;
          gsap.killTweensOf(chars);
          gsap.to(chars, {
            opacity: 1,
            x: 0,
            duration: 0.9,
            ease: "power4.out"
          });
        }
      },
      { passive: true }
    );
  }

  /* ==========================================================================
     5. Custom Cursor Dot & Context Pill Cursor
     ========================================================================== */
  const cursorDot = document.querySelector(".cursor-dot");
  if (cursorDot) {
    gsap.set(cursorDot, { xPercent: -50, yPercent: -50 });
    const dotXTo = gsap.quickTo(cursorDot, "x", { duration: 0.02, ease: "power3" });
    const dotYTo = gsap.quickTo(cursorDot, "y", { duration: 0.02, ease: "power3" });

    window.addEventListener(
      "mousemove",
      (e) => {
        dotXTo(e.clientX);
        dotYTo(e.clientY);
      },
      { passive: true }
    );
  }

  const mmCursor = gsap.matchMedia();
  mmCursor.add("(min-width: 991px)", () => {
    const cursorItem = document.querySelector(".cursor");
    if (!cursorItem) return;
    const cursorParagraph = cursorItem.querySelector("p");
    const targets = document.querySelectorAll("[data-cursor]");
    const xOffset = 6;
    const yOffset = 140;
    let currentTarget = null;
    let lastText = "";
    let lastXPercent = xOffset;
    let lastYPercent = yOffset;
    let cursorEdgeThreshold = cursorItem.offsetWidth + 16;

    const updateCursorThreshold = () => {
      cursorEdgeThreshold = cursorItem.offsetWidth + 16;
    };

    gsap.set(cursorItem, { xPercent: xOffset, yPercent: yOffset });
    const xTo = gsap.quickTo(cursorItem, "x", { ease: "power3" });
    const yTo = gsap.quickTo(cursorItem, "y", { ease: "power3" });

    const handleMouseMove = (e) => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const scrollY = window.scrollY;
      const cursorX = e.clientX;
      const cursorY = e.clientY + scrollY;

      let xPercent = xOffset;
      let yPercent = yOffset;

      if (cursorX > windowWidth - cursorEdgeThreshold) {
        xPercent = -100;
      }
      if (cursorY > scrollY + windowHeight * 0.9) {
        yPercent = -120;
      }

      if (currentTarget) {
        const newText = currentTarget.getAttribute("data-cursor");
        if (newText !== lastText) {
          cursorParagraph.innerHTML = newText;
          lastText = newText;
          updateCursorThreshold();
        }
      }

      if (xPercent !== lastXPercent || yPercent !== lastYPercent) {
        lastXPercent = xPercent;
        lastYPercent = yPercent;
        gsap.to(cursorItem, { xPercent, yPercent, duration: 0.45, ease: "power3", overwrite: "auto" });
      }
      xTo(cursorX);
      yTo(cursorY - scrollY);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("resize", updateCursorThreshold, { passive: true });

    targets.forEach((target) => {
      target.addEventListener("mouseenter", () => {
        currentTarget = target;
        const newText = target.getAttribute("data-cursor");
        if (newText !== lastText) {
          cursorParagraph.innerHTML = newText;
          lastText = newText;
          updateCursorThreshold();
        }
      });
      target.addEventListener("mouseleave", () => {
        currentTarget = null;
      });
    });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", updateCursorThreshold);
    };
  });

  /* ==========================================================================
     6. Line-by-Line SplitType Text Animations & Scroll Fade-Ups
     ========================================================================== */
  setTimeout(() => {
    // [js-line-animation]
    if (typeof SplitType !== "undefined") {
      document.querySelectorAll("[js-line-animation]").forEach((textEl) => {
        gsap.set(textEl, { autoAlpha: 1, visibility: "visible" });
        const delayValue = parseFloat(textEl.getAttribute("data-delay")) || 0;

        const splitInstance = new SplitType(textEl, { types: "lines", tagName: "span" });
        if (splitInstance.lines) {
          splitInstance.lines.forEach((line) => {
            const lineContent = line.innerHTML;
            line.innerHTML = `<span class="line-inner" style="display: block;">${lineContent}</span>`;
          });

          const innerLines = textEl.querySelectorAll(".line-inner");
          gsap.fromTo(
            innerLines,
            { yPercent: 100 },
            {
              yPercent: 0,
              duration: 0.65,
              stagger: { amount: 0.4, ease: "power1.out" },
              delay: delayValue,
              scrollTrigger: {
                trigger: textEl,
                start: "top 82%",
                end: "bottom 75%"
              }
            }
          );
        }
      });
    }

    // [data-fade]
    document.querySelectorAll("[data-fade]").forEach((wrap) => {
      const delayValue = parseFloat(wrap.getAttribute("data-delay")) || 0;
      const yStartValue = parseFloat(wrap.getAttribute("data-y")) || 20;
      gsap.set(wrap, { visibility: "visible" });

      gsap.fromTo(
        wrap,
        { opacity: 0, yPercent: yStartValue },
        {
          opacity: 1,
          yPercent: 0,
          duration: 0.8,
          ease: "power2.out",
          delay: delayValue,
          scrollTrigger: {
            trigger: wrap,
            start: "top 85%",
            toggleActions: "play none none none"
          }
        }
      );
    });

    // [data-fade-children]
    document.querySelectorAll("[data-fade-children]").forEach((parent) => {
      const children = Array.from(parent.children);
      const delayValue = parseFloat(parent.getAttribute("data-fade-children")) || 0;
      const yStartValue = parseFloat(parent.getAttribute("data-y")) || 20;
      gsap.set(children, { visibility: "visible" });

      gsap.fromTo(
        children,
        { opacity: 0, yPercent: yStartValue },
        {
          opacity: 1,
          yPercent: 0,
          duration: 0.8,
          ease: "power2.out",
          stagger: 0.14,
          delay: delayValue,
          scrollTrigger: {
            trigger: parent,
            start: "top 85%",
            toggleActions: "play none none none"
          }
        }
      );
    });

    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  }, 450);

  /* ==========================================================================
     7. Pinned Horizontal Scroll Section (Níveis & Benefícios Comerciais)
     ========================================================================== */
  const scrollContainer = document.querySelector(".section_projects-scroll");
  const scrollContent = document.querySelector(".projects-scroll_compnent");
  const progressBar = document.querySelector(".projects-scroll_progress-bar");
  const projectItems = document.querySelectorAll(".projects-scroll_content");
  const numberCount = document.querySelector(".number-count");
  const numberCounter = document.querySelector(".number-counter");

  if (scrollContainer && scrollContent && projectItems.length > 0) {
    if (numberCount) numberCount.textContent = projectItems.length;

    let horizontalTriggers = [];
    const mmHoriz = gsap.matchMedia();

    mmHoriz.add("(min-width: 991px)", () => {
      function setupHorizontalScroll() {
        horizontalTriggers.forEach((t) => t.kill());
        horizontalTriggers = [];

        const scrollWidth = scrollContent.scrollWidth - window.innerWidth;
        if (scrollWidth <= 0) return;

        const horizontalScroll = gsap.to(scrollContent, {
          x: -scrollWidth,
          ease: "none",
          scrollTrigger: {
            trigger: scrollContainer,
            start: "top top",
            end: () => `+=${scrollWidth}`,
            pin: true,
            scrub: 1.2,
            anticipatePin: 1
          }
        });
        horizontalTriggers.push(horizontalScroll.scrollTrigger);

        if (progressBar) {
          const progTween = gsap.to(progressBar, {
            width: "100%",
            ease: "none",
            scrollTrigger: {
              trigger: scrollContainer,
              start: "top top",
              end: () => `+=${scrollWidth}`,
              scrub: 1
            }
          });
          horizontalTriggers.push(progTween.scrollTrigger);
        }

        projectItems.forEach((item, index) => {
          const st = ScrollTrigger.create({
            trigger: item,
            start: "left 55%",
            end: "right 45%",
            horizontal: true,
            containerAnimation: horizontalScroll,
            onEnter: () => {
              if (numberCounter) numberCounter.textContent = `${index + 1}`;
            },
            onEnterBack: () => {
              if (numberCounter) numberCounter.textContent = `${index + 1}`;
            }
          });
          horizontalTriggers.push(st);

          const leftChild = item.querySelector(".projects-scroll_content-left");
          const middleChild = item.querySelector(".projects-scroll_content-middle");
          const rightChild = item.querySelector(".projects-scroll_content-right");

          if (leftChild) {
            const tLeft = gsap.to(leftChild, {
              xPercent: -20,
              ease: "none",
              scrollTrigger: {
                containerAnimation: horizontalScroll,
                trigger: item,
                start: "left right",
                end: "left left",
                scrub: 3
              }
            });
            horizontalTriggers.push(tLeft.scrollTrigger);
          }

          if (middleChild) {
            const tMid = gsap.to(middleChild, {
              xPercent: -50,
              ease: "none",
              scrollTrigger: {
                containerAnimation: horizontalScroll,
                trigger: item,
                start: "left right",
                end: "left left",
                scrub: 3
              }
            });
            horizontalTriggers.push(tMid.scrollTrigger);
          }

          if (rightChild) {
            const tRight = gsap.to(rightChild, {
              xPercent: -80,
              ease: "none",
              scrollTrigger: {
                containerAnimation: horizontalScroll,
                trigger: item,
                start: "left right",
                end: "left left",
                scrub: 3
              }
            });
            horizontalTriggers.push(tRight.scrollTrigger);
          }
        });
      }

      setupHorizontalScroll();

      const onResize = () => {
        setupHorizontalScroll();
      };
      window.addEventListener("resize", onResize);

      return () => {
        window.removeEventListener("resize", onResize);
        horizontalTriggers.forEach((t) => t.kill());
        gsap.set(scrollContent, { x: 0 });
      };
    });
  }

  /* ==========================================================================
     8. 6-Column Multi-Speed Vertical Parallax + Background Scrub (#000 -> #fffef7)
     ========================================================================== */
  const speeds = [10, 7, 12, 5, 9, 6.5];
  const parallaxImages = gsap.utils.toArray(".parallax_image-wrap");

  parallaxImages.forEach((wrap, index) => {
    const speed = speeds[index] || 6;

    gsap.to(wrap, {
      yPercent: speed * -50,
      ease: "none",
      scrollTrigger: {
        trigger: wrap,
        start: "top bottom",
        end: "bottom top",
        scrub: 1.3
      }
    });

    const image = wrap.querySelector(".parallax_image");
    if (image && !image.classList.contains("is-cutout-png")) {
      gsap.fromTo(
        image,
        { yPercent: 0 },
        {
          yPercent: -12,
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.3
          }
        }
      );
    }
  });

  if (document.querySelector(".section_parallax")) {
    gsap.to(".section_parallax", {
      backgroundColor: "#fffef7",
      ease: "none",
      scrollTrigger: {
        trigger: ".section_parallax",
        start: "bottom 150%",
        end: "bottom 100%",
        scrub: true
      }
    });
  }

  /* ==========================================================================
     9. Swiper Carousels (Chromatic Cards & 10 App Modules) + Image Hover Scale
     ========================================================================== */
  if (typeof Swiper !== "undefined") {
    document.querySelectorAll(".slider_wrap").forEach((wrap) => {
      if (wrap.dataset.scriptInitialized) return;
      wrap.dataset.scriptInitialized = "true";

      const cmsWrap = wrap.querySelector(".slider_cms_wrap");
      if (!cmsWrap) return;

      new Swiper(cmsWrap, {
        slidesPerView: "auto",
        followFinger: true,
        freeMode: false,
        slideToClickedSlide: false,
        centeredSlides: false,
        autoHeight: false,
        speed: 600,
        mousewheel: { forceToAxis: true },
        keyboard: { enabled: true, onlyInViewport: true },
        navigation: {
          nextEl: wrap.querySelector(".slider_btn_element.is-next"),
          prevEl: wrap.querySelector(".slider_btn_element.is-prev")
        },
        slideActiveClass: "is-active",
        slideDuplicateActiveClass: "is-active"
      });
    });

    document.querySelectorAll(".slider-blog_wrap").forEach((wrap) => {
      if (wrap.dataset.scriptInitialized) return;
      wrap.dataset.scriptInitialized = "true";

      const cmsWrap = wrap.querySelector(".slider-blog_cms_wrap");
      if (!cmsWrap) return;

      new Swiper(cmsWrap, {
        slidesPerView: "auto",
        followFinger: true,
        freeMode: false,
        slideToClickedSlide: false,
        centeredSlides: false,
        autoHeight: false,
        speed: 600,
        mousewheel: { forceToAxis: true },
        keyboard: { enabled: true, onlyInViewport: true },
        navigation: {
          nextEl: wrap.querySelector(".slider-blog_btn_element.is-next"),
          prevEl: wrap.querySelector(".slider-blog_btn_element.is-prev")
        },
        slideActiveClass: "is-active",
        slideDuplicateActiveClass: "is-active"
      });
    });
  }

  // Hover image zoom on App Modules cards
  document.querySelectorAll(".news-cta_image-wrap").forEach((wrap) => {
    const image = wrap.querySelector(".news-cta_image");
    if (!image) return;
    wrap.addEventListener("mouseenter", () => {
      gsap.to(image, { scale: 1.05, duration: 0.8, ease: "power2.out" });
    });
    wrap.addEventListener("mouseleave", () => {
      gsap.to(image, { scale: 1, duration: 0.8, ease: "power2.out" });
    });
  });

  /* ==========================================================================
     10. Smooth Anchor Links & Pre-Registration Form Handler
     ========================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -20, duration: 1.2 });
        } else {
          targetEl.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });

  const floraclubForm = document.getElementById("floraclub-form");
  const formSuccessBanner = document.getElementById("formSuccessBanner");
  if (floraclubForm) {
    floraclubForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nome = (document.getElementById("First-Name-2") || {}).value || "Profissional";
      const salao = (document.getElementById("Last-Name-2") || {}).value || "seu salão";
      const documento = (document.getElementById("Doc-Number") || {}).value || "";
      const cidade_uf = (document.getElementById("City-State") || {}).value || "";
      const whatsapp = (document.getElementById("Phone-number-2") || {}).value || "";
      const email = (document.getElementById("Email-2") || {}).value || "";
      const instagram = (document.getElementById("Instagram-Handle") || {}).value || "";
      const tempo_atuacao = (document.getElementById("Experience-Time") || {}).value || "";
      const usa_floractive = (document.getElementById("Uses-Floractive") || {}).value || "";
      const compromisso = (document.getElementById("Content-Commitment") || {}).value || "";
      const detalhes = (document.getElementById("Project-Details") || {}).value || "";
      const interesses = Array.from(floraclubForm.querySelectorAll('input[name="interesse"]:checked')).map(
        (el) => el.value
      );
      let protocolo = "FLC-" + Math.floor(100000 + Math.random() * 900000);

      const submitBtn = floraclubForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        const res = await fetch("/api/club/inscricoes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nome,
            salao,
            documento,
            cidade_uf,
            whatsapp,
            email,
            instagram,
            tempo_atuacao,
            usa_floractive,
            compromisso_conteudo: compromisso,
            interesses,
            detalhes,
            protocolo
          })
        });
        const data = await res.json();
        if (res.ok && data.protocolo) {
          protocolo = data.protocolo;
        }
      } catch (_) {}

      try {
        localStorage.setItem("floraclub_cadastro", JSON.stringify({
          nome,
          salao,
          documento,
          cidade_uf,
          whatsapp,
          email,
          instagram,
          protocolo,
          createdAt: new Date().toISOString()
        }));
      } catch (_) {}

      const elegivelConteudo = compromisso.includes("Eventos") || compromisso.includes("Educador");
      const statusNivel = elegivelConteudo
        ? "Pré-qualificado(a) para avaliação de Nível Inicial + Parceria de Conteúdo & Sorteios"
        : "Pré-qualificado(a) para Nível Inicial (Compras Direto da Fábrica até 40% OFF & Plataforma Educacional)";

      if (formSuccessBanner) {
        formSuccessBanner.innerHTML =
          `<strong>Protocolo de Avaliação ${protocolo} — Solicitação Recebida!</strong><br/>` +
          `Olá, <strong>${nome}</strong> (${salao}${instagram ? " • " + instagram : ""}). ` +
          `Seu perfil foi encaminhado para análise conjunta das equipes de <strong>Marketing, Comercial e Técnica da Floractive</strong>.<br/>` +
          `<span style="display:inline-block;margin-top:0.45rem;font-size:0.85rem;"><strong>Status Preliminar:</strong> ${statusNivel}. Retornaremos pelo seu WhatsApp e e-mail cadastrados.</span>` +
          `<div style="margin-top:0.75rem;font-size:0.85rem;color:#4B3122;">Após a pré-aprovação, você receberá acesso à <strong>Plataforma de Pedidos (até 40% OFF)</strong> para realizar sua 1ª compra. Assim que o pagamento for confirmado, a <strong>Floractive Academy</strong> será ativada para você.</div>`;
        formSuccessBanner.classList.add("is-visible");
      }
      floraclubForm.reset();
      if (submitBtn) submitBtn.disabled = false;
    });
  }

  /* ==========================================================================
     11. Native Hero Background Video Autoplay Assurance (./hero-video.mp4)
     ========================================================================== */
  const heroVideo = document.getElementById("floraclub-hero-video");
  const explainerWrap = document.getElementById("floraclub-explainer-wrap");
  const explainerVideo = document.getElementById("floraclub-explainer-video");
  const videoOverlay = document.getElementById("videoOverlay");
  let heroInView = true;
  let explainerPlaying = false;

  const syncHeroPlayback = () => {
    if (!heroVideo || typeof heroVideo.play !== "function") return;
    const html5Playing = Boolean(explainerVideo && !explainerVideo.paused && !explainerVideo.ended);
    if (heroInView && !explainerPlaying && !html5Playing) {
      heroVideo.muted = true;
      heroVideo.play().catch(() => {});
    } else if (!heroVideo.paused) {
      heroVideo.pause();
    }
  };

  if (heroVideo && typeof heroVideo.play === "function") {
    syncHeroPlayback();
    const heroSection = document.querySelector(".section_home-hero");
    if (heroSection && "IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          heroInView = entries.some((entry) => entry.isIntersecting);
          syncHeroPlayback();
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(heroSection);
    }
  }

  /* ==========================================================================
     12. Explainer Video Interaction & Overlay Handling
     ========================================================================== */
  if (explainerWrap && videoOverlay && explainerWrap.dataset.youtubeId) {
    const ytId = explainerWrap.dataset.youtubeId;
    const ytShield = document.getElementById("floraclub-yt-shield");
    const ytControls = document.getElementById("floraclub-yt-controls");
    const playPauseBtn = document.getElementById("ytPlayPauseBtn");
    const seekBar = document.getElementById("ytSeekBar");
    const timeLabel = document.getElementById("ytTimeLabel");
    const muteBtn = document.getElementById("ytMuteBtn");
    const fullscreenBtn = document.getElementById("ytFullscreenBtn");

    let ytPlayer = null;
    let ytInitializing = false;
    let progressTimer = null;
    let isSeeking = false;

    const PLAY_ICON =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"></polygon></svg>';
    const PAUSE_ICON =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
    const SOUND_ON_ICON =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';
    const SOUND_OFF_ICON =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';

    const formatClock = (sec) => {
      const s = Math.max(0, Math.floor(sec || 0));
      const m = Math.floor(s / 60);
      const rem = s % 60;
      return `${m}:${rem < 10 ? "0" : ""}${rem}`;
    };

    const updateProgressUI = () => {
      if (!ytPlayer || typeof ytPlayer.getCurrentTime !== "function" || isSeeking) return;
      const cur = ytPlayer.getCurrentTime() || 0;
      const dur = ytPlayer.getDuration() || 0;
      if (timeLabel) timeLabel.textContent = `${formatClock(cur)} / ${formatClock(dur)}`;
      if (seekBar && dur > 0) {
        seekBar.value = String(Math.round((cur / dur) * 1000));
      }
    };

    const startProgressTimer = () => {
      if (progressTimer) clearInterval(progressTimer);
      progressTimer = setInterval(updateProgressUI, 250);
    };

    const loadYouTubeApi = () =>
      new Promise((resolve) => {
        if (window.YT && window.YT.Player) return resolve(window.YT);
        const prevReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prevReady === "function") prevReady();
          resolve(window.YT);
        };
        if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
          const tag = document.createElement("script");
          tag.src = "https://www.youtube.com/iframe_api";
          tag.async = true;
          document.head.appendChild(tag);
        }
      });

    const togglePlayPause = () => {
      if (!ytPlayer || typeof ytPlayer.getPlayerState !== "function") return;
      const st = ytPlayer.getPlayerState();
      if (st === window.YT.PlayerState.PLAYING) {
        ytPlayer.pauseVideo();
      } else {
        ytPlayer.playVideo();
      }
    };

    const toggleFullscreen = () => {
      if (!document.fullscreenElement) {
        if (explainerWrap.requestFullscreen) explainerWrap.requestFullscreen().catch(() => {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };

    explainerWrap.addEventListener("contextmenu", (e) => e.preventDefault());

    if (ytShield) {
      ytShield.addEventListener("click", togglePlayPause);
      ytShield.addEventListener("dblclick", toggleFullscreen);
    }
    if (playPauseBtn) playPauseBtn.addEventListener("click", togglePlayPause);
    if (fullscreenBtn) fullscreenBtn.addEventListener("click", toggleFullscreen);

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        if (!ytPlayer || typeof ytPlayer.isMuted !== "function") return;
        if (ytPlayer.isMuted()) {
          ytPlayer.unMute();
          muteBtn.innerHTML = SOUND_ON_ICON;
          muteBtn.setAttribute("aria-label", "Silenciar");
        } else {
          ytPlayer.mute();
          muteBtn.innerHTML = SOUND_OFF_ICON;
          muteBtn.setAttribute("aria-label", "Ativar som");
        }
      });
    }

    if (seekBar) {
      seekBar.addEventListener("input", () => {
        isSeeking = true;
      });
      seekBar.addEventListener("change", () => {
        isSeeking = false;
        if (!ytPlayer || typeof ytPlayer.getDuration !== "function") return;
        const dur = ytPlayer.getDuration() || 0;
        if (dur > 0) {
          ytPlayer.seekTo((Number(seekBar.value) / 1000) * dur, true);
        }
      });
    }

    videoOverlay.addEventListener("click", async () => {
      if (ytPlayer && typeof ytPlayer.playVideo === "function") {
        videoOverlay.classList.add("is-playing");
        if (ytPlayer.getPlayerState() === window.YT.PlayerState.ENDED) {
          ytPlayer.seekTo(0, true);
        }
        ytPlayer.playVideo();
        return;
      }
      if (ytInitializing) return;
      ytInitializing = true;

      const YT = await loadYouTubeApi();
      ytPlayer = new YT.Player("floraclub-yt-mount", {
        videoId: ytId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin
        },
        events: {
          onReady: (event) => {
            const poster = document.getElementById("floraclub-explainer-poster");
            if (poster) poster.remove();
            videoOverlay.classList.add("is-playing");
            if (ytShield) ytShield.hidden = false;
            if (ytControls) ytControls.hidden = false;
            event.target.playVideo();
            explainerPlaying = true;
            syncHeroPlayback();
            startProgressTimer();
          },
          onStateChange: (event) => {
            const PS = YT.PlayerState;
            if (event.data === PS.PLAYING) {
              videoOverlay.classList.add("is-playing");
              if (playPauseBtn) {
                playPauseBtn.innerHTML = PAUSE_ICON;
                playPauseBtn.setAttribute("aria-label", "Pausar vídeo");
              }
              explainerPlaying = true;
              syncHeroPlayback();
            } else if (event.data === PS.PAUSED) {
              if (playPauseBtn) {
                playPauseBtn.innerHTML = PLAY_ICON;
                playPauseBtn.setAttribute("aria-label", "Reproduzir vídeo");
              }
              explainerPlaying = false;
              syncHeroPlayback();
            } else if (event.data === PS.ENDED) {
              videoOverlay.classList.remove("is-playing");
              if (playPauseBtn) {
                playPauseBtn.innerHTML = PLAY_ICON;
                playPauseBtn.setAttribute("aria-label", "Reproduzir vídeo");
              }
              explainerPlaying = false;
              syncHeroPlayback();
            }
          }
        }
      });
    });
  } else if (explainerVideo && videoOverlay) {
    videoOverlay.addEventListener("click", () => {
      explainerVideo.play().then(() => {
        videoOverlay.classList.add("is-playing");
      }).catch(() => {});
    });

    explainerVideo.addEventListener("play", () => {
      videoOverlay.classList.add("is-playing");
      explainerPlaying = true;
      syncHeroPlayback();
    });

    explainerVideo.addEventListener("pause", () => {
      if (explainerVideo.currentTime === 0 || explainerVideo.ended) {
        videoOverlay.classList.remove("is-playing");
      }
      explainerPlaying = false;
      syncHeroPlayback();
    });

    explainerVideo.addEventListener("ended", () => {
      videoOverlay.classList.remove("is-playing");
      explainerPlaying = false;
      syncHeroPlayback();
    });
  }

  /* ==========================================================================
     13. React Bits SplitText & BlurText Engines (GSAP + SplitType)
     ========================================================================== */
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initReactBitsAnimations() {
    // 13A. SplitText (chars/words reveal + spring hover lift / wave)
    if (typeof SplitType !== "undefined") {
      const STIFFNESS = 180;
      const DAMPING = 19;
      const KICK = 0.024;
      const waveEase = (t) => 1 - Math.cos(t * Math.PI * 1.5) * Math.pow(1 - t, 1.2);

      const getSplitEffect = (effect, em) => {
        switch (effect) {
          case "fade":
            return { from: { opacity: 0 }, to: { opacity: 1 }, ease: "power2.inOut" };
          case "blur":
            return {
              from: { opacity: 0, filter: `blur(${Math.round(em * 1.4) / 10}px)` },
              to: { opacity: 1, filter: "blur(0px)" },
              ease: "power2.out"
            };
          case "flip":
            return {
              from: { transformPerspective: em * 6, transformOrigin: "50% 100%", opacity: 0, rotationX: -90 },
              to: { transformPerspective: em * 6, transformOrigin: "50% 100%", opacity: 1, rotationX: 0 },
              ease: "power3.out"
            };
          case "pop":
            return { from: { opacity: 0, scale: 0 }, to: { opacity: 1, scale: 1 }, ease: "back.out(1.6)" };
          case "skew":
            return {
              from: { transformOrigin: "50% 100%", opacity: 0, x: -em * 0.4, skewX: -24 },
              to: { transformOrigin: "50% 100%", opacity: 1, x: 0, skewX: 0 },
              ease: "expo.out"
            };
          case "wave":
            return { from: { opacity: 0, y: em * 0.45 }, to: { opacity: 1, y: 0 }, ease: waveEase };
          default:
            return {
              from: { opacity: 0, y: 56, filter: "blur(6px)" },
              to: { opacity: 1, y: 0, filter: "blur(0px)" },
              ease: "power3.out"
            };
        }
      };

      document.querySelectorAll("[data-rb-split]").forEach((el) => {
        if (prefersReducedMotion) return;

        const effect = el.getAttribute("data-effect") || "rise";
        const splitType = el.getAttribute("data-split-type") || "chars";
        const delayMs = parseFloat(el.getAttribute("data-delay") || "36");
        const duration = parseFloat(el.getAttribute("data-duration") || "1.05");
        const staggerFrom = el.getAttribute("data-stagger-from") || "start";
        const trigger = el.getAttribute("data-trigger") || "view";
        const hoverEffect = el.getAttribute("data-hover-effect") || "none";
        const accentColor = el.getAttribute("data-accent-color") || "";

        const em = parseFloat(getComputedStyle(el).fontSize) || 16;
        const look = getSplitEffect(effect, em);
        const split = new SplitType(el, { types: splitType === "chars" ? "words, chars" : splitType, tagName: "span" });
        const pieces = splitType.includes("chars") ? split.chars : splitType.includes("words") ? split.words : split.lines;
        if (!pieces || !pieces.length) return;

        const order = gsap.utils.distribute({ each: delayMs / 1000, from: staggerFrom });
        const baseColor = getComputedStyle(el).color;
        let revealed = false;

        const tl = gsap.timeline({
          scrollTrigger:
            trigger === "load"
              ? undefined
              : {
                  trigger: el,
                  start: "top 78%",
                  once: true
                },
          onComplete: () => {
            revealed = true;
          }
        });

        tl.fromTo(
          pieces,
          { ...look.from },
          { ...look.to, duration, ease: look.ease, stagger: order, clearProps: "transform,filter,willChange" },
          0
        );

        if (accentColor) {
          tl.fromTo(
            pieces,
            { color: accentColor },
            { color: baseColor, duration: duration * 0.7, ease: "power1.inOut", stagger: order, clearProps: "color" },
            duration * 0.3
          );
        }

        if (hoverEffect === "lift" || hoverEffect === "wave") {
          let raf = 0;
          let last = 0;
          let centers = null;
          const lift = em * 0.32;
          const springs = [];
          const kicks = [];
          const pointer = { x: 0, y: 0, inside: false };

          const measure = () => {
            const box = el.getBoundingClientRect();
            centers = pieces.map((node, i) => {
              const rect = node.getBoundingClientRect();
              return {
                x: rect.left + rect.width / 2 - box.left,
                y: rect.top + rect.height / 2 - box.top - (springs[i]?.y || 0)
              };
            });
          };

          const tick = (now) => {
            raf = 0;
            const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
            last = now;
            const spots = hoverEffect === "lift" && pointer.inside && revealed ? centers : null;
            const radius = em * 1.15;
            let moving = false;

            for (let k = kicks.length - 1; k >= 0; k--) {
              if (now < kicks[k].at) continue;
              const spring = springs[kicks[k].index];
              if (spring) spring.v -= kicks[k].velocity;
              kicks.splice(k, 1);
            }

            pieces.forEach((node, i) => {
              const spring = springs[i] || (springs[i] = { y: 0, v: 0 });
              const spot = spots ? spots[i] : null;
              let target = 0;
              if (spot) {
                const dx = (spot.x - pointer.x) / radius;
                const dy = (spot.y - pointer.y) / (radius * 1.4);
                target = -lift * Math.exp(-(dx * dx + dy * dy) * 0.5);
              }
              spring.v += (STIFFNESS * (target - spring.y) - DAMPING * spring.v) * dt;
              spring.y += spring.v * dt;
              if (Math.abs(target - spring.y) < 0.02 && Math.abs(spring.v) < 0.05) {
                spring.y = target;
                spring.v = 0;
              } else {
                moving = true;
              }
              node.style.translate = Math.abs(spring.y) > 0.01 ? `0 ${spring.y.toFixed(2)}px` : "";
            });

            if (moving || kicks.length) raf = requestAnimationFrame(tick);
          };

          const wake = () => {
            if (raf) return;
            last = performance.now();
            raf = requestAnimationFrame(tick);
          };

          const locate = (e) => {
            const box = el.getBoundingClientRect();
            pointer.x = e.clientX - box.left;
            pointer.y = e.clientY - box.top;
          };

          el.addEventListener("pointerenter", (e) => {
            locate(e);
            pointer.inside = true;
            if (!revealed) return;
            measure();
            if (hoverEffect === "wave") {
              const now = performance.now();
              const speed = em * 9;
              const velocity = (em * 0.16) / KICK;
              centers.forEach((center, index) => {
                kicks.push({ index, velocity, at: now + (Math.abs(center.x - pointer.x) / speed) * 1000 });
              });
            }
            wake();
          });

          el.addEventListener("pointermove", (e) => {
            locate(e);
            pointer.inside = true;
            if (!revealed || hoverEffect !== "lift") return;
            if (!centers) measure();
            wake();
          });

          el.addEventListener("pointerleave", () => {
            pointer.inside = false;
            wake();
          });
        }
      });
    }

    // 13B. BlurText (word/letter blur + distance/focus reveal)
    document.querySelectorAll("[data-rb-blur]").forEach((el) => {
      if (prefersReducedMotion) return;

      const effect = el.getAttribute("data-effect") || "blur";
      const animateBy = el.getAttribute("data-animate-by") || "words";
      const direction = el.getAttribute("data-direction") || "top";
      const delayMs = parseFloat(el.getAttribute("data-delay") || "90");
      const stepDuration = parseFloat(el.getAttribute("data-step-duration") || "0.38");
      const blurPx = parseFloat(el.getAttribute("data-blur") || "10");
      const distance = parseFloat(el.getAttribute("data-distance") || "32");
      const trigger = el.getAttribute("data-trigger") || "view";
      const staggerFrom = el.getAttribute("data-stagger-from") || "start";
      const startDelay = parseFloat(el.getAttribute("data-start-delay") || "0");

      const text = el.textContent.trim().replace(/\s+/g, " ");
      if (!text) return;

      const words = text.split(" ");
      el.innerHTML = "";
      const pieces = [];

      words.forEach((word, wIdx) => {
        const wordSpan = document.createElement("span");
        wordSpan.className = "rb-blur-word";
        const suffix = wIdx < words.length - 1 ? "\u00A0" : "";

        if (animateBy === "letters") {
          Array.from(word).forEach((ch) => {
            const chSpan = document.createElement("span");
            chSpan.className = "rb-blur-piece";
            chSpan.textContent = ch;
            wordSpan.appendChild(chSpan);
            pieces.push(chSpan);
          });
          if (suffix) {
            const sp = document.createElement("span");
            sp.className = "rb-blur-piece";
            sp.textContent = suffix;
            wordSpan.appendChild(sp);
          }
        } else {
          const inner = document.createElement("span");
          inner.className = "rb-blur-piece";
          inner.textContent = word + suffix;
          wordSpan.appendChild(inner);
          pieces.push(inner);
        }

        el.appendChild(wordSpan);
      });

      const sign = direction === "bottom" || direction === "right" ? 1 : -1;
      const isHoriz = direction === "left" || direction === "right";
      const fromVars = {
        opacity: effect === "focus" ? 0.25 : 0,
        filter: `blur(${blurPx}px)`,
        scale: effect === "focus" || effect === "zoom" ? 1.14 : 1
      };
      if (distance > 0) {
        fromVars[isHoriz ? "x" : "y"] = sign * distance;
      }
      if (effect === "tilt") {
        fromVars.rotationX = -35;
        fromVars.transformPerspective = 600;
      }

      const toVars = {
        opacity: 1,
        filter: "blur(0px)",
        scale: 1,
        x: 0,
        y: 0,
        rotationX: 0,
        duration: stepDuration * 1.9,
        ease: "power3.out",
        stagger: gsap.utils.distribute({ each: delayMs / 1000, from: staggerFrom }),
        delay: startDelay,
        clearProps: "transform,filter,willChange"
      };

      if (trigger !== "load") {
        toVars.scrollTrigger = {
          trigger: el,
          start: "top 78%",
          once: true
        };
      }

      gsap.fromTo(pieces, fromVars, toVars);
    });

    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initReactBitsAnimations);
  } else {
    initReactBitsAnimations();
  }
});
