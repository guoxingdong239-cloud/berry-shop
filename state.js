// Current UI state
let currentProduct = "";
let currentProductId = "";
let currentCategory = "all";
let favoritesOnly = false;
let currentView = "home";
let favoritesSort = "latest";

// LocalStorage keys and merchant contact config
const FAVORITES_KEY = "berry-shop-favorites";
const CART_KEY = "berry-shop-cart";
const ORDER_RECORDS_KEY = "berry-shop-orders";
const MERCHANT_WECHAT = "13845757625";
const MERCHANT_PHONE = "13845757625";

// Used by the Escape back-step feature
const viewHistory = [];

// Product data is maintained in products.js
const products = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];

// DOM references
const categoryFilters = document.getElementById("category-filters");
const productSections = document.getElementById("product-sections");
const heroBanner = document.getElementById("hero-banner");
const featuredSection = document.getElementById("featured-section");
const featuredList = document.getElementById("featured-list");
const whyUsSection = document.getElementById("why-us-section");
const quickContactSection = document.getElementById("quick-contact-section");
const favoritesPage = document.getElementById("favorites-page");
const favoriteList = document.getElementById("favorite-list");
const favoritesCount = document.getElementById("favorites-count");
const favoritesEmpty = document.getElementById("favorites-empty");
const favoritesEmptyTitle = document.getElementById("favorites-empty-title");
const favoritesEmptyText = document.getElementById("favorites-empty-text");
const favoritesSortSelect = document.getElementById("favorites-sort");
const filterFavoritesButton = document.getElementById("filter-favorites");
const viewFavoritesButton = document.getElementById("view-favorites");
const cartTotalCount = document.getElementById("cart-total-count");
const cartSectionCount = document.getElementById("cart-section-count");
const cartList = document.getElementById("cart-list");
const cartEmpty = document.getElementById("cart-empty");
const cartFooter = document.getElementById("cart-footer");
const cartTotalPrice = document.getElementById("cart-total-price");
const cartSection = document.getElementById("cart-section");
const topContactInfo = document.getElementById("top-contact-info");
const orderForm = document.getElementById("order-form");
const customerNameInput = document.getElementById("customer-name");
const customerContactInput = document.getElementById("customer-contact");
const orderProductsInput = document.getElementById("order-products");
const customerAddressInput = document.getElementById("customer-address");
const customerNoteInput = document.getElementById("customer-note");
const formFeedback = document.getElementById("form-feedback");
const contactSection = document.getElementById("contact-section");
const merchantWechatText = document.getElementById("merchant-wechat");
const merchantPhoneText = document.getElementById("merchant-phone");
const message = document.getElementById("message");
const noResult = document.getElementById("no-result");
const searchInput = document.getElementById("search-input");
const modal = document.getElementById("modal");
