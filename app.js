/* ==========================================================================
   Ferretería Sucre — Sistema de Ventas y Entregas
   Lógica de aplicación, micro-interacciones HCI y persistencia localStorage
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    PRODUCTS: "ferreteria_sucre_products_v1",
    SALES: "ferreteria_sucre_sales_v1",
    COUNTER: "ferreteria_sucre_counter_v1"
  };

  const INITIAL_PRODUCTS = [
    { id: "P-001", name: "Martillo de uña", category: "Herramienta manual", filterGroup: "manual", price: 65.0, stock: 14 },
    { id: "P-002", name: "Destornillador estrella", category: "Herramienta manual", filterGroup: "manual", price: 22.0, stock: 24 },
    { id: "P-003", name: 'Llave inglesa 10"', category: "Ajuste y plomería", filterGroup: "manual", price: 78.0, stock: 10 },
    { id: "P-004", name: "Cinta métrica 5m", category: "Medición", filterGroup: "medicion-seguridad", price: 35.0, stock: 18 },
    { id: "P-005", name: "Alicate universal", category: "Electricidad y corte", filterGroup: "manual", price: 48.0, stock: 16 },
    { id: "P-006", name: "Candado de bronce", category: "Cerrajería", filterGroup: "medicion-seguridad", price: 55.0, stock: 12 },
    { id: "P-007", name: 'Brocha 3"', category: "Pintura", filterGroup: "pintura-corte", price: 28.0, stock: 20 },
    { id: "P-008", name: "Serrucho carpintero", category: "Carpintería", filterGroup: "pintura-corte", price: 95.0, stock: 8 }
  ];

  // Íconos SVG minimalistas personalizados por herramienta
  const PRODUCT_ICONS = {
    "P-001":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M15 4l5 5-2 2-2-2-7 7-2-2 7-7-2-2 3-1z"/>' +
      '<path d="M3 21l6-6"/>' +
      '<path d="M13 3c2 0 4 1 5 3"/>' +
      "</svg>",
    "P-002":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M14.5 9.5L19 5l1-2-2 1-4.5 4.5"/>' +
      '<path d="M9.5 14.5l-5 5a1.5 1.5 0 0 1-2.1-2.1l5-5a2 2 0 0 1 2.8 0l-.7.7.7.7a2 2 0 0 1 0 2.8l-.7-.7z"/>' +
      '<line x1="11" y1="13" x2="15" y2="9"/>' +
      "</svg>",
    "P-003":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>' +
      "</svg>",
    "P-004":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="6" width="13" height="12" rx="4"/>' +
      '<circle cx="9.5" cy="12" r="2.2"/>' +
      '<path d="M16 15h5v-3"/>' +
      '<line x1="18" y1="15" x2="18" y2="13"/>' +
      "</svg>",
    "P-005":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8 3l2 6-2 3-3 9"/>' +
      '<path d="M16 3l-2 6 2 3 3 9"/>' +
      '<circle cx="12" cy="10" r="2"/>' +
      "</svg>",
    "P-006":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="5" y="11" width="14" height="10" rx="2"/>' +
      '<path d="M8 11V7a4 4 0 0 1 8 0v4"/>' +
      '<circle cx="12" cy="16" r="1.3"/>' +
      "</svg>",
    "P-007":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M7 3h10v6H7z"/>' +
      '<path d="M7 9l2 4h6l2-4"/>' +
      '<path d="M12 13v8"/>' +
      '<line x1="10" y1="3" x2="10" y2="6"/>' +
      '<line x1="14" y1="3" x2="14" y2="6"/>' +
      "</svg>",
    "P-008":
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 16l13-11 3 3-11 10-2-1-1 2-2-3z"/>' +
      '<path d="M6 19l-2 2"/>' +
      '<path d="M9 17l2 1 1-2"/>' +
      "</svg>"
  };

  // Estado principal de la aplicación
  const state = {
    products: [],
    salesHistory: [],
    saleCounter: 1,
    currentStep: 1,
    customerName: "",
    customerTouched: false,
    searchQuery: "",
    activeFilter: "all",
    catalogDraftQty: {},
    cart: [], // [{ productId, qty }]
    activeSaleNumber: null,
    payment: {
      cashReceived: "",
      confirmedPurchase: false,
      isPaid: false,
      change: 0
    },
    delivery: {
      preparedMap: {}, // { productId: boolean }
      confirmedDelivery: false,
      isDelivered: false,
      completedSale: null,
      stockChanges: []
    },
    receiptTimerId: null,
    drawerCloseTimerId: null,
    removingItemIds: {}
  };

  // Referencias al DOM
  const dom = {
    // Stepper y cabecera
    stepBtn1: document.getElementById("step-btn-1"),
    stepBtn2: document.getElementById("step-btn-2"),
    stepBtn3: document.getElementById("step-btn-3"),
    connectors: document.querySelectorAll(".stepper-connector"),
    statusRegion: document.getElementById("status-banner-region"),
    historyCountBadge: document.getElementById("history-count-badge"),

    // Pantallas
    screen1: document.getElementById("screen-1"),
    screen2: document.getElementById("screen-2"),
    screen3: document.getElementById("screen-3"),

    // Pantalla 1
    customerInput: document.getElementById("customer-name"),
    customerError: document.getElementById("customer-error"),
    productSearch: document.getElementById("product-search"),
    catalogFilterPills: document.getElementById("catalog-filter-pills"),
    catalogFeedback: document.getElementById("catalog-feedback"),
    catalogList: document.getElementById("catalog-list"),
    catalogEmpty: document.getElementById("catalog-empty"),
    noteDraftLabel: document.getElementById("note-draft-label"),
    btnClearNote: document.getElementById("btn-clear-note"),
    noteCustomerPreview: document.getElementById("note-customer-preview-name"),
    noteItemsContainer: document.getElementById("note-items-container"),
    noteEmptyState: document.getElementById("note-empty-state"),
    noteTotalUnits: document.getElementById("note-total-units"),
    noteGrandTotal: document.getElementById("note-grand-total"),
    screen1Hint: document.getElementById("screen-1-validation-hint"),
    btnGenerateNote: document.getElementById("btn-generate-note"),

    // Pantalla 2
    cashierTicketStamp: document.getElementById("cashier-ticket-stamp"),
    cashierStatusPill: document.getElementById("cashier-status-pill"),
    cashierSaleNumber: document.getElementById("cashier-sale-number"),
    cashierCustomerName: document.getElementById("cashier-customer-name"),
    cashierItemsTbody: document.getElementById("cashier-items-tbody"),
    cashierTotalAmount: document.getElementById("cashier-total-amount"),
    btnBackToSale: document.getElementById("btn-back-to-sale"),
    cashReceivedInput: document.getElementById("cash-received"),
    btnExactAmount: document.getElementById("btn-exact-amount"),
    quickCashBtns: document.querySelectorAll(".js-quick-cash"),
    changeDisplay: document.getElementById("change-display"),
    changeAmount: document.getElementById("change-amount"),
    changeHelper: document.getElementById("change-helper"),
    confirmPurchaseCheck: document.getElementById("confirm-purchase-check"),
    screen2Hint: document.getElementById("screen-2-validation-hint"),
    btnRegisterPayment: document.getElementById("btn-register-payment"),
    receiptOverlay: document.getElementById("receipt-issued-overlay"),
    overlaySaleNum: document.getElementById("overlay-sale-num"),
    overlayTotal: document.getElementById("overlay-total"),
    overlayChange: document.getElementById("overlay-change"),
    btnProceedWarehouse: document.getElementById("btn-proceed-warehouse"),

    // Pantalla 3
    deliveryPrepView: document.getElementById("delivery-prep-view"),
    deliverySuccessView: document.getElementById("delivery-success-view"),
    warehouseSaleNumber: document.getElementById("warehouse-sale-number"),
    warehouseCustomerName: document.getElementById("warehouse-customer-name"),
    warehousePrepProgress: document.getElementById("warehouse-prep-progress"),
    warehouseProgressBar: document.getElementById("warehouse-progress-bar"),
    warehouseChecklist: document.getElementById("warehouse-checklist"),
    summaryPreparedCount: document.getElementById("summary-prepared-count"),
    summaryDispatchUnits: document.getElementById("summary-total-dispatch-units"),
    summaryPaidTotal: document.getElementById("summary-paid-total"),
    confirmDeliveryCheck: document.getElementById("confirm-delivery-check"),
    screen3Hint: document.getElementById("screen-3-validation-hint"),
    btnRegisterDelivery: document.getElementById("btn-register-delivery"),

    // Vista 3B (Éxito)
    successMetaLine: document.getElementById("success-meta-line"),
    successSaleNumber: document.getElementById("success-sale-number"),
    successCustomerName: document.getElementById("success-customer-name"),
    successDatetime: document.getElementById("success-datetime"),
    successTotal: document.getElementById("success-total"),
    successStockTbody: document.getElementById("success-stock-tbody"),
    btnNewSale: document.getElementById("btn-new-sale"),

    // Drawer / Modal Historial y Stock
    btnOpenHistory: document.getElementById("btn-open-history"),
    historyModal: document.getElementById("history-modal"),
    btnCloseHistory: document.getElementById("btn-close-history"),
    btnCloseHistoryFooter: document.getElementById("btn-close-history-footer"),
    tabBtnHistory: document.getElementById("tab-btn-history"),
    tabBtnStock: document.getElementById("tab-btn-stock"),
    tabPanelHistory: document.getElementById("tab-panel-history"),
    tabPanelStock: document.getElementById("tab-panel-stock"),
    tabHistoryCount: document.getElementById("tab-history-count"),
    kpiTotalSales: document.getElementById("kpi-total-sales"),
    kpiTotalRevenue: document.getElementById("kpi-total-revenue"),
    historyList: document.getElementById("history-list"),
    historyEmpty: document.getElementById("history-empty"),
    modalStockTbody: document.getElementById("modal-stock-tbody"),
    btnRequestReset: document.getElementById("btn-request-reset"),
    resetConfirmGroup: document.getElementById("reset-confirm-group"),
    btnConfirmReset: document.getElementById("btn-confirm-reset"),
    btnCancelReset: document.getElementById("btn-cancel-reset")
  };

  /* ==========================================================================
     UTILIDADES DE FORMATO Y PERSISTENCIA
     ========================================================================== */
  function cloneInitialProducts() {
    return INITIAL_PRODUCTS.map((p) => ({ ...p }));
  }

  function getDefaultFilterGroup(productId) {
    const match = INITIAL_PRODUCTS.find((p) => p.id === productId);
    return match ? match.filterGroup : "manual";
  }

  function loadFromStorage() {
    try {
      const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.products = parsed.map((p) => ({
            ...p,
            filterGroup: p.filterGroup || getDefaultFilterGroup(p.id),
            price: Number(p.price) || 0,
            stock: Math.max(0, Math.floor(Number(p.stock) || 0))
          }));
        } else {
          state.products = cloneInitialProducts();
        }
      } else {
        state.products = cloneInitialProducts();
      }
    } catch (_err) {
      state.products = cloneInitialProducts();
    }

    try {
      const savedSales = localStorage.getItem(STORAGE_KEYS.SALES);
      state.salesHistory = savedSales ? JSON.parse(savedSales) : [];
      if (!Array.isArray(state.salesHistory)) {
        state.salesHistory = [];
      }
    } catch (_err) {
      state.salesHistory = [];
    }

    try {
      const savedCounter = localStorage.getItem(STORAGE_KEYS.COUNTER);
      const parsedCounter = parseInt(savedCounter, 10);
      state.saleCounter = Number.isInteger(parsedCounter) && parsedCounter > 0 ? parsedCounter : 1;
    } catch (_err) {
      state.saleCounter = 1;
    }

    state.products.forEach((p) => {
      state.catalogDraftQty[p.id] = 1;
    });
  }

  function saveProducts() {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(state.products));
    } catch (_err) {
      // Silencio si el almacenamiento está restringido
    }
  }

  function saveSalesHistory() {
    try {
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(state.salesHistory));
    } catch (_err) {
      // Silencio si el almacenamiento está restringido
    }
  }

  function saveSaleCounter() {
    try {
      localStorage.setItem(STORAGE_KEYS.COUNTER, String(state.saleCounter));
    } catch (_err) {
      // Silencio si el almacenamiento está restringido
    }
  }

  function formatBs(amount) {
    const safe = Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
    return "Bs " + safe.toFixed(2);
  }

  function roundMoney(amount) {
    return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
  }

  function formatSaleNumber(num) {
    return "VTA-" + String(num).padStart(4, "0");
  }

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getProductById(id) {
    return state.products.find((p) => p.id === id) || null;
  }

  function getProductIconSvg(id) {
    return PRODUCT_ICONS[id] || PRODUCT_ICONS["P-003"];
  }

  function getCartItem(productId) {
    return state.cart.find((item) => item.productId === productId) || null;
  }

  function getCartQty(productId) {
    const item = getCartItem(productId);
    return item ? item.qty : 0;
  }

  function getCartTotals() {
    let totalUnits = 0;
    let grandTotal = 0;

    state.cart.forEach((item) => {
      const product = getProductById(item.productId);
      if (product) {
        totalUnits += item.qty;
        grandTotal += product.price * item.qty;
      }
    });

    return {
      totalUnits,
      grandTotal: roundMoney(grandTotal)
    };
  }

  function getStockStatus(stock) {
    if (stock <= 0) {
      return { label: "Agotado", className: "is-empty" };
    }
    if (stock <= 5) {
      return { label: "Stock bajo", className: "is-low" };
    }
    return { label: "Disponible", className: "is-ok" };
  }

  /* ==========================================================================
     NOTIFICACIONES FLOTANTES (TOASTS CON BARRA DE CIERRE AUTOMÁTICO)
     ========================================================================== */
  function showStatusToast(message, type) {
    const toneClass = type === "success" ? "is-success" : type === "warning" ? "is-warning" : "is-info";
    const iconSvg =
      type === "success"
        ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
        : type === "warning"
          ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
          : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';

    // Limitar a máximo 3 toasts visibles simultáneos
    while (dom.statusRegion.children.length >= 3) {
      dom.statusRegion.removeChild(dom.statusRegion.firstElementChild);
    }

    const toast = document.createElement("div");
    toast.className = "toast-item " + toneClass;
    toast.innerHTML =
      '<span class="toast-icon">' +
      iconSvg +
      "</span>" +
      '<span class="toast-msg">' +
      escapeHtml(message) +
      "</span>" +
      '<button type="button" class="toast-close" aria-label="Cerrar notificación">' +
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
      "</button>" +
      '<span class="toast-progress" aria-hidden="true"></span>';

    let closed = false;
    function dismissToast() {
      if (closed) return;
      closed = true;
      toast.classList.add("is-leaving");
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 210);
    }

    toast.querySelector(".toast-close").addEventListener("click", dismissToast);
    dom.statusRegion.appendChild(toast);

    setTimeout(dismissToast, 3600);
  }

  function showCatalogFeedback(message) {
    if (!message) {
      dom.catalogFeedback.hidden = true;
      dom.catalogFeedback.textContent = "";
      return;
    }
    dom.catalogFeedback.textContent = message;
    dom.catalogFeedback.hidden = false;
  }

  function triggerMetricPulse() {
    [dom.noteTotalUnits, dom.noteGrandTotal].forEach((el) => {
      if (!el) return;
      el.classList.remove("is-pulsing");
      void el.offsetWidth;
      el.classList.add("is-pulsing");
    });
  }

  function flashProductCard(productId) {
    const card = dom.catalogList.querySelector('.product-card[data-product-id="' + productId + '"]');
    if (!card) return;
    card.classList.remove("is-flash");
    void card.offsetWidth;
    card.classList.add("is-flash");
  }

  /* ==========================================================================
     NAVEGACIÓN Y STEPPER ANIMADO (TRANSICIONES FLUIDAS ENTRE PANTALLAS)
     ========================================================================== */
  function goToStep(step, skipAnimation) {
    const prevStep = state.currentStep;
    state.currentStep = step;

    const screens = [dom.screen1, dom.screen2, dom.screen3];
    screens.forEach((sec, index) => {
      const targetStep = index + 1;
      sec.classList.remove("is-entering-forward", "is-entering-backward");
      sec.hidden = targetStep !== step;
    });

    const activeScreen = screens[step - 1];
    if (!skipAnimation && activeScreen) {
      const animClass = step >= prevStep ? "is-entering-forward" : "is-entering-backward";
      void activeScreen.offsetWidth;
      activeScreen.classList.add(animClass);
    }

    updateStepperUI();

    if (step === 1) {
      renderScreen1();
    } else if (step === 2) {
      renderScreen2();
    } else if (step === 3) {
      renderScreen3();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateStepperUI() {
    const step = state.currentStep;
    const isPaid = state.payment.isPaid;
    const isDelivered = state.delivery.isDelivered;

    const buttons = [dom.stepBtn1, dom.stepBtn2, dom.stepBtn3];
    buttons.forEach((btn, idx) => {
      const btnStep = idx + 1;
      btn.classList.remove("is-active", "is-completed");
      btn.removeAttribute("aria-current");

      if (btnStep === step && !isDelivered) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-current", "step");
      } else if (btnStep < step || (btnStep === 3 && isDelivered)) {
        btn.classList.add("is-completed");
      }
    });

    dom.stepBtn1.disabled = step === 3 || isPaid;
    dom.stepBtn2.disabled = step !== 2;
    dom.stepBtn3.disabled = step !== 3;

    // Llenado progresivo animado de los conectores
    if (dom.connectors.length >= 2) {
      dom.connectors[0].classList.toggle("is-done", step >= 2);
      dom.connectors[1].classList.toggle("is-done", step >= 3);
    }
  }

  /* ==========================================================================
     PANTALLA 1: REGISTRO DE NOTA DE VENTA (VENDEDOR)
     ========================================================================== */
  function renderScreen1() {
    dom.customerInput.value = state.customerName;
    dom.productSearch.value = state.searchQuery;
    updateFilterPillsUI();
    updateCustomerValidationUI();
    renderCatalog();
    renderNoteSummary();
    updateHistoryBadge();
  }

  function updateFilterPillsUI() {
    const pills = dom.catalogFilterPills.querySelectorAll(".filter-pill");
    pills.forEach((pill) => {
      const isActive = pill.getAttribute("data-filter") === state.activeFilter;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-pressed", String(isActive));
    });
  }

  function updateCustomerValidationUI() {
    const trimmed = state.customerName.trim();
    const showErr = state.customerTouched && trimmed.length === 0;

    dom.customerError.hidden = !showErr;
    dom.customerInput.classList.toggle("is-invalid", showErr);

    if (trimmed.length > 0) {
      dom.noteCustomerPreview.textContent = trimmed;
      dom.noteCustomerPreview.classList.remove("is-muted");
    } else {
      dom.noteCustomerPreview.textContent = "Sin especificar";
      dom.noteCustomerPreview.classList.add("is-muted");
    }

    dom.noteDraftLabel.textContent = state.activeSaleNumber
      ? "Editando nota " + state.activeSaleNumber
      : "Borrador actual";
  }

  function renderCatalog() {
    const query = normalizeText(state.searchQuery.trim());
    const activeFilter = state.activeFilter;

    const filtered = state.products.filter((p) => {
      const matchesFilter = activeFilter === "all" || p.filterGroup === activeFilter;
      if (!matchesFilter) return false;
      if (!query) return true;
      return (
        normalizeText(p.name).includes(query) ||
        normalizeText(p.id).includes(query) ||
        normalizeText(p.category).includes(query)
      );
    });

    if (filtered.length === 0) {
      dom.catalogList.innerHTML = "";
      dom.catalogEmpty.hidden = false;
      return;
    }

    dom.catalogEmpty.hidden = true;
    const html = filtered
      .map((product) => {
        const inCart = getCartQty(product.id);
        const remaining = Math.max(0, product.stock - inCart);
        const stockInfo = getStockStatus(product.stock);
        const draftQty = Math.min(
          Math.max(1, Number(state.catalogDraftQty[product.id]) || 1),
          Math.max(1, remaining)
        );
        state.catalogDraftQty[product.id] = draftQty;

        const isUnavailable = remaining <= 0;
        const buttonLabel =
          product.stock <= 0
            ? "Sin existencias"
            : remaining <= 0
              ? "Stock en nota"
              : "Agregar";

        return (
          '<article class="product-card ' +
          (product.stock <= 0 ? "is-out" : "") +
          '" role="listitem" data-product-id="' +
          escapeHtml(product.id) +
          '">' +
          '  <div class="product-top">' +
          '    <div class="product-title-group">' +
          '      <div class="product-icon-box">' +
          getProductIconSvg(product.id) +
          "      </div>" +
          "      <div>" +
          '        <span class="product-code">' +
          escapeHtml(product.id) +
          " &middot; " +
          escapeHtml(product.category) +
          "</span>" +
          '        <h3 class="product-name">' +
          escapeHtml(product.name) +
          "</h3>" +
          "      </div>" +
          "    </div>" +
          '    <div class="product-price">' +
          formatBs(product.price) +
          "</div>" +
          "  </div>" +
          '  <div class="product-stock-row">' +
          '    <span class="stock-badge ' +
          stockInfo.className +
          '">Stock: ' +
          product.stock +
          " unid. (" +
          stockInfo.label +
          ")</span>" +
          (inCart > 0
            ? '<span class="in-note-tag">En nota: ' + inCart + " unid.</span>"
            : "") +
          "  </div>" +
          '  <div class="product-actions">' +
          '    <div class="qty-stepper">' +
          '      <button type="button" class="qty-btn js-cat-dec" data-id="' +
          escapeHtml(product.id) +
          '" aria-label="Disminuir cantidad de ' +
          escapeHtml(product.name) +
          '" ' +
          (isUnavailable || draftQty <= 1 ? "disabled" : "") +
          ">-</button>" +
          '      <input type="number" class="qty-input js-cat-qty" data-id="' +
          escapeHtml(product.id) +
          '" value="' +
          (isUnavailable ? 0 : draftQty) +
          '" min="1" max="' +
          remaining +
          '" step="1" aria-label="Cantidad a agregar de ' +
          escapeHtml(product.name) +
          '" ' +
          (isUnavailable ? "disabled" : "") +
          ">" +
          '      <button type="button" class="qty-btn js-cat-inc" data-id="' +
          escapeHtml(product.id) +
          '" aria-label="Aumentar cantidad de ' +
          escapeHtml(product.name) +
          '" ' +
          (isUnavailable || draftQty >= remaining ? "disabled" : "") +
          ">+</button>" +
          "    </div>" +
          '    <button type="button" class="btn-add-item js-cat-add" data-id="' +
          escapeHtml(product.id) +
          '" ' +
          (isUnavailable ? "disabled" : "") +
          ">" +
          buttonLabel +
          "</button>" +
          "  </div>" +
          "</article>"
        );
      })
      .join("");

    dom.catalogList.innerHTML = html;
  }

  function renderNoteSummary(newlyAddedId) {
    const hasItems = state.cart.length > 0;
    dom.noteEmptyState.hidden = hasItems;
    dom.btnClearNote.hidden = !hasItems;

    if (!hasItems) {
      dom.noteItemsContainer.innerHTML = "";
    } else {
      const itemsHtml = state.cart
        .map((item) => {
          const product = getProductById(item.productId);
          if (!product) return "";
          const subtotal = roundMoney(product.price * item.qty);
          const enterClass = newlyAddedId && newlyAddedId === product.id ? " is-entering" : "";

          return (
            '<div class="note-item-row' +
            enterClass +
            '" data-id="' +
            escapeHtml(product.id) +
            '">' +
            '  <div class="note-item-head">' +
            "    <div>" +
            '      <div class="note-item-name">' +
            escapeHtml(product.name) +
            "</div>" +
            '      <div class="note-item-unit">' +
            formatBs(product.price) +
            " c/u &middot; Máx. " +
            product.stock +
            " unid.</div>" +
            "    </div>" +
            '    <button type="button" class="btn-remove-item js-note-remove" data-id="' +
            escapeHtml(product.id) +
            '" aria-label="Quitar ' +
            escapeHtml(product.name) +
            ' de la nota">' +
            '      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '        <polyline points="3 6 5 6 21 6"/>' +
            '        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>' +
            '        <path d="M10 11v6"/>' +
            '        <path d="M14 11v6"/>' +
            "      </svg>" +
            "    </button>" +
            "  </div>" +
            '  <div class="note-item-controls">' +
            '    <div class="qty-stepper">' +
            '      <button type="button" class="qty-btn js-note-dec" data-id="' +
            escapeHtml(product.id) +
            '" aria-label="Reducir unidades de ' +
            escapeHtml(product.name) +
            '" ' +
            (item.qty <= 1 ? "disabled" : "") +
            ">-</button>" +
            '      <input type="number" class="qty-input js-note-qty" data-id="' +
            escapeHtml(product.id) +
            '" value="' +
            item.qty +
            '" min="1" max="' +
            product.stock +
            '" step="1" aria-label="Unidades en nota de ' +
            escapeHtml(product.name) +
            '">' +
            '      <button type="button" class="qty-btn js-note-inc" data-id="' +
            escapeHtml(product.id) +
            '" aria-label="Aumentar unidades de ' +
            escapeHtml(product.name) +
            '" ' +
            (item.qty >= product.stock ? "disabled" : "") +
            ">+</button>" +
            "    </div>" +
            '    <div class="note-item-subtotal">' +
            formatBs(subtotal) +
            "</div>" +
            "  </div>" +
            "</div>"
          );
        })
        .join("");

      dom.noteItemsContainer.innerHTML = itemsHtml;
    }

    const totals = getCartTotals();
    dom.noteTotalUnits.textContent = totals.totalUnits + " unid.";
    dom.noteGrandTotal.textContent = formatBs(totals.grandTotal);

    const hasCustomer = state.customerName.trim().length > 0;
    const canGenerate = hasCustomer && hasItems;
    dom.btnGenerateNote.disabled = !canGenerate;

    if (!hasCustomer && !hasItems) {
      dom.screen1Hint.textContent = "Complete el nombre del cliente y agregue al menos un artículo para continuar.";
      dom.screen1Hint.classList.remove("is-ready");
    } else if (!hasCustomer) {
      dom.screen1Hint.textContent = "Falta ingresar el nombre obligatorio del cliente.";
      dom.screen1Hint.classList.remove("is-ready");
    } else if (!hasItems) {
      dom.screen1Hint.textContent = "Agregue al menos un artículo del catálogo a la nota de venta.";
      dom.screen1Hint.classList.remove("is-ready");
    } else {
      dom.screen1Hint.textContent = "Datos completos. Puede generar la nota de venta y pasar a Caja.";
      dom.screen1Hint.classList.add("is-ready");
    }
  }

  function addProductToNote(productId, qtyToAdd) {
    const product = getProductById(productId);
    if (!product || product.stock <= 0) {
      showCatalogFeedback("El producto seleccionado no tiene existencias disponibles.");
      return;
    }

    const currentInCart = getCartQty(productId);
    const remaining = product.stock - currentInCart;

    if (remaining <= 0) {
      showCatalogFeedback('Ya agregó el stock máximo disponible de "' + product.name + '".');
      return;
    }

    let validQty = Math.floor(Number(qtyToAdd));
    if (!Number.isInteger(validQty) || validQty < 1) {
      showCatalogFeedback("Ingrese una cantidad entera positiva mayor a cero.");
      return;
    }

    if (validQty > remaining) {
      validQty = remaining;
      showCatalogFeedback(
        'Cantidad ajustada a ' + remaining + ' unid. disponibles para "' + product.name + '".'
      );
    } else {
      showCatalogFeedback("");
    }

    const existing = getCartItem(productId);
    const isBrandNew = !existing;

    if (existing) {
      existing.qty += validQty;
    } else {
      state.cart.push({ productId, qty: validQty });
    }

    state.catalogDraftQty[productId] = 1;
    renderCatalog();
    flashProductCard(productId);
    renderNoteSummary(isBrandNew ? productId : null);
    triggerMetricPulse();
    showStatusToast("Artículo agregado a la nota: " + validQty + " unid. de " + product.name + ".", "info");
  }

  function setNoteItemQty(productId, rawQty) {
    const product = getProductById(productId);
    const item = getCartItem(productId);
    if (!product || !item) return;

    let parsed = Math.floor(Number(rawQty));
    if (!Number.isFinite(parsed) || parsed < 1) {
      parsed = 1;
      showCatalogFeedback("La cantidad mínima por artículo es 1 unidad entera.");
    } else if (parsed > product.stock) {
      parsed = product.stock;
      showCatalogFeedback(
        'No puede superar el stock disponible (' + product.stock + ' unid.) de "' + product.name + '".'
      );
    } else {
      showCatalogFeedback("");
    }

    item.qty = parsed;
    renderCatalog();
    renderNoteSummary();
    triggerMetricPulse();
  }

  function removeNoteItem(productId) {
    if (state.removingItemIds[productId]) return;
    const row = dom.noteItemsContainer.querySelector('.note-item-row[data-id="' + productId + '"]');

    const finalizeRemove = () => {
      delete state.removingItemIds[productId];
      state.cart = state.cart.filter((item) => item.productId !== productId);
      showCatalogFeedback("");
      renderCatalog();
      renderNoteSummary();
      triggerMetricPulse();
    };

    if (row) {
      state.removingItemIds[productId] = true;
      row.classList.add("is-leaving");
      setTimeout(finalizeRemove, 195);
    } else {
      finalizeRemove();
    }
  }

  /* ==========================================================================
     PANTALLA 2: COBRO Y COMPROBANTE (CAJERA)
     ========================================================================== */
  function renderScreen2() {
    const totals = getCartTotals();

    dom.cashierSaleNumber.textContent = state.activeSaleNumber || formatSaleNumber(state.saleCounter);
    dom.cashierCustomerName.textContent = state.customerName.trim();
    dom.cashierTotalAmount.textContent = formatBs(totals.grandTotal);

    // Estado visual del sello del ticket
    dom.cashierTicketStamp.classList.remove("is-paid", "is-pending", "is-stamping");
    if (state.payment.isPaid) {
      dom.cashierTicketStamp.textContent = "PAGADO";
      dom.cashierTicketStamp.classList.add("is-paid");
      dom.cashierStatusPill.textContent = "Pagado en Caja";
      dom.cashierStatusPill.className = "status-pill status-pill-paid";
    } else {
      dom.cashierTicketStamp.textContent = "POR COBRAR";
      dom.cashierTicketStamp.classList.add("is-pending");
      dom.cashierStatusPill.textContent = "Pendiente de cobro";
      dom.cashierStatusPill.className = "status-pill status-pill-pending";
    }

    const rowsHtml = state.cart
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return "";
        const subtotal = roundMoney(product.price * item.qty);
        return (
          "<tr>" +
          "<td><strong>" +
          escapeHtml(product.name) +
          '</strong><br><span class="product-code">' +
          escapeHtml(product.id) +
          "</span></td>" +
          '<td class="text-center">' +
          item.qty +
          " unid.</td>" +
          '<td class="text-right mono-code">' +
          formatBs(product.price) +
          "</td>" +
          '<td class="text-right mono-code"><strong>' +
          formatBs(subtotal) +
          "</strong></td>" +
          "</tr>"
        );
      })
      .join("");

    dom.cashierItemsTbody.innerHTML = rowsHtml;
    dom.cashReceivedInput.value = state.payment.cashReceived;
    dom.confirmPurchaseCheck.checked = state.payment.confirmedPurchase;
    dom.receiptOverlay.hidden = true;

    updatePaymentValidationUI();
  }

  function updatePaymentValidationUI() {
    const totals = getCartTotals();
    const total = totals.grandTotal;
    const rawValue = String(state.payment.cashReceived).trim();
    const received = rawValue === "" ? NaN : Number(rawValue);

    dom.changeDisplay.classList.remove("is-valid", "is-error", "is-neutral");

    let amountValid = false;
    let change = 0;

    if (rawValue === "" || Number.isNaN(received) || received <= 0) {
      dom.changeDisplay.classList.add("is-neutral");
      dom.changeAmount.textContent = "Bs 0.00";
      dom.changeHelper.textContent = "Ingrese el efectivo recibido del cliente.";
    } else if (received < total) {
      const missing = roundMoney(total - received);
      dom.changeDisplay.classList.add("is-error");
      dom.changeAmount.textContent = "Bs 0.00";
      dom.changeHelper.textContent = "Monto insuficiente. Faltan " + formatBs(missing) + " para cubrir el total.";
    } else {
      change = roundMoney(received - total);
      amountValid = true;
      dom.changeDisplay.classList.add("is-valid");
      dom.changeAmount.textContent = formatBs(change);
      dom.changeHelper.textContent =
        change === 0 ? "Pago exacto sin cambio." : "Entregar cambio exacto al cliente.";
    }

    state.payment.change = change;
    const confirmed = Boolean(state.payment.confirmedPurchase);
    const canRegister = amountValid && confirmed;

    dom.btnRegisterPayment.disabled = !canRegister;

    if (!amountValid && !confirmed) {
      dom.screen2Hint.textContent = "Ingrese un monto mayor o igual al total y marque la confirmación del cliente.";
      dom.screen2Hint.classList.remove("is-ready");
    } else if (!amountValid) {
      dom.screen2Hint.textContent = "El monto recibido debe ser mayor o igual al total a pagar.";
      dom.screen2Hint.classList.remove("is-ready");
    } else if (!confirmed) {
      dom.screen2Hint.textContent = 'Marque la casilla "El cliente confirma la compra" para continuar.';
      dom.screen2Hint.classList.remove("is-ready");
    } else {
      dom.screen2Hint.textContent = "Pago validado. Puede emitir el comprobante a Depósito.";
      dom.screen2Hint.classList.add("is-ready");
    }
  }

  function handleRegisterPayment() {
    if (dom.btnRegisterPayment.disabled) return;

    const totals = getCartTotals();
    state.payment.isPaid = true;

    // Estampar sello PAGADO también en la boleta de Pantalla 2
    dom.cashierTicketStamp.textContent = "PAGADO";
    dom.cashierTicketStamp.classList.remove("is-pending");
    dom.cashierTicketStamp.classList.add("is-paid", "is-stamping");
    dom.cashierStatusPill.textContent = "Pagado en Caja";
    dom.cashierStatusPill.className = "status-pill status-pill-paid";

    // Mostrar brevemente el comprobante emitido con sello animado antes de pasar a Pantalla 3
    dom.overlaySaleNum.textContent = state.activeSaleNumber;
    dom.overlayTotal.textContent = formatBs(totals.grandTotal);
    dom.overlayChange.textContent = formatBs(state.payment.change);
    dom.receiptOverlay.hidden = false;
    dom.btnProceedWarehouse.focus();

    showStatusToast("Pago registrado con éxito. Comprobante " + state.activeSaleNumber + " emitido.", "success");

    // Inicializar estado de preparación para Pantalla 3
    state.delivery.preparedMap = {};
    state.cart.forEach((item) => {
      state.delivery.preparedMap[item.productId] = false;
    });
    state.delivery.confirmedDelivery = false;
    state.delivery.isDelivered = false;

    if (state.receiptTimerId) {
      clearTimeout(state.receiptTimerId);
    }
    state.receiptTimerId = setTimeout(() => {
      proceedToWarehouse();
    }, 1900);
  }

  function proceedToWarehouse() {
    if (state.receiptTimerId) {
      clearTimeout(state.receiptTimerId);
      state.receiptTimerId = null;
    }
    dom.receiptOverlay.hidden = true;
    goToStep(3);
  }

  /* ==========================================================================
     PANTALLA 3: PREPARACIÓN Y ENTREGA (ENCARGADO DE DEPÓSITO)
     ========================================================================== */
  function renderScreen3() {
    if (state.delivery.isDelivered && state.delivery.completedSale) {
      dom.deliveryPrepView.hidden = true;
      dom.deliverySuccessView.hidden = false;
      renderDeliverySuccessView();
      return;
    }

    dom.deliveryPrepView.hidden = false;
    dom.deliverySuccessView.hidden = true;

    const totals = getCartTotals();
    dom.warehouseSaleNumber.textContent = state.activeSaleNumber;
    dom.warehouseCustomerName.textContent = state.customerName.trim();
    dom.summaryDispatchUnits.textContent = totals.totalUnits + " unid.";
    dom.summaryPaidTotal.textContent = formatBs(totals.grandTotal);
    dom.confirmDeliveryCheck.checked = state.delivery.confirmedDelivery;

    renderWarehouseChecklist();
    updateWarehouseValidationUI();
  }

  function renderWarehouseChecklist() {
    const html = state.cart
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return "";
        const checked = Boolean(state.delivery.preparedMap[product.id]);
        const inputId = "prep-check-" + product.id;

        return (
          '<label class="checklist-row ' +
          (checked ? "is-checked" : "") +
          '" for="' +
          escapeHtml(inputId) +
          '">' +
          '  <input type="checkbox" id="' +
          escapeHtml(inputId) +
          '" class="checkbox-input js-prep-check" data-id="' +
          escapeHtml(product.id) +
          '" ' +
          (checked ? "checked" : "") +
          ">" +
          '  <span class="checkbox-custom" aria-hidden="true"></span>' +
          '  <span class="checklist-row-body">' +
          "    <span>" +
          '      <span class="checklist-item-title">' +
          escapeHtml(product.name) +
          "</span>" +
          '      <span class="product-code">' +
          escapeHtml(product.id) +
          "</span>" +
          "    </span>" +
          '    <span class="checklist-item-qty">' +
          item.qty +
          " unid.</span>" +
          "  </span>" +
          "</label>"
        );
      })
      .join("");

    dom.warehouseChecklist.innerHTML = html;
  }

  function updateWarehouseValidationUI() {
    const totalItems = state.cart.length;
    const preparedCount = state.cart.filter((item) => Boolean(state.delivery.preparedMap[item.productId])).length;
    const percent = totalItems > 0 ? Math.round((preparedCount / totalItems) * 100) : 0;

    dom.warehousePrepProgress.textContent =
      "Preparado: " + preparedCount + " de " + totalItems + " artículos";
    dom.warehouseProgressBar.style.width = percent + "%";
    dom.summaryPreparedCount.textContent = preparedCount + " / " + totalItems;

    const allPrepared = totalItems > 0 && preparedCount === totalItems;
    const deliveryConfirmed = Boolean(state.delivery.confirmedDelivery);
    const canFinish = allPrepared && deliveryConfirmed;

    dom.btnRegisterDelivery.disabled = !canFinish;

    if (!allPrepared && !deliveryConfirmed) {
      dom.screen3Hint.textContent =
        "Faltan " + (totalItems - preparedCount) + " artículo(s) por preparar y confirmar la entrega al cliente.";
      dom.screen3Hint.classList.remove("is-ready");
    } else if (!allPrepared) {
      dom.screen3Hint.textContent =
        "Faltan " + (totalItems - preparedCount) + " artículo(s) por marcar como preparados.";
      dom.screen3Hint.classList.remove("is-ready");
    } else if (!deliveryConfirmed) {
      dom.screen3Hint.textContent = "Todos los artículos listos. Confirme la entrega al cliente para registrar salida.";
      dom.screen3Hint.classList.remove("is-ready");
    } else {
      dom.screen3Hint.textContent = "Todo verificado. Puede registrar la salida y descontar el stock.";
      dom.screen3Hint.classList.add("is-ready");
    }
  }

  function handleRegisterDelivery() {
    if (dom.btnRegisterDelivery.disabled) return;

    const totals = getCartTotals();
    const now = new Date();
    const dateFormatted = now.toLocaleString("es-BO", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });

    const saleItems = [];
    const stockChanges = [];

    // 1. Descontar automáticamente las cantidades entregadas del stock
    state.cart.forEach((item) => {
      const product = getProductById(item.productId);
      if (!product) return;

      const prevStock = product.stock;
      const newStock = Math.max(0, prevStock - item.qty);
      product.stock = newStock;

      const subtotal = roundMoney(product.price * item.qty);
      saleItems.push({
        id: product.id,
        name: product.name,
        price: product.price,
        qty: item.qty,
        subtotal
      });

      stockChanges.push({
        id: product.id,
        name: product.name,
        prevStock,
        deducted: item.qty,
        newStock
      });
    });

    // 2. Guardar la venta completada en el historial y persistir en localStorage
    const completedSale = {
      saleNumber: state.activeSaleNumber,
      customerName: state.customerName.trim(),
      dateISO: now.toISOString(),
      dateFormatted,
      items: saleItems,
      total: totals.grandTotal,
      cashReceived: roundMoney(Number(state.payment.cashReceived)),
      change: state.payment.change,
      status: "Entregada"
    };

    state.salesHistory.unshift(completedSale);
    state.saleCounter += 1;

    saveProducts();
    saveSalesHistory();
    saveSaleCounter();

    state.delivery.isDelivered = true;
    state.delivery.completedSale = completedSale;
    state.delivery.stockChanges = stockChanges;

    updateStepperUI();
    updateHistoryBadge();
    renderScreen3();

    showStatusToast(
      "Existencias actualizadas. Venta " + completedSale.saleNumber + " entregada.",
      "success"
    );
  }

  function renderDeliverySuccessView() {
    const sale = state.delivery.completedSale;
    if (!sale) return;

    dom.successMetaLine.textContent =
      "Venta " + sale.saleNumber + " completada y almacenada en el historial.";
    dom.successSaleNumber.textContent = sale.saleNumber;
    dom.successCustomerName.textContent = sale.customerName;
    dom.successDatetime.textContent = sale.dateFormatted;
    dom.successTotal.textContent = formatBs(sale.total);

    const rowsHtml = state.delivery.stockChanges
      .map((chg) => {
        const badge = getStockStatus(chg.newStock);
        return (
          '<tr class="stock-deduct-row">' +
          "<td><strong>" +
          escapeHtml(chg.name) +
          '</strong> <span class="product-code">(' +
          escapeHtml(chg.id) +
          ")</span></td>" +
          '<td class="text-center"><span class="stock-change-pill">Stock: ' +
          chg.prevStock +
          " &rarr; " +
          chg.newStock +
          "</span></td>" +
          '<td class="text-center"><strong>' +
          chg.newStock +
          ' unid.</strong> <span class="stock-badge ' +
          badge.className +
          '">' +
          badge.label +
          "</span></td>" +
          "</tr>"
        );
      })
      .join("");

    dom.successStockTbody.innerHTML = rowsHtml;
  }

  function startNewSale() {
    state.customerName = "";
    state.customerTouched = false;
    state.searchQuery = "";
    state.activeFilter = "all";
    state.cart = [];
    state.activeSaleNumber = null;
    state.payment = {
      cashReceived: "",
      confirmedPurchase: false,
      isPaid: false,
      change: 0
    };
    state.delivery = {
      preparedMap: {},
      confirmedDelivery: false,
      isDelivered: false,
      completedSale: null,
      stockChanges: []
    };

    state.products.forEach((p) => {
      state.catalogDraftQty[p.id] = 1;
    });

    showCatalogFeedback("");
    goToStep(1);
    showStatusToast("Nueva venta iniciada con el inventario actualizado.", "info");
  }

  /* ==========================================================================
     PANEL DESLIZABLE (DRAWER / MODAL): HISTORIAL DE VENTAS Y STOCK ACTUAL
     ========================================================================== */
  function updateHistoryBadge() {
    const count = state.salesHistory.length;
    dom.historyCountBadge.textContent = String(count);
    dom.tabHistoryCount.textContent = String(count);
  }

  function openHistoryModal() {
    if (state.drawerCloseTimerId) {
      clearTimeout(state.drawerCloseTimerId);
      state.drawerCloseTimerId = null;
    }
    renderHistoryModal();
    dom.resetConfirmGroup.hidden = true;
    dom.btnRequestReset.hidden = false;
    dom.historyModal.hidden = false;
    void dom.historyModal.offsetWidth;
    dom.historyModal.classList.add("is-open");
    dom.btnCloseHistory.focus();
  }

  function closeHistoryModal() {
    dom.historyModal.classList.remove("is-open");
    if (state.drawerCloseTimerId) {
      clearTimeout(state.drawerCloseTimerId);
    }
    state.drawerCloseTimerId = setTimeout(() => {
      dom.historyModal.hidden = true;
      state.drawerCloseTimerId = null;
      dom.btnOpenHistory.focus();
    }, 260);
  }

  function switchModalTab(tabName) {
    const isHistory = tabName === "history";
    dom.tabBtnHistory.classList.toggle("is-active", isHistory);
    dom.tabBtnHistory.setAttribute("aria-selected", String(isHistory));
    dom.tabPanelHistory.hidden = !isHistory;

    dom.tabBtnStock.classList.toggle("is-active", !isHistory);
    dom.tabBtnStock.setAttribute("aria-selected", String(!isHistory));
    dom.tabPanelStock.hidden = isHistory;
  }

  function renderHistoryModal() {
    updateHistoryBadge();

    const totalSales = state.salesHistory.length;
    const totalRevenue = state.salesHistory.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
    dom.kpiTotalSales.textContent = String(totalSales);
    dom.kpiTotalRevenue.textContent = formatBs(totalRevenue);

    if (totalSales === 0) {
      dom.historyList.innerHTML = "";
      dom.historyEmpty.hidden = false;
    } else {
      dom.historyEmpty.hidden = true;
      dom.historyList.innerHTML = state.salesHistory
        .map((sale) => {
          const itemsList = (sale.items || [])
            .map(
              (it) =>
                "<li>" +
                it.qty +
                " unid. &times; " +
                escapeHtml(it.name) +
                " (" +
                formatBs(it.subtotal) +
                ")</li>"
            )
            .join("");

          return (
            '<article class="history-card">' +
            '  <div class="history-card-top">' +
            '    <div><strong class="mono-code">' +
            escapeHtml(sale.saleNumber) +
            "</strong> &mdash; " +
            escapeHtml(sale.customerName) +
            "</div>" +
            '    <div><span class="status-pill status-pill-delivered">' +
            escapeHtml(sale.status || "Entregada") +
            '</span> <strong class="mono-code">' +
            formatBs(sale.total) +
            "</strong></div>" +
            "  </div>" +
            '  <div class="history-card-meta">' +
            "    <span>Fecha: " +
            escapeHtml(sale.dateFormatted) +
            "</span>" +
            "    <span>Efectivo: " +
            formatBs(sale.cashReceived) +
            "</span>" +
            "    <span>Cambio: " +
            formatBs(sale.change) +
            "</span>" +
            "  </div>" +
            '  <ul class="history-items-summary">' +
            itemsList +
            "</ul>" +
            "</article>"
          );
        })
        .join("");
    }

    dom.modalStockTbody.innerHTML = state.products
      .map((p) => {
        const badge = getStockStatus(p.stock);
        return (
          "<tr>" +
          '<td><strong class="mono-code">' +
          escapeHtml(p.id) +
          "</strong></td>" +
          "<td>" +
          escapeHtml(p.name) +
          "</td>" +
          '<td class="text-right mono-code">' +
          formatBs(p.price) +
          "</td>" +
          '<td class="text-center"><strong>' +
          p.stock +
          " unid.</strong></td>" +
          '<td class="text-center"><span class="stock-badge ' +
          badge.className +
          '">' +
          badge.label +
          "</span></td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function resetDemoData() {
    state.products = cloneInitialProducts();
    state.salesHistory = [];
    state.saleCounter = 1;

    saveProducts();
    saveSalesHistory();
    saveSaleCounter();

    state.customerName = "";
    state.customerTouched = false;
    state.searchQuery = "";
    state.activeFilter = "all";
    state.cart = [];
    state.activeSaleNumber = null;
    state.payment = {
      cashReceived: "",
      confirmedPurchase: false,
      isPaid: false,
      change: 0
    };
    state.delivery = {
      preparedMap: {},
      confirmedDelivery: false,
      isDelivered: false,
      completedSale: null,
      stockChanges: []
    };

    state.products.forEach((p) => {
      state.catalogDraftQty[p.id] = 1;
    });

    renderHistoryModal();
    goToStep(1);
    closeHistoryModal();
    showStatusToast("Datos de prueba restablecidos correctamente.", "info");
  }

  /* ==========================================================================
     EVENTOS DE USUARIO
     ========================================================================== */
  function bindEvents() {
    // Stepper: permitir regresar al paso 1 desde paso 2 antes del pago
    dom.stepBtn1.addEventListener("click", () => {
      if (state.currentStep === 2 && !state.payment.isPaid) {
        goToStep(1);
      }
    });

    // Pantalla 1: Cliente, buscador y filtros rápidos
    dom.customerInput.addEventListener("input", (e) => {
      state.customerName = e.target.value;
      updateCustomerValidationUI();
      renderNoteSummary();
    });

    dom.customerInput.addEventListener("blur", () => {
      state.customerTouched = true;
      updateCustomerValidationUI();
    });

    dom.productSearch.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    dom.catalogFilterPills.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      const filterValue = btn.getAttribute("data-filter");
      if (!filterValue || filterValue === state.activeFilter) return;
      state.activeFilter = filterValue;
      updateFilterPillsUI();
      renderCatalog();
    });

    // Delegación en el catálogo de productos
    dom.catalogList.addEventListener("click", (e) => {
      const target = e.target.closest("button");
      if (!target) return;

      const productId = target.getAttribute("data-id");
      if (!productId) return;

      const product = getProductById(productId);
      if (!product) return;

      const remaining = Math.max(0, product.stock - getCartQty(productId));

      if (target.classList.contains("js-cat-dec")) {
        const current = Number(state.catalogDraftQty[productId]) || 1;
        state.catalogDraftQty[productId] = Math.max(1, current - 1);
        showCatalogFeedback("");
        renderCatalog();
      } else if (target.classList.contains("js-cat-inc")) {
        const current = Number(state.catalogDraftQty[productId]) || 1;
        state.catalogDraftQty[productId] = Math.min(remaining, current + 1);
        showCatalogFeedback("");
        renderCatalog();
        flashProductCard(productId);
      } else if (target.classList.contains("js-cat-add")) {
        const card = target.closest(".product-card");
        const qtyInput = card ? card.querySelector(".js-cat-qty") : null;
        const qtyToAdd = qtyInput ? qtyInput.value : (state.catalogDraftQty[productId] || 1);
        addProductToNote(productId, qtyToAdd);
      }
    });

    dom.catalogList.addEventListener("keydown", (e) => {
      if (e.target.classList.contains("js-cat-qty") && ["e", "E", "+", "-", ".", ","].includes(e.key)) {
        e.preventDefault();
      }
    });

    dom.catalogList.addEventListener("change", (e) => {
      const input = e.target;
      if (!input.classList.contains("js-cat-qty")) return;

      const productId = input.getAttribute("data-id");
      const product = getProductById(productId);
      if (!product) return;

      const remaining = Math.max(0, product.stock - getCartQty(productId));
      let val = Math.floor(Number(input.value));

      if (!Number.isFinite(val) || val < 1) {
        val = 1;
        showCatalogFeedback("La cantidad debe ser un número entero positivo (mínimo 1).");
      } else if (val > remaining) {
        val = remaining;
        showCatalogFeedback(
          'Cantidad ajustada al máximo disponible (' + remaining + ' unid.) para "' + product.name + '".'
        );
      } else {
        showCatalogFeedback("");
      }

      state.catalogDraftQty[productId] = val;
      renderCatalog();
    });

    // Delegación en la lista de la nota de venta
    dom.noteItemsContainer.addEventListener("click", (e) => {
      const target = e.target.closest("button");
      if (!target) return;

      const productId = target.getAttribute("data-id");
      const item = getCartItem(productId);
      if (!item) return;

      if (target.classList.contains("js-note-dec")) {
        setNoteItemQty(productId, item.qty - 1);
      } else if (target.classList.contains("js-note-inc")) {
        setNoteItemQty(productId, item.qty + 1);
      } else if (target.classList.contains("js-note-remove")) {
        removeNoteItem(productId);
      }
    });

    dom.noteItemsContainer.addEventListener("keydown", (e) => {
      if (e.target.classList.contains("js-note-qty") && ["e", "E", "+", "-", ".", ","].includes(e.key)) {
        e.preventDefault();
      }
    });

    dom.noteItemsContainer.addEventListener("change", (e) => {
      const input = e.target;
      if (!input.classList.contains("js-note-qty")) return;
      const productId = input.getAttribute("data-id");
      setNoteItemQty(productId, input.value);
    });

    dom.btnClearNote.addEventListener("click", () => {
      state.cart = [];
      showCatalogFeedback("");
      renderCatalog();
      renderNoteSummary();
      triggerMetricPulse();
    });

    // Pasar de Pantalla 1 a Pantalla 2
    dom.btnGenerateNote.addEventListener("click", () => {
      state.customerTouched = true;
      updateCustomerValidationUI();
      if (state.customerName.trim().length === 0 || state.cart.length === 0) return;

      if (!state.activeSaleNumber) {
        state.activeSaleNumber = formatSaleNumber(state.saleCounter);
      }
      goToStep(2);
      showStatusToast(
        "Nota de venta " + state.activeSaleNumber + " generada. Continúe en Caja.",
        "info"
      );
    });

    // Pantalla 2: Volver a Venta, efectivo rápido y cobro
    dom.btnBackToSale.addEventListener("click", () => {
      goToStep(1);
    });

    dom.cashReceivedInput.addEventListener("keydown", (e) => {
      if (["e", "E", "+", "-"].includes(e.key)) {
        e.preventDefault();
      }
    });

    dom.cashReceivedInput.addEventListener("input", (e) => {
      state.payment.cashReceived = e.target.value;
      updatePaymentValidationUI();
    });

    dom.btnExactAmount.addEventListener("click", () => {
      const totals = getCartTotals();
      state.payment.cashReceived = totals.grandTotal.toFixed(2);
      dom.cashReceivedInput.value = state.payment.cashReceived;
      updatePaymentValidationUI();
    });

    dom.quickCashBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const increment = Number(btn.getAttribute("data-add-cash")) || 0;
        const current = Number(state.payment.cashReceived);
        const base = Number.isFinite(current) && current > 0 ? current : 0;
        const updated = roundMoney(base + increment);
        state.payment.cashReceived = updated.toFixed(2);
        dom.cashReceivedInput.value = state.payment.cashReceived;
        updatePaymentValidationUI();
      });
    });

    dom.confirmPurchaseCheck.addEventListener("change", (e) => {
      state.payment.confirmedPurchase = e.target.checked;
      updatePaymentValidationUI();
    });

    dom.btnRegisterPayment.addEventListener("click", handleRegisterPayment);
    dom.btnProceedWarehouse.addEventListener("click", proceedToWarehouse);

    // Pantalla 3: Checklist y Entrega
    dom.warehouseChecklist.addEventListener("change", (e) => {
      const input = e.target;
      if (!input.classList.contains("js-prep-check")) return;

      const productId = input.getAttribute("data-id");
      state.delivery.preparedMap[productId] = input.checked;

      const row = input.closest(".checklist-row");
      if (row) {
        row.classList.toggle("is-checked", input.checked);
      }
      updateWarehouseValidationUI();
    });

    dom.confirmDeliveryCheck.addEventListener("change", (e) => {
      state.delivery.confirmedDelivery = e.target.checked;
      updateWarehouseValidationUI();
    });

    dom.btnRegisterDelivery.addEventListener("click", handleRegisterDelivery);
    dom.btnNewSale.addEventListener("click", startNewSale);

    // Drawer / Modal Historial y Stock
    dom.btnOpenHistory.addEventListener("click", openHistoryModal);
    dom.btnCloseHistory.addEventListener("click", closeHistoryModal);
    dom.btnCloseHistoryFooter.addEventListener("click", closeHistoryModal);

    dom.historyModal.addEventListener("click", (e) => {
      if (e.target === dom.historyModal) {
        closeHistoryModal();
      }
    });

    dom.tabBtnHistory.addEventListener("click", () => switchModalTab("history"));
    dom.tabBtnStock.addEventListener("click", () => switchModalTab("stock"));

    dom.btnRequestReset.addEventListener("click", () => {
      dom.btnRequestReset.hidden = true;
      dom.resetConfirmGroup.hidden = false;
    });

    dom.btnCancelReset.addEventListener("click", () => {
      dom.resetConfirmGroup.hidden = true;
      dom.btnRequestReset.hidden = false;
    });

    dom.btnConfirmReset.addEventListener("click", resetDemoData);

    // Tecla Escape para cerrar drawer de historial
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !dom.historyModal.hidden && dom.historyModal.classList.contains("is-open")) {
        closeHistoryModal();
      }
    });
  }

  /* ==========================================================================
     INICIALIZACIÓN
     ========================================================================== */
  function init() {
    loadFromStorage();
    bindEvents();
    goToStep(1, true);
  }

  init();
})();
