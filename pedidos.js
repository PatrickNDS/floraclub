/* ==========================================================================
   FLORACTIVE CLUB — CATÁLOGO OFICIAL & CHECKOUT TRAY (UX CLIENTE)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY_CADASTRO = "floraclub_cadastro";
  const STORAGE_KEY_MEMBER = "floraclub_member_session";
  const STORAGE_KEY_CART = "floraclub_pedido_cart";
  const FREE_SHIPPING_THRESHOLD = 350;
  const CLUB_COUPON_CODE = "CLUB40";

  let CATALOGO_PRODUTOS = [];
  let toastTimer = null;

  const state = {
    priceMode: "club", // 'club' | 'varejo'
    category: "Todos",
    search: "",
    sort: "default",
    loading: true,
    loadError: "",
    cart: []
  };

  const els = {
    trayStatusPill: document.getElementById("pdTrayStatusPill"),
    trayStatusText: document.getElementById("pdTrayStatusText"),
    catalogInfo: document.getElementById("pdCatalogInfo"),
    filterCount: document.getElementById("pdFilterCount"),
    cadastroBanner: document.getElementById("pdCadastroBanner"),
    cadastroBannerText: document.getElementById("pdCadastroBannerText"),
    clearCadastroBtn: document.getElementById("pdClearCadastroBtn"),
    syncTrayBtn: document.getElementById("pdSyncTrayBtn"),
    searchInput: document.getElementById("pdSearchInput"),
    searchClearBtn: document.getElementById("pdSearchClearBtn"),
    sortSelect: document.getElementById("pdSortSelect"),
    categoriesWrap: document.getElementById("pdCategories"),
    productGrid: document.getElementById("pdProductGrid"),
    openBagBtn: document.getElementById("pdOpenBagBtn"),
    logoutBtn: document.getElementById("pdLogoutBtn"),
    closeBagBtn: document.getElementById("pdCloseBagBtn"),
    drawerBackdrop: document.getElementById("pdDrawerBackdrop"),
    checkoutDrawer: document.getElementById("pdCheckoutDrawer"),
    bagBadge: document.getElementById("pdBagBadge"),
    drawerSubtitle: document.getElementById("pdDrawerSubtitle"),
    shippingText: document.getElementById("pdShippingText"),
    shippingFill: document.getElementById("pdShippingFill"),
    savingsBanner: document.getElementById("pdSavingsBanner"),
    clearCartBtn: document.getElementById("pdClearCartBtn"),
    cartContainer: document.getElementById("pdCartContainer"),
    subtotal: document.getElementById("pdSubtotal"),
    savingsRow: document.getElementById("pdSavingsRow"),
    savingsTotal: document.getElementById("pdSavingsTotal"),
    total: document.getElementById("pdTotal"),
    couponBox: document.getElementById("pdCouponBox"),
    copyCouponBtn: document.getElementById("pdCopyCouponBtn"),
    copyCouponResultBtn: document.getElementById("pdCopyCouponResultBtn"),
    submitOrderBtn: document.getElementById("pdSubmitOrderBtn"),
    resultBox: document.getElementById("pdResultBox"),
    resultBadge: document.getElementById("pdResultBadge"),
    resultTitle: document.getElementById("pdResultTitle"),
    resultDesc: document.getElementById("pdResultDesc"),
    paymentLinkBtn: document.getElementById("pdPaymentLinkBtn"),
    continueShoppingBtn: document.getElementById("pdContinueShoppingBtn"),
    clearAfterCheckoutBtn: document.getElementById("pdClearAfterCheckoutBtn"),
    floatingBag: document.getElementById("pdFloatingBag"),
    floatCount: document.getElementById("pdFloatCount"),
    floatTotal: document.getElementById("pdFloatTotal"),
    floatSavings: document.getElementById("pdFloatSavings"),
    floatOpenBtn: document.getElementById("pdFloatOpenBtn"),
    toast: document.getElementById("pdToast")
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function formatBRL(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function getUnitPrice(product) {
    return state.priceMode === "club" ? product.precoClub : product.precoVarejo;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2200);
  }

  function copyClubCoupon(triggerBtn) {
    const finish = () => {
      showToast(`Cupom ${CLUB_COUPON_CODE} copiado! Cole no checkout da Floractive Shop.`);
      if (triggerBtn) {
        const prev = triggerBtn.textContent;
        triggerBtn.textContent = "Copiado ✓";
        setTimeout(() => {
          triggerBtn.textContent = prev;
        }, 1800);
      }
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CLUB_COUPON_CODE).then(finish).catch(() => {
        fallbackCopy(CLUB_COUPON_CODE);
        finish();
      });
    } else {
      fallbackCopy(CLUB_COUPON_CODE);
      finish();
    }
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (_) {}
  }

  function openDrawer() {
    els.drawerBackdrop.classList.add("is-open");
    els.checkoutDrawer.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    els.drawerBackdrop.classList.remove("is-open");
    els.checkoutDrawer.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function loadSavedCadastro() {
    try {
      const memberRaw = localStorage.getItem(STORAGE_KEY_MEMBER);
      const member = memberRaw ? JSON.parse(memberRaw) : null;
      const cadRaw = localStorage.getItem(STORAGE_KEY_CADASTRO);
      const cad = cadRaw ? JSON.parse(cadRaw) : null;

      const nome = (member && member.displayName) || (cad && cad.nome);
      if (!nome || !els.cadastroBanner || !els.cadastroBannerText) return;
      const salao = cad && cad.salao ? ` (${escapeHtml(cad.salao)})` : "";
      els.cadastroBannerText.innerHTML =
        `Bem-vindo(a), <strong>${escapeHtml(nome)}</strong>${salao}. Tabela <strong>Floractive Club</strong> aplicada.`;
      els.cadastroBanner.style.display = "flex";
    } catch (_) {}
  }

  function loadSavedCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CART);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.cart = parsed;
      }
    } catch (_) {}
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(state.cart));
    } catch (_) {}
  }

  async function checkTrayStatus() {
    try {
      const res = await fetch("/api/tray/status");
      if (!res.ok) throw new Error("Offline");
      const data = await res.json();
      if (data.configured && data.hasAccessToken) {
        els.trayStatusPill.classList.add("is-connected");
        els.trayStatusText.textContent = "Checkout Oficial Ativo";
      } else if (data.cartReady) {
        els.trayStatusPill.classList.add("is-connected");
        els.trayStatusText.textContent = "Checkout Tray Ativo";
      } else {
        els.trayStatusPill.classList.remove("is-connected");
        els.trayStatusText.textContent = "Catálogo Ativo";
      }
    } catch (_) {
      els.trayStatusPill.classList.remove("is-connected");
      els.trayStatusText.textContent = "Modo Offline";
    }
  }

  function renderSkeletons() {
    const cards = Array.from({ length: 8 }, () => `
      <div class="pd-skeleton-card" aria-hidden="true">
        <div class="pd-skeleton-block pd-skeleton-media"></div>
        <div class="pd-skeleton-body">
          <div class="pd-skeleton-block pd-skeleton-line"></div>
          <div class="pd-skeleton-block pd-skeleton-line is-short"></div>
        </div>
      </div>
    `).join("");
    els.productGrid.innerHTML = cards;
  }

  function renderCategories() {
    const counts = new Map();
    for (const p of CATALOGO_PRODUTOS) {
      counts.set(p.categoria, (counts.get(p.categoria) || 0) + 1);
    }
    const sortedCats = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([cat]) => cat);

    const pills = ["Todos", ...sortedCats];
    els.categoriesWrap.innerHTML = pills
      .map(
        (cat) =>
          `<button type="button" class="pd-cat-pill ${state.category === cat ? "is-active" : ""}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join("");
  }

  function getFilteredAndSortedProducts() {
    const query = normalizeText(state.search.trim());
    const filtered = CATALOGO_PRODUTOS.filter((p) => {
      const matchCat = state.category === "Todos" || p.categoria === state.category;
      const matchSearch =
        !query ||
        normalizeText(p.nome).includes(query) ||
        normalizeText(p.categoria).includes(query) ||
        normalizeText(p.descricao || "").includes(query);
      return matchCat && matchSearch;
    });

    return filtered.sort((a, b) => {
      const availA = a.disponivel !== false && getUnitPrice(a) > 0 ? 1 : 0;
      const availB = b.disponivel !== false && getUnitPrice(b) > 0 ? 1 : 0;
      if (state.sort === "default" && availA !== availB) {
        return availB - availA;
      }
      if (state.sort === "price-asc") {
        return getUnitPrice(a) - getUnitPrice(b);
      }
      if (state.sort === "price-desc") {
        return getUnitPrice(b) - getUnitPrice(a);
      }
      if (state.sort === "name-asc") {
        return a.nome.localeCompare(b.nome, "pt-BR");
      }
      return 0;
    });
  }

  function renderProducts() {
    if (state.loading) {
      renderSkeletons();
      return;
    }

    if (state.loadError) {
      els.productGrid.innerHTML = `
        <div class="pd-empty-state">
          <p>Não foi possível carregar o catálogo da loja no momento (${escapeHtml(state.loadError)}).</p>
          <button type="button" class="pd-btn-primary pd-btn-sm" id="pdRetryLoadBtn">Tentar novamente</button>
        </div>
      `;
      const retryBtn = document.getElementById("pdRetryLoadBtn");
      if (retryBtn) retryBtn.addEventListener("click", () => loadCatalogFromServer(true));
      return;
    }

    const filtered = getFilteredAndSortedProducts();

    if (els.filterCount) {
      els.filterCount.textContent = `${filtered.length} ${filtered.length === 1 ? "produto" : "produtos"}`;
    }

    if (filtered.length === 0) {
      els.productGrid.innerHTML = `
        <div class="pd-empty-state">
          <p>Nenhum produto encontrado para "${escapeHtml(state.search)}".</p>
          <button type="button" class="pd-btn-outline pd-btn-sm" id="pdResetFiltersBtn">Limpar filtros</button>
        </div>
      `;
      const resetBtn = document.getElementById("pdResetFiltersBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.search = "";
          state.category = "Todos";
          els.searchInput.value = "";
          els.searchClearBtn.hidden = true;
          renderCategories();
          renderProducts();
        });
      }
      return;
    }

    els.productGrid.innerHTML = filtered
      .map((p) => {
        const priceNow = getUnitPrice(p);
        const showOld = state.priceMode === "club" && p.precoVarejo > p.precoClub && priceNow > 0;
        const inCart = state.cart.find((item) => item.id === p.id);
        const imgSrc = escapeHtml(p.imagem || "./logo-floraclub-brown.png");
        const isAvailable = p.disponivel !== false && priceNow > 0;
        const safeName = escapeHtml(p.nome);
        const safeCat = escapeHtml(p.categoria);

        return `
          <article class="pd-card ${isAvailable ? "" : "is-unavailable"}">
            <div class="pd-card__media">
              <span class="pd-card__badge ${isAvailable ? "" : "is-unavailable"}">${
                isAvailable ? safeCat : "Indisponível"
              }</span>
              ${
                isAvailable && showOld
                  ? `<span class="pd-card__discount">-40% CLUB</span>`
                  : ""
              }
              <img src="${imgSrc}" alt="${safeName}" loading="lazy" decoding="async" />
            </div>
            <div class="pd-card__body">
              <div>
                <h3 class="pd-card__title" title="${safeName}">${safeName}</h3>
                <p class="pd-card__desc">${escapeHtml(p.descricao || "")}</p>
              </div>
              <div class="pd-card__footer">
                <div class="pd-card__pricing">
                  ${showOld ? `<span class="pd-price-old">${formatBRL(p.precoVarejo)}</span>` : ""}
                  <span class="pd-price-now">${priceNow > 0 ? formatBRL(priceNow) : "Sob consulta"}</span>
                </div>
                ${
                  !isAvailable
                    ? `<button type="button" class="pd-btn-disabled" disabled>Indisponível</button>`
                    : inCart
                    ? `<div class="pd-card__stepper">
                        <button type="button" data-cart-dec="${escapeHtml(p.id)}" aria-label="Remover um">−</button>
                        <span>${inCart.quantity}</span>
                        <button type="button" data-cart-inc="${escapeHtml(p.id)}" aria-label="Adicionar um">+</button>
                      </div>`
                    : `<button type="button" class="pd-btn-primary pd-btn-sm" data-add-product="${escapeHtml(p.id)}">+ Adicionar</button>`
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function addToCart(productId, qty) {
    const product = CATALOGO_PRODUTOS.find((p) => p.id === productId);
    if (!product) return;

    const existing = state.cart.find((item) => item.id === productId);
    if (existing) {
      existing.quantity += qty;
    } else {
      state.cart.push({
        id: product.id,
        trayProductId: product.trayProductId,
        variantId: product.defaultVariantId || "0",
        nome: product.nome,
        imagem: product.imagem || "",
        quantity: qty
      });
    }
    saveCart();
    renderProducts();
    renderCart();
    showToast(`Adicionado: ${product.nome.slice(0, 38)}`);
  }

  function updateCartQty(productId, delta) {
    const idx = state.cart.findIndex((i) => i.id === productId);
    if (idx === -1) return;
    state.cart[idx].quantity += delta;
    if (state.cart[idx].quantity <= 0) {
      state.cart.splice(idx, 1);
    }
    saveCart();
    renderProducts();
    renderCart();
  }

  function removeCartItem(productId) {
    state.cart = state.cart.filter((i) => i.id !== productId);
    saveCart();
    renderProducts();
    renderCart();
  }

  function clearCart() {
    state.cart = [];
    saveCart();
    if (els.resultBox) els.resultBox.hidden = true;
    renderProducts();
    renderCart();
  }

  function renderCart() {
    const totalQty = state.cart.reduce((acc, item) => acc + item.quantity, 0);
    els.bagBadge.textContent = String(totalQty);
    els.drawerSubtitle.textContent = `${totalQty} ${totalQty === 1 ? "item selecionado" : "itens selecionados"}`;

    let subtotalVal = 0;
    let retailTotalVal = 0;

    if (state.cart.length === 0) {
      if (els.couponBox) els.couponBox.hidden = state.priceMode !== "club";
      els.cartContainer.innerHTML = `
        <div class="pd-cart-empty">
          Sua sacola está vazia. Escolha os produtos no catálogo para montar seu pedido.
        </div>
      `;
      els.clearCartBtn.hidden = true;
      els.subtotal.textContent = formatBRL(0);
      els.total.textContent = formatBRL(0);
      els.savingsRow.hidden = true;
      els.savingsBanner.hidden = true;
      els.submitOrderBtn.disabled = true;

      els.shippingText.innerHTML = `Faltam <strong>${formatBRL(FREE_SHIPPING_THRESHOLD)}</strong> para frete grátis estimado`;
      els.shippingFill.style.width = "0%";
      els.shippingFill.classList.remove("is-complete");

      els.floatingBag.hidden = true;
      return;
    }

    els.clearCartBtn.hidden = false;
    els.cartContainer.innerHTML =
      `<div class="pd-cart-list">` +
      state.cart
        .map((item) => {
          const product = CATALOGO_PRODUTOS.find((p) => p.id === item.id);
          const unitPrice = product ? getUnitPrice(product) : 0;
          const retailUnit = product ? product.precoVarejo : 0;
          const lineTotal = unitPrice * item.quantity;
          subtotalVal += lineTotal;
          retailTotalVal += retailUnit * item.quantity;
          const thumb = escapeHtml(item.imagem || (product && product.imagem) || "./logo-floraclub-brown.png");
          const safeId = escapeHtml(item.id);
          const safeName = escapeHtml(item.nome);
          return `
            <div class="pd-cart-row">
              <img src="${thumb}" alt="${safeName}" loading="lazy" decoding="async" />
              <div>
                <div class="pd-cart-row__name">${safeName}</div>
                <div class="pd-cart-row__meta">${item.quantity}x ${formatBRL(unitPrice)} · <strong>${formatBRL(lineTotal)}</strong></div>
              </div>
              <div class="pd-cart-row__actions">
                <div class="pd-card__stepper">
                  <button type="button" data-cart-dec="${safeId}" aria-label="Remover um">−</button>
                  <span>${item.quantity}</span>
                  <button type="button" data-cart-inc="${safeId}" aria-label="Adicionar um">+</button>
                </div>
                <button type="button" class="pd-cart-remove" data-cart-remove="${safeId}">Remover</button>
              </div>
            </div>
          `;
        })
        .join("") +
      `</div>`;

    const savingsVal = state.priceMode === "club" ? Math.max(0, retailTotalVal - subtotalVal) : 0;

    // Free-shipping progress
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotalVal);
    const pct = Math.min(100, Math.round((subtotalVal / FREE_SHIPPING_THRESHOLD) * 100));
    els.shippingFill.style.width = `${pct}%`;
    if (remaining === 0) {
      els.shippingFill.classList.add("is-complete");
      els.shippingText.innerHTML = `<strong>Frete grátis estimado liberado!</strong> (calculado no checkout)`;
    } else {
      els.shippingFill.classList.remove("is-complete");
      els.shippingText.innerHTML = `Faltam <strong>${formatBRL(remaining)}</strong> para frete grátis estimado`;
    }

    if (els.couponBox) {
      els.couponBox.hidden = state.priceMode !== "club";
    }

    if (savingsVal > 0.01) {
      els.savingsRow.hidden = false;
      els.savingsTotal.textContent = `- ${formatBRL(savingsVal)}`;
      els.savingsBanner.hidden = false;
      els.savingsBanner.textContent = `Economia Club: ${formatBRL(savingsVal)}`;
      els.floatSavings.hidden = false;
      els.floatSavings.textContent = `Economia ${formatBRL(savingsVal)}`;
    } else {
      els.savingsRow.hidden = true;
      els.savingsBanner.hidden = true;
      els.floatSavings.hidden = true;
    }

    els.subtotal.textContent = formatBRL(subtotalVal);
    els.total.textContent = formatBRL(subtotalVal);
    els.submitOrderBtn.disabled = false;

    // Floating bag bar
    els.floatingBag.hidden = false;
    els.floatCount.textContent = `${totalQty} ${totalQty === 1 ? "item" : "itens"}`;
    els.floatTotal.textContent = formatBRL(subtotalVal);
  }

  async function loadCatalogFromServer(forceRefresh = false) {
    state.loading = CATALOGO_PRODUTOS.length === 0;
    state.loadError = "";
    if (state.loading) renderProducts();

    if (els.syncTrayBtn) {
      els.syncTrayBtn.disabled = true;
      els.syncTrayBtn.textContent = "Atualizando...";
    }
    try {
      const url = forceRefresh ? "/api/tray/produtos?refresh=1" : "/api/tray/produtos";
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.products) || data.products.length === 0) {
        throw new Error(data.error || "Falha ao carregar catálogo.");
      }
      CATALOGO_PRODUTOS = data.products;
      const validIds = new Set(CATALOGO_PRODUTOS.map((p) => p.id));
      const cleanCart = state.cart.filter((item) => validIds.has(item.id));
      if (cleanCart.length !== state.cart.length) {
        state.cart = cleanCart;
        saveCart();
      }
      state.loading = false;
      if (els.catalogInfo) {
        els.catalogInfo.textContent = `${CATALOGO_PRODUTOS.length} produtos disponíveis`;
      }
      renderCategories();
      renderProducts();
      renderCart();
    } catch (err) {
      state.loading = false;
      state.loadError = err.message || "Erro de conexão";
      if (els.catalogInfo) {
        els.catalogInfo.textContent = "Catálogo indisponível";
      }
      renderProducts();
    } finally {
      if (els.syncTrayBtn) {
        els.syncTrayBtn.disabled = false;
        els.syncTrayBtn.textContent = "Atualizar catálogo";
      }
    }
  }

  async function submitOrderToTray() {
    if (state.cart.length === 0) return;

    const payload = {
      mode: "cart",
      priceMode: state.priceMode,
      items: state.cart.map((item) => {
        const product = CATALOGO_PRODUTOS.find((p) => p.id === item.id);
        return {
          localId: item.id,
          trayProductId: item.trayProductId,
          variantId: item.variantId || (product && product.defaultVariantId) || "0",
          name: item.nome,
          quantity: item.quantity,
          unitPrice: product ? getUnitPrice(product) : 0
        };
      })
    };

    els.submitOrderBtn.disabled = true;
    els.submitOrderBtn.textContent = "Preparando checkout...";
    els.resultBox.hidden = true;
    els.resultBox.classList.remove("is-error");

    try {
      const res = await fetch("/api/tray/gerar-pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.paymentUrl) {
        throw new Error(data.error || "Não foi possível abrir o checkout da loja.");
      }

      els.resultBox.hidden = false;
      els.resultBadge.textContent = "Checkout Pronto";
      els.resultTitle.textContent = "Sua sacola foi enviada para a Floractive Shop";
      els.resultDesc.textContent =
        state.priceMode === "club"
          ? `Na tela do checkout da Floractive Shop, aplique o cupom ${CLUB_COUPON_CODE} para ativar os 40% OFF de membro.`
          : "Conclua o frete, pagamento (Pix, Cartão ou Boleto) e emissão da NF-e na aba oficial que abrimos para você.";
      els.paymentLinkBtn.href = data.paymentUrl;
      els.paymentLinkBtn.style.display = "inline-flex";
      if (els.copyCouponResultBtn) {
        els.copyCouponResultBtn.style.display = state.priceMode === "club" ? "inline-flex" : "none";
      }
      els.clearAfterCheckoutBtn.style.display = "inline-flex";

      // Abre o checkout oficial automaticamente em nova aba (mantendo botão caso navegador bloqueie pop-up)
      window.open(data.paymentUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      els.resultBox.hidden = false;
      els.resultBox.classList.add("is-error");
      els.resultBadge.textContent = "Atenção";
      els.resultTitle.textContent = "Não foi possível conectar ao checkout";
      els.resultDesc.textContent = `${err.message || "Tente novamente em instantes."}`;
      els.paymentLinkBtn.style.display = "none";
      if (els.copyCouponResultBtn) els.copyCouponResultBtn.style.display = "none";
      els.clearAfterCheckoutBtn.style.display = "none";
    } finally {
      els.submitOrderBtn.disabled = state.cart.length === 0;
      els.submitOrderBtn.textContent = "Finalizar no Checkout Oficial →";
    }
  }

  // Event Listeners
  els.openBagBtn.addEventListener("click", openDrawer);
  if (els.floatOpenBtn) els.floatOpenBtn.addEventListener("click", openDrawer);
  els.closeBagBtn.addEventListener("click", closeDrawer);
  els.drawerBackdrop.addEventListener("click", closeDrawer);
  if (els.continueShoppingBtn) els.continueShoppingBtn.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && els.checkoutDrawer.classList.contains("is-open")) {
      closeDrawer();
    }
  });

  els.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    els.searchClearBtn.hidden = !state.search;
    renderProducts();
  });

  if (els.searchClearBtn) {
    els.searchClearBtn.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClearBtn.hidden = true;
      els.searchInput.focus();
      renderProducts();
    });
  }

  if (els.sortSelect) {
    els.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderProducts();
    });
  }

  els.categoriesWrap.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.getAttribute("data-category");
    els.categoriesWrap.querySelectorAll(".pd-cat-pill").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    renderProducts();
  });

  document.querySelectorAll("[data-price-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.priceMode = btn.getAttribute("data-price-mode");
      document.querySelectorAll("[data-price-mode]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderProducts();
      renderCart();
    });
  });

  els.productGrid.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add-product]");
    if (addBtn) return addToCart(addBtn.getAttribute("data-add-product"), 1);
    const dec = e.target.closest("[data-cart-dec]");
    if (dec) return updateCartQty(dec.getAttribute("data-cart-dec"), -1);
    const inc = e.target.closest("[data-cart-inc]");
    if (inc) return updateCartQty(inc.getAttribute("data-cart-inc"), 1);
  });

  els.cartContainer.addEventListener("click", (e) => {
    const dec = e.target.closest("[data-cart-dec]");
    if (dec) return updateCartQty(dec.getAttribute("data-cart-dec"), -1);
    const inc = e.target.closest("[data-cart-inc]");
    if (inc) return updateCartQty(inc.getAttribute("data-cart-inc"), 1);
    const rem = e.target.closest("[data-cart-remove]");
    if (rem) return removeCartItem(rem.getAttribute("data-cart-remove"));
  });

  if (els.clearCartBtn) {
    els.clearCartBtn.addEventListener("click", clearCart);
  }
  if (els.clearAfterCheckoutBtn) {
    els.clearAfterCheckoutBtn.addEventListener("click", () => {
      clearCart();
      closeDrawer();
    });
  }

  if (els.clearCadastroBtn) {
    els.clearCadastroBtn.addEventListener("click", () => {
      els.cadastroBanner.style.display = "none";
    });
  }

  if (els.logoutBtn) {
    els.logoutBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY_MEMBER);
      } catch (_) {}
      window.location.href = "./flora-academia.html";
    });
  }

  if (els.copyCouponBtn) {
    els.copyCouponBtn.addEventListener("click", () => copyClubCoupon(els.copyCouponBtn));
  }
  if (els.copyCouponResultBtn) {
    els.copyCouponResultBtn.addEventListener("click", () => copyClubCoupon(els.copyCouponResultBtn));
  }

  els.submitOrderBtn.addEventListener("click", submitOrderToTray);
  els.syncTrayBtn.addEventListener("click", () => loadCatalogFromServer(true));

  // Inicialização
  loadSavedCadastro();
  loadSavedCart();
  renderCart();
  checkTrayStatus();
  loadCatalogFromServer(false);
})();
