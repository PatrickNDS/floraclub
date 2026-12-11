/* ==========================================================================
   FLORACTIVE CLUB — CATÁLOGO REAL FLORACTIVE SHOP & CHECKOUT TRAY
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY_CADASTRO = "floraclub_cadastro";
  const STORAGE_KEY_CART = "floraclub_pedido_cart";

  let CATALOGO_PRODUTOS = [];

  let state = {
    priceMode: "club", // 'club' | 'varejo'
    category: "Todos",
    search: "",
    cart: [],
    trayConnected: false,
    lastOrderId: null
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
    categoriesWrap: document.getElementById("pdCategories"),
    productGrid: document.getElementById("pdProductGrid"),
    openBagBtn: document.getElementById("pdOpenBagBtn"),
    closeBagBtn: document.getElementById("pdCloseBagBtn"),
    drawerBackdrop: document.getElementById("pdDrawerBackdrop"),
    checkoutDrawer: document.getElementById("pdCheckoutDrawer"),
    bagBadge: document.getElementById("pdBagBadge"),
    drawerSubtitle: document.getElementById("pdDrawerSubtitle"),
    cartContainer: document.getElementById("pdCartContainer"),
    subtotal: document.getElementById("pdSubtotal"),
    frete: document.getElementById("pdFrete"),
    total: document.getElementById("pdTotal"),
    submitOrderBtn: document.getElementById("pdSubmitOrderBtn"),
    paymentMethod: document.getElementById("pdPaymentMethod"),
    trayMode: document.getElementById("pdTrayMode"),
    resultBox: document.getElementById("pdResultBox"),
    resultBadge: document.getElementById("pdResultBadge"),
    resultTitle: document.getElementById("pdResultTitle"),
    resultDesc: document.getElementById("pdResultDesc"),
    paymentLinkBtn: document.getElementById("pdPaymentLinkBtn"),
    checkNfeBtn: document.getElementById("pdCheckNfeBtn"),
    resultPre: document.getElementById("pdResultPre"),
    form: {
      nome: document.getElementById("pdNome"),
      documento: document.getElementById("pdDocumento"),
      whatsapp: document.getElementById("pdWhatsapp"),
      email: document.getElementById("pdEmail"),
      cep: document.getElementById("pdCep"),
      cidadeUf: document.getElementById("pdCidadeUf"),
      endereco: document.getElementById("pdEndereco")
    }
  };

  function formatBRL(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function getUnitPrice(product) {
    return state.priceMode === "club" ? product.precoClub : product.precoVarejo;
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
      const raw = localStorage.getItem(STORAGE_KEY_CADASTRO);
      if (!raw) return;
      const data = JSON.parse(raw);

      if (data.nome && els.form.nome) els.form.nome.value = data.nome;
      if (data.documento && els.form.documento) els.form.documento.value = data.documento;
      if (data.whatsapp && els.form.whatsapp) els.form.whatsapp.value = data.whatsapp;
      if (data.email && els.form.email) els.form.email.value = data.email;
      if (data.cidade_uf && els.form.cidadeUf) els.form.cidadeUf.value = data.cidade_uf;

      if (els.cadastroBanner && els.cadastroBannerText) {
        els.cadastroBannerText.innerHTML =
          `Cadastro carregado: <strong>${data.nome || "Profissional"}</strong>` +
          (data.salao ? ` (${data.salao})` : "") +
          (data.protocolo ? ` • Protocolo <strong>${data.protocolo}</strong>` : "") +
          `. Seus dados já estão prontos na sacola para emissão da NF-e.`;
        els.cadastroBanner.style.display = "flex";
      }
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
      state.trayConnected = Boolean(data.configured && data.hasAccessToken);
      if (state.trayConnected) {
        els.trayStatusPill.classList.add("is-connected");
        els.trayStatusText.textContent = "Tray Autenticada";
      } else if (data.cartReady) {
        els.trayStatusPill.classList.add("is-connected");
        els.trayStatusText.textContent = "Checkout Tray Ativo";
      } else {
        els.trayStatusPill.classList.remove("is-connected");
        els.trayStatusText.textContent = "Catálogo Ativo • Configure .env p/ envio";
      }
    } catch (_) {
      state.trayConnected = false;
      els.trayStatusPill.classList.remove("is-connected");
      els.trayStatusText.textContent = "Modo Offline";
    }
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
          `<button type="button" class="pd-cat-pill ${state.category === cat ? "is-active" : ""}" data-category="${cat}">${cat}</button>`
      )
      .join("");
  }

  function renderProducts() {
    if (CATALOGO_PRODUTOS.length === 0) {
      els.productGrid.innerHTML =
        `<div style="grid-column:1/-1;padding:48px;text-align:center;background:var(--pd-paper);border:1px solid var(--pd-hairline);">` +
        `Carregando produtos da Floractive Shop...</div>`;
      return;
    }

    const query = state.search.trim().toLowerCase();
    const filtered = CATALOGO_PRODUTOS.filter((p) => {
      const matchCat = state.category === "Todos" || p.categoria === state.category;
      const matchSearch =
        !query ||
        p.nome.toLowerCase().includes(query) ||
        p.categoria.toLowerCase().includes(query) ||
        (p.descricao || "").toLowerCase().includes(query);
      return matchCat && matchSearch;
    });

    if (els.filterCount) {
      els.filterCount.textContent = `${filtered.length} produtos`;
    }

    if (filtered.length === 0) {
      els.productGrid.innerHTML =
        `<div style="grid-column:1/-1;padding:48px;text-align:center;background:var(--pd-paper);border:1px solid var(--pd-hairline);">` +
        `Nenhum produto encontrado para "${state.search}".</div>`;
      return;
    }

    els.productGrid.innerHTML = filtered
      .map((p) => {
        const priceNow = getUnitPrice(p);
        const showOld = state.priceMode === "club" && p.precoVarejo > p.precoClub && priceNow > 0;
        const inCart = state.cart.find((item) => item.id === p.id);
        const imgSrc = p.imagem || "./logo-floraclub-brown.png";
        const isAvailable = p.disponivel !== false && priceNow > 0;

        return `
          <article class="pd-card ${isAvailable ? "" : "is-unavailable"}">
            <div class="pd-card__media">
              <span class="pd-card__badge ${isAvailable ? "" : "is-unavailable"}">${
                isAvailable ? p.categoria : "Indisponível / Sob consulta"
              }</span>
              <span class="pd-card__id">#${p.trayProductId}</span>
              <img src="${imgSrc}" alt="${p.nome}" loading="lazy" />
            </div>
            <div class="pd-card__body">
              <div>
                <h3 class="pd-card__title" title="${p.nome}">${p.nome}</h3>
                <p class="pd-card__desc">${p.descricao || ""}</p>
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
                        <button type="button" data-cart-dec="${p.id}" aria-label="Remover um">-</button>
                        <span>${inCart.quantity}</span>
                        <button type="button" data-cart-inc="${p.id}" aria-label="Adicionar um">+</button>
                      </div>`
                    : `<button type="button" class="pd-btn-primary pd-btn-sm" data-add-product="${p.id}">+ Adicionar</button>`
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

  function renderCart() {
    const totalQty = state.cart.reduce((acc, item) => acc + item.quantity, 0);
    els.bagBadge.textContent = String(totalQty);
    els.drawerSubtitle.textContent = `${totalQty} ${totalQty === 1 ? "item selecionado" : "itens selecionados"}`;

    if (state.cart.length === 0) {
      els.cartContainer.innerHTML =
        `<p style="font-size:13px;color:var(--pd-muted);">Sua sacola está vazia. Adicione produtos no catálogo.</p>`;
      els.subtotal.textContent = formatBRL(0);
      els.frete.textContent = formatBRL(0);
      els.total.textContent = formatBRL(0);
      els.submitOrderBtn.disabled = true;
      return;
    }

    let subtotalVal = 0;
    els.cartContainer.innerHTML = `<div class="pd-cart-list">` + state.cart
      .map((item) => {
        const product = CATALOGO_PRODUTOS.find((p) => p.id === item.id);
        const unitPrice = product ? getUnitPrice(product) : 0;
        const lineTotal = unitPrice * item.quantity;
        subtotalVal += lineTotal;
        const thumb = item.imagem || (product && product.imagem) || "./logo-floraclub-brown.png";
        return `
          <div class="pd-cart-row">
            <img src="${thumb}" alt="${item.nome}" />
            <div>
              <div class="pd-cart-row__name">${item.nome}</div>
              <div class="pd-cart-row__meta">${item.quantity}x ${formatBRL(unitPrice)} · <strong>${formatBRL(lineTotal)}</strong></div>
            </div>
            <div class="pd-card__stepper">
              <button type="button" data-cart-dec="${item.id}">-</button>
              <span>${item.quantity}</span>
              <button type="button" data-cart-inc="${item.id}">+</button>
            </div>
          </div>
        `;
      })
      .join("") + `</div>`;

    const freteVal = subtotalVal >= 350 ? 0 : 24.90;
    const totalVal = subtotalVal + freteVal;

    els.subtotal.textContent = formatBRL(subtotalVal);
    els.frete.textContent = freteVal === 0 ? "Grátis" : formatBRL(freteVal);
    els.total.textContent = formatBRL(totalVal);
    els.submitOrderBtn.disabled = false;
  }

  async function loadCatalogFromServer(forceRefresh = false) {
    if (els.syncTrayBtn) {
      els.syncTrayBtn.disabled = true;
      els.syncTrayBtn.textContent = "Sincronizando...";
    }
    try {
      const url = forceRefresh ? "/api/tray/produtos?refresh=1" : "/api/tray/produtos";
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.products) || data.products.length === 0) {
        throw new Error(data.error || "Falha ao carregar catálogo.");
      }
      CATALOGO_PRODUTOS = data.products;
      if (els.catalogInfo) {
        els.catalogInfo.textContent = `${CATALOGO_PRODUTOS.length} produtos ativos sincronizados de ${data.source || "Tray"}`;
      }
      renderCategories();
      renderProducts();
      renderCart();
    } catch (err) {
      if (els.catalogInfo) {
        els.catalogInfo.textContent = `Não foi possível sincronizar (${err.message})`;
      }
    } finally {
      if (els.syncTrayBtn) {
        els.syncTrayBtn.disabled = false;
        els.syncTrayBtn.textContent = "Atualizar catálogo da loja";
      }
    }
  }

  async function submitOrderToTray() {
    const formEl = document.getElementById("pdOrderForm");
    if (els.trayMode.value === "orders" && formEl && !formEl.reportValidity()) {
      return;
    }
    if (state.cart.length === 0) return;

    const payload = {
      mode: els.trayMode.value,
      paymentMethod: els.paymentMethod.value,
      priceMode: state.priceMode,
      customer: {
        name: els.form.nome.value.trim(),
        cpfCnpj: els.form.documento.value.trim(),
        phone: els.form.whatsapp.value.trim(),
        email: els.form.email.value.trim(),
        zipCode: els.form.cep.value.trim(),
        cityState: els.form.cidadeUf.value.trim(),
        address: els.form.endereco.value.trim()
      },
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
    els.submitOrderBtn.textContent = "Enviando para Tray...";

    try {
      const res = await fetch("/api/tray/gerar-pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao comunicar com o servidor Tray.");
      }

      showTrayResult(data);
    } catch (err) {
      const subtotal = payload.items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
      const frete = subtotal >= 350 ? 0 : 24.9;
      showTrayResult({
        simulated: true,
        orderId: "SIM-" + Math.floor(100000 + Math.random() * 900000),
        status: "AGUARDANDO CREDENCIAIS TRAY (.env)",
        paymentUrl: "https://www.floractiveshop.com.br/",
        message: "Credenciais OAuth da Tray ainda não configuradas no .env — exibindo simulação com os IDs reais dos produtos.",
        trayOrderPayload: {
          Order: {
            customer_id: "AUTO_BY_CPF_CNPJ",
            status: "1",
            payment_method_id: payload.paymentMethod,
            shipment_value: frete.toFixed(2),
            partial_total: subtotal.toFixed(2),
            total: (subtotal + frete).toFixed(2),
            products_sold: payload.items.map((i) => ({
              product_id: i.trayProductId,
              quantity: String(i.quantity),
              price: i.unitPrice.toFixed(2),
              name: i.name
            }))
          }
        },
        errorDetail: err.message
      });
    } finally {
      els.submitOrderBtn.disabled = false;
      els.submitOrderBtn.textContent = "Gerar Pedido & Enviar para Tray";
    }
  }

  function showTrayResult(data) {
    state.lastOrderId = data.orderId || null;
    els.resultBox.classList.add("is-visible");
    els.resultBadge.textContent = data.simulated
      ? "Pré-visualização do Pedido Tray"
      : `Tray • ${data.status || "Pedido Criado"}`;
    els.resultTitle.textContent = `Pedido ${data.orderId ? "#" + data.orderId : ""}`;
    els.resultDesc.textContent =
      data.message ||
      "Pedido enviado para a Tray. Acesse o link abaixo para efetuar o pagamento e liberar a NF-e.";

    if (data.paymentUrl) {
      els.paymentLinkBtn.href = data.paymentUrl;
      els.paymentLinkBtn.textContent = "Ir para Checkout na Tray ↗";
      els.paymentLinkBtn.style.display = "inline-flex";
    } else {
      els.paymentLinkBtn.style.display = "none";
    }
    els.resultPre.textContent = JSON.stringify(data, null, 2);
  }

  async function checkNfeStatus() {
    if (!state.lastOrderId) return;
    try {
      const res = await fetch(`/api/tray/nota-fiscal/${encodeURIComponent(state.lastOrderId)}`);
      const data = await res.json();
      els.resultPre.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      els.resultPre.textContent = JSON.stringify({ error: err.message }, null, 2);
    }
  }

  // Event Listeners
  els.openBagBtn.addEventListener("click", openDrawer);
  els.closeBagBtn.addEventListener("click", closeDrawer);
  els.drawerBackdrop.addEventListener("click", closeDrawer);

  els.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderProducts();
  });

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
  });

  if (els.clearCadastroBtn) {
    els.clearCadastroBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY_CADASTRO);
      els.cadastroBanner.style.display = "none";
    });
  }

  els.submitOrderBtn.addEventListener("click", submitOrderToTray);
  els.checkNfeBtn.addEventListener("click", checkNfeStatus);
  els.syncTrayBtn.addEventListener("click", () => loadCatalogFromServer(true));

  // Inicialização
  loadSavedCadastro();
  loadSavedCart();
  renderCart();
  checkTrayStatus();
  loadCatalogFromServer(false);
})();
