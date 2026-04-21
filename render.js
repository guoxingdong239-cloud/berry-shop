function initializeMerchantInfo() {
    topContactInfo.innerText = `批发咨询微信：${MERCHANT_WECHAT}（电话 / 微信同号）`;
    merchantWechatText.innerText = MERCHANT_WECHAT;
    merchantPhoneText.innerText = MERCHANT_PHONE;
}

function createCategoryButton(category, label = category) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.category = category;
    button.innerText = label;
    button.addEventListener("click", () => {
        showCategory(category);
    });
    return button;
}

function renderCategoryButtons() {
    if (!categoryFilters) {
        return;
    }

    categoryFilters.innerHTML = "";
    categoryFilters.appendChild(createCategoryButton("all", "全部"));

    getProductCategories().forEach((category) => {
        categoryFilters.appendChild(createCategoryButton(category));
    });
}

function createCartItemHtml(entry) {
    return `
        <div class="cart-item">
            <img src="${entry.product.img}" alt="${entry.product.name}">
            <div class="cart-item-info">
                <h3>${entry.product.name}</h3>
                <p>单价：${entry.product.price}</p>
                <p>规格：${entry.product.spec}</p>
            </div>
            <div class="cart-item-meta">
                <span class="cart-item-qty">数量：${entry.quantity}</span>
                <strong>小计：${formatPrice(entry.subtotal)}</strong>
                <button
                    class="cart-remove-btn"
                    type="button"
                    onclick="removeFromCart('${entry.product.id}')"
                >
                    删除
                </button>
            </div>
        </div>
    `;
}

function updateCartSummary(entries) {
    const totalQuantity = getCartTotalQuantity(entries);
    const totalAmount = getCartTotalAmount(entries);

    cartTotalCount.innerText = String(totalQuantity);
    cartSectionCount.innerText = String(totalQuantity);
    cartTotalPrice.innerText = formatPrice(totalAmount);
}

function renderCartState(entries) {
    const isEmpty = entries.length === 0;

    cartEmpty.style.display = isEmpty ? "flex" : "none";
    cartFooter.style.display = isEmpty ? "none" : "flex";
}

function renderCart() {
    const rawCart = getCart();
    const cartEntries = getCartEntries();

    if (cartEntries.length !== rawCart.length) {
        saveCart(cartEntries.map(({ id, quantity }) => ({ id, quantity })));
    }

    updateCartSummary(cartEntries);
    renderCartState(cartEntries);

    // Only overwrite the form field when it is empty or still auto-filled.
    syncOrderProductsFromCart(cartEntries);

    if (cartEntries.length === 0) {
        cartList.innerHTML = "";
        return;
    }

    cartList.innerHTML = cartEntries.map(createCartItemHtml).join("");
}

function updateCategoryButtons() {
    if (categoryFilters) {
        categoryFilters.querySelectorAll("button[data-category]").forEach((button) => {
            button.classList.toggle("active", button.dataset.category === currentCategory);
        });
    }

    filterFavoritesButton.classList.toggle("active", favoritesOnly);
    viewFavoritesButton.classList.toggle("active", currentView === "favorites");
}

function updateViewDisplay() {
    const isFavoritesView = currentView === "favorites";
    const homeInfoSections = [heroBanner, whyUsSection, quickContactSection];

    favoritesPage.style.display = isFavoritesView ? "block" : "none";
    homeInfoSections.forEach((section) => {
        if (!section) {
            return;
        }

        section.style.display = isFavoritesView ? "none" : "block";
    });

    if (featuredSection) {
        const hasFeaturedProducts = featuredSection.dataset.visible === "true";
        featuredSection.style.display = !isFavoritesView && hasFeaturedProducts ? "block" : "none";
    }

    if (productSections) {
        productSections.style.display = isFavoritesView ? "none" : "block";
    }
}

