// السلة في localStorage (المرحلة 6)
// شكل البيانات: [{ id: 3, qty: 2 }, ...] بالمفتاح 'cart'

const CART_KEY = 'cart';

// TODO: أرجع مصفوفة السلة من localStorage، أو [] إن لم توجد أو كانت تالفة (JSON.parse داخل try)
function getCart() {
  return [];
}

// TODO: احفظ المصفوفة في localStorage بـ JSON.stringify
function saveCart(cart) {
}

// TODO: أضف منتجاً: إن كان موجوداً زد qty بواحد، وإلا أضف { id, qty: 1 }. ثم احفظ.
function addToCart(id) {
}

// TODO: مجموع الكميات في السلة (لعدّاد الرأس)
function cartCount() {
  return 0;
}
