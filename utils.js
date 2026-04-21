function findProduct(productId) {
    const productList = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
    return productList.find((product) => product.id === productId);
}

function getProductPriceValue(priceText) {
    const matched = String(priceText).match(/\d+(\.\d+)?/);
    return matched ? Number(matched[0]) : 0;
}

function formatPrice(value) {
    return Number.isInteger(value) ? `${value}元` : `${value.toFixed(2)}元`;
}

function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightKeyword(text, keyword) {
    if (!keyword) {
        return text;
    }

    const reg = new RegExp(`(${escapeRegExp(keyword)})`, "gi");
    return text.replace(reg, '<span class="highlight">$1</span>');
}

function scrollFirstProduct(selector, shouldScroll, keyword) {
    if (!shouldScroll || !keyword) {
        return;
    }

    const firstResult = document.querySelector(selector);

    if (firstResult) {
        firstResult.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
}

function getProductCategories() {
    const productList = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];

    return [...new Set(
        productList
            .map((product) => String(product.category || "").trim())
            .filter(Boolean)
    )];
}

function normalizeFavoriteRecord(item, index = 0) {
    if (typeof item === "string") {
        return {
            id: item,
            favoritedAt: Date.now() - index
        };
    }

    if (item && typeof item === "object" && typeof item.id === "string") {
        return {
            id: item.id,
            favoritedAt: typeof item.favoritedAt === "number" ? item.favoritedAt : Date.now() - index
        };
    }

    return null;
}

function normalizeCartRecord(item) {
    if (typeof item === "string") {
        return {
            id: item,
            quantity: 1
        };
    }

    if (item && typeof item === "object" && typeof item.id === "string") {
        return {
            id: item.id,
            quantity: Number.isInteger(item.quantity) && item.quantity > 0 ? item.quantity : 1
        };
    }

    return null;
}