function getProductCard(product, keyword) {
    const favorite = isFavorite(product.id);
    const nameHtml = highlightKeyword(product.name, keyword);
    const descHtml = highlightKeyword(product.desc, keyword);

    return `
        <div class="product ${favorite ? "is-favorite" : ""}">
            <button
                class="favorite-btn ${favorite ? "active" : ""}"
                type="button"
                aria-label="${favorite ? "取消收藏" : "收藏商品"}"
                onclick="event.stopPropagation(); toggleFavorite('${product.id}')"
            >
                ❤
            </button>
            <div class="product-main" onclick="showDetail('${product.id}')">
                <img src="${product.img}" alt="${product.name}">
                <h2>${nameHtml}</h2>
                <p>${descHtml}</p>
                <p class="price">${product.price}</p>
            </div>
            <div class="product-actions">
                <button
                    class="add-cart-btn"
                    type="button"
                    onclick="event.stopPropagation(); addToCart('${product.id}')"
                >
                    加入购物车
                </button>
            </div>
        </div>
    `;
}

function renderProductList(container, productList, keyword) {
    if (!container) {
        return;
    }

    container.innerHTML = productList.map((product) => getProductCard(product, keyword)).join("");
}

function groupProductsByCategory(productList) {
    return getProductCategories()
        .map((category) => ({
            category,
            items: productList.filter((product) => String(product.category || "").trim() === category)
        }))
        .filter((group) => group.items.length > 0);
}

function renderCategorySections(categoryGroups, keyword) {
    if (!productSections) {
        return;
    }

    if (categoryGroups.length === 0) {
        productSections.innerHTML = "";
        return;
    }

    productSections.innerHTML = categoryGroups.map((group, index) => `
        <section class="catalog-section">
            <h2>${group.category}</h2>
            <div class="container" id="category-list-${index}"></div>
        </section>
    `).join("");

    categoryGroups.forEach((group, index) => {
        const container = document.getElementById(`category-list-${index}`);
        renderProductList(container, group.items, keyword);
    });
}

function renderFeaturedProducts(productList, keyword) {
    if (!featuredSection || !featuredList) {
        return;
    }

    const featuredProducts = productList.slice(0, 3);
    const hasFeaturedProducts = featuredProducts.length > 0;

    featuredSection.dataset.visible = String(hasFeaturedProducts);
    featuredSection.style.display = hasFeaturedProducts ? "block" : "none";
    renderProductList(featuredList, featuredProducts, keyword);
}

function updateFavoritesSummary(keyword = "", favoriteProducts = getFavoriteProducts(keyword)) {
    const totalFavorites = getFavorites().length;
    const hasKeyword = Boolean(keyword);
    const showingFavorites = favoriteProducts.length;

    favoritesCount.innerText = hasKeyword ? `${showingFavorites} / ${totalFavorites}` : String(totalFavorites);

    if (showingFavorites === 0) {
        favoritesEmpty.style.display = "flex";
        favoritesEmptyTitle.innerText = hasKeyword ? "没有找到匹配的收藏商品" : "你还没有收藏商品";
        favoritesEmptyText.innerText = hasKeyword
            ? "试试换个关键词，或者返回首页继续挑选喜欢的商品。"
            : "回到首页点亮喜欢的商品，它们就会出现在这里。";
    } else {
        favoritesEmpty.style.display = "none";
    }
}

function renderFavoritesPage(keyword = "", shouldScroll = false) {
    const favoriteProducts = getFavoriteProducts(keyword);

    noResult.innerText = "";
    renderProductList(favoriteList, favoriteProducts, keyword);
    updateFavoritesSummary(keyword, favoriteProducts);
    updateCategoryButtons();
    updateViewDisplay();

    scrollFirstProduct("#favorite-list .product", shouldScroll, keyword);
}

function renderProducts(keyword = "", shouldScroll = false) {
    const visibleProducts = getHomeProducts(keyword);
    const categoryGroups = groupProductsByCategory(visibleProducts);

    noResult.innerText = "";
    renderFeaturedProducts(visibleProducts, keyword);
    renderCategorySections(categoryGroups, keyword);

    if (visibleProducts.length === 0) {
        noResult.innerText = favoritesOnly ? "当前没有符合条件的收藏商品" : "没有找到相关商品";
    }

    updateCategoryButtons();
    updateViewDisplay();

    scrollFirstProduct("#product-sections .product", shouldScroll, keyword);
}

function renderCurrentView(keyword = "", shouldScroll = false) {
    if (favoritesSortSelect) {
        favoritesSortSelect.value = favoritesSort;
    }

    if (currentView === "favorites") {
        renderFavoritesPage(keyword, shouldScroll);
        return;
    }

    renderProducts(keyword, shouldScroll);
}
