// --- Initial render ---

initializeMerchantInfo();
renderCategoryButtons();
renderCurrentView();
renderCart();
syncOrderProductsFromCart(getCartEntries(), true);
