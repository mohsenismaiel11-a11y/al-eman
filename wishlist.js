// ===== صفحة المفضلة =====
function renderWish() {
  const items = getWish().map(findProduct).filter(Boolean);
  document.getElementById('list').innerHTML = items.map(productCard).join('');
  document.getElementById('empty').hidden = items.length > 0;
}
document.addEventListener('store-changed', renderWish);
whenProducts(renderWish);