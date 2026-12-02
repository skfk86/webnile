// ما تحتاجه كل الصفحات

// جاهزة: تنسيق السعر بالأرقام والعملة
function formatPrice(n) {
  return Number(n).toLocaleString('en-US') + ' ج.م';
}

// جاهزة: مسار جذر المشروع من أي صفحة
// الصفحات داخل pages/ فيها <html data-root="../"> لأنها تحتاج '../' للوصول للجذر
const ROOT = document.documentElement.dataset.root || '';

// جاهزة: تحميل المنتجات مرة واحدة
let productsCache = null;
function loadProducts() {
  if (productsCache) return Promise.resolve(productsCache);
  return fetch(ROOT + 'data/products.json')
    .then(res => res.json())
    .then(data => (productsCache = data));
}

// TODO (المرحلة 6): حدّث #cart-count بعدد المنتجات في السلة (cartCount)
// استدعِ الدالة عند تحميل الصفحة، وبعد كل إضافة للسلة
function updateCartCount() {
}

updateCartCount();
