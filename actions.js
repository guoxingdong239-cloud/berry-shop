// --- Merchant contact helpers ---

function fallbackCopyText(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "readonly");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
}

function copyText(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            message.innerText = successMessage;
        }).catch(() => {
            fallbackCopyText(text);
            message.innerText = successMessage;
        });
        return;
    }

    fallbackCopyText(text);
    message.innerText = successMessage;
}

function scrollToContactSection() {
    contactSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function scrollToProductSection() {
    const target = productSections && productSections.childElementCount > 0 ? productSections : featuredSection;

    if (!target) {
        return;
    }

    target.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function copyWechatNumber() {
    copyText(
        MERCHANT_WECHAT,
        `微信号已复制：${MERCHANT_WECHAT}，现在可以直接咨询批发价格。`
    );
}

function contactMerchant(productName = "") {
    const inquiryText = productName
        ? `你好，我想咨询${productName}的批发价格、起订量和发货安排，请发我最新报价。微信：${MERCHANT_WECHAT}，电话：${MERCHANT_PHONE}`
        : `你好，我想咨询山产品的批发价格、起订量和发货安排，请发我最新报价。微信：${MERCHANT_WECHAT}，电话：${MERCHANT_PHONE}`;

    copyText(inquiryText, "已复制咨询话术，可直接联系商家获取报价。");

    if (modal.style.display === "block") {
        closeModal();
        setTimeout(scrollToContactSection, 120);
        return;
    }

    scrollToContactSection();
}

// Keep this function for compatibility with existing inline handlers.
function contact(name) {
    contactMerchant(name);
}

// --- Favorites helpers ---

function getFavorites() {
    const saved = localStorage.getItem(FAVORITES_KEY);

    if (!saved) {
        return [];
    }

    try {
        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .map((item, index) => normalizeFavoriteRecord(item, index))
            .filter(Boolean);
    } catch (error) {
        return [];
    }
}

function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function isFavorite(productId) {
    return getFavorites().some((item) => item.id === productId);
}

function toggleFavorite(productId) {
    const favorites = getFavorites();
    const index = favorites.findIndex((item) => item.id === productId);

    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push({
            id: productId,
            favoritedAt: Date.now()
        });
    }

    saveFavorites(favorites);
    renderCurrentView(searchInput.value.trim(), false);
}

function getSortedFavorites() {
    const favorites = getFavorites();

    return favorites.sort((a, b) => {
        const productA = findProduct(a.id);
        const productB = findProduct(b.id);
        const priceA = productA ? getProductPriceValue(productA.price) : 0;
        const priceB = productB ? getProductPriceValue(productB.price) : 0;

        if (favoritesSort === "price-high") {
            return priceB - priceA;
        }

        if (favoritesSort === "price-low") {
            return priceA - priceB;
        }

        if (favoritesSort === "earliest") {
            return a.favoritedAt - b.favoritedAt;
        }

        return b.favoritedAt - a.favoritedAt;
    });
}

// --- Cart helpers ---

function getCart() {
    const saved = localStorage.getItem(CART_KEY);

    if (!saved) {
        return [];
    }

    try {
        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .map((item) => normalizeCartRecord(item))
            .filter(Boolean);
    } catch (error) {
        return [];
    }
}

function saveCart(cart) {
    const normalized = cart
        .map((item) => normalizeCartRecord(item))
        .filter((item) => item && item.quantity > 0);

    localStorage.setItem(CART_KEY, JSON.stringify(normalized));
}

// Convert cart data into objects that already contain product info and subtotal.
function getCartEntries() {
    return getCart()
        .map((item) => {
            const product = findProduct(item.id);

            if (!product) {
                return null;
            }

            return {
                ...item,
                product,
                subtotal: getProductPriceValue(product.price) * item.quantity
            };
        })
        .filter(Boolean);
}

function getCartTotalQuantity(entries = getCartEntries()) {
    return entries.reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotalAmount(entries = getCartEntries()) {
    return entries.reduce((sum, item) => sum + item.subtotal, 0);
}

function getCartProductsText(entries = getCartEntries()) {
    return entries
        .map((item) => `${item.product.name} x ${item.quantity}（${item.product.price}）`)
        .join("；");
}

function addToCart(productId) {
    if (!productId) {
        return;
    }

    const product = findProduct(productId);

    if (!product) {
        return;
    }

    const cart = getCart();
    const index = cart.findIndex((item) => item.id === productId);

    if (index > -1) {
        cart[index].quantity += 1;
    } else {
        cart.push({
            id: productId,
            quantity: 1
        });
    }

    saveCart(cart);
    renderCart();
    message.innerText = "已加入购物车：" + product.name;
}

function removeFromCart(productId) {
    const product = findProduct(productId);
    const cart = getCart().filter((item) => item.id !== productId);

    saveCart(cart);
    renderCart();
    message.innerText = product ? "已从购物车删除：" + product.name : "已从购物车删除商品";
}

function scrollToCart() {
    cartSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// --- Order form helpers ---

function getOrderRecords() {
    const saved = localStorage.getItem(ORDER_RECORDS_KEY);

    if (!saved) {
        return [];
    }

    try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveOrderRecords(records) {
    localStorage.setItem(ORDER_RECORDS_KEY, JSON.stringify(records));
}

function setFormFeedback(text, isSuccess = false) {
    formFeedback.innerText = text;
    formFeedback.classList.toggle("success", Boolean(text) && isSuccess);
    formFeedback.classList.toggle("error", Boolean(text) && !isSuccess);
}

function syncOrderProductsFromCart(entries = getCartEntries(), force = false) {
    const previousAutoFilled = orderProductsInput.dataset.autoFilledValue || "";
    const nextValue = getCartProductsText(entries);
    const shouldUpdate =
        force ||
        orderProductsInput.value.trim() === "" ||
        orderProductsInput.value === previousAutoFilled;

    if (!shouldUpdate) {
        return false;
    }

    orderProductsInput.value = nextValue;
    orderProductsInput.dataset.autoFilledValue = nextValue;
    return true;
}

function fillProductsFromCart(force = false) {
    const cartEntries = getCartEntries();
    const updated = syncOrderProductsFromCart(cartEntries, force);

    if (cartEntries.length === 0) {
        setFormFeedback("购物车暂无商品，你也可以手动填写想购买的商品。", false);
        return;
    }

    if (updated) {
        setFormFeedback("已自动带入购物车商品信息。", true);
    }
}

function getOrderFormData() {
    return {
        name: customerNameInput.value.trim(),
        contact: customerContactInput.value.trim(),
        products: orderProductsInput.value.trim(),
        address: customerAddressInput.value.trim(),
        note: customerNoteInput.value.trim()
    };
}

function isOrderFormComplete(formData) {
    return Boolean(
        formData.name &&
        formData.contact &&
        formData.products &&
        formData.address &&
        formData.note
    );
}

function submitOrderForm(event) {
    event.preventDefault();

    const formData = getOrderFormData();

    if (!isOrderFormComplete(formData)) {
        setFormFeedback("请完整填写姓名、联系方式、想购买的商品、用户地址和备注。", false);
        return;
    }

    const records = getOrderRecords();
    records.push({
        ...formData,
        cartSnapshot: getCartEntries().map((item) => ({
            id: item.id,
            name: item.product.name,
            quantity: item.quantity,
            price: item.product.price
        })),
        submittedAt: new Date().toISOString()
    });

    saveOrderRecords(records);
    setFormFeedback("提交成功，表单信息已保存到本地。", true);

    orderForm.reset();
    orderProductsInput.dataset.autoFilledValue = "";
    syncOrderProductsFromCart(getCartEntries(), true);
}

// --- View state and filters ---

function matchesCategory(product) {
    return currentCategory === "all" || String(product.category || "").trim() === currentCategory;
}

function matchesKeyword(product, keyword) {
    if (!keyword) {
        return true;
    }

    return product.name.includes(keyword) || product.desc.includes(keyword);
}

function matchesFavorites(product) {
    return !favoritesOnly || isFavorite(product.id);
}

function getCurrentState() {
    return {
        currentView,
        currentCategory,
        favoritesOnly
    };
}

function isSameState(stateA, stateB) {
    if (!stateA || !stateB) {
        return false;
    }

    return (
        stateA.currentView === stateB.currentView &&
        stateA.currentCategory === stateB.currentCategory &&
        stateA.favoritesOnly === stateB.favoritesOnly
    );
}

function saveStepToHistory() {
    const currentState = getCurrentState();
    const lastState = viewHistory[viewHistory.length - 1];

    if (!isSameState(currentState, lastState)) {
        viewHistory.push({ ...currentState });
    }
}

function restorePreviousStep() {
    if (modal.style.display === "block") {
        closeModal();
        return;
    }

    const previousState = viewHistory.pop();

    if (!previousState) {
        return;
    }

    currentView = previousState.currentView;
    currentCategory = previousState.currentCategory;
    favoritesOnly = previousState.favoritesOnly;

    renderCurrentView(searchInput.value.trim());
}

function getHomeProducts(keyword = "") {
    return products.filter((product) => {
        return matchesCategory(product) && matchesKeyword(product, keyword) && matchesFavorites(product);
    });
}

function getFavoriteProducts(keyword = "") {
    return getSortedFavorites()
        .map((favorite) => findProduct(favorite.id))
        .filter((product) => product && matchesKeyword(product, keyword));
}

// --- Modal helpers ---

function showDetail(productId) {
    const product = findProduct(productId);

    if (!product) {
        return;
    }

    document.getElementById("modal").style.display = "block";
    document.getElementById("modal-img").src = product.img;
    document.getElementById("modal-title").innerText = product.name;
    document.getElementById("modal-desc").innerText = product.desc;
    document.getElementById("modal-price").innerText = "价格：" + product.price;
    document.getElementById("modal-spec").innerText = "规格：" + product.spec;
    document.getElementById("modal-origin").innerText = "产地：" + product.origin;

    currentProduct = product.name;
    currentProductId = product.id;
}

function closeModal() {
    document.getElementById("modal").style.display = "none";
}

// --- Navigation and action handlers ---

function showCategory(type) {
    const nextState = {
        currentView: "home",
        currentCategory: type,
        favoritesOnly
    };

    if (isSameState(getCurrentState(), nextState)) {
        return;
    }

    saveStepToHistory();
    currentView = "home";
    currentCategory = type;
    renderCurrentView(searchInput.value.trim());
}

function toggleFavoritesOnly() {
    const nextState = {
        currentView: "home",
        currentCategory,
        favoritesOnly: !favoritesOnly
    };

    if (isSameState(getCurrentState(), nextState)) {
        return;
    }

    saveStepToHistory();
    currentView = "home";
    favoritesOnly = !favoritesOnly;
    renderCurrentView(searchInput.value.trim());
}

function toggleFavoritesPage() {
    const nextState = {
        currentView: currentView === "favorites" ? "home" : "favorites",
        currentCategory,
        favoritesOnly: currentView === "favorites" ? favoritesOnly : false
    };

    if (isSameState(getCurrentState(), nextState)) {
        return;
    }

    saveStepToHistory();
    currentView = nextState.currentView;

    if (currentView === "favorites") {
        favoritesOnly = false;
    }

    renderCurrentView(searchInput.value.trim());
}

function goHomeFromFavorites() {
    if (currentView !== "favorites") {
        return;
    }

    saveStepToHistory();
    currentView = "home";
    renderCurrentView(searchInput.value.trim());
}

function changeFavoritesSort() {
    favoritesSort = favoritesSortSelect.value;

    if (currentView === "favorites") {
        renderCurrentView(searchInput.value.trim());
    }
}

function clearAllFavorites() {
    const favorites = getFavorites();

    if (favorites.length === 0) {
        message.innerText = "当前没有可清空的收藏商品。";
        return;
    }

    const confirmed = window.confirm("确定要清空全部收藏商品吗？");

    if (!confirmed) {
        return;
    }

    saveFavorites([]);
    renderCurrentView(searchInput.value.trim());
    message.innerText = "已清空全部收藏商品。";
}

function searchProducts() {
    renderCurrentView(searchInput.value.trim(), true);
}

function handleEnter(event) {
    if (event.key === "Enter") {
        searchProducts();
    }
}

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        restorePreviousStep();
    }
});
