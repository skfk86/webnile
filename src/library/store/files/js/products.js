// المنتجات: الرئيسية، وقائمة المنتجات، وصفحة التفاصيل

// TODO (المرحلة 2): دالة تبني بطاقة منتج (تستعملها الرئيسية في المرحلة 2 وصفحة المنتجات في المرحلة 3) وترجعها كنص HTML:
// <article class="product-card"> فيها:
//   صورة ROOT + p.image مع alt باسم المنتج
//   عنوان class="name"، وسعر class="price" بـ formatPrice
//   رابط للتفاصيل: ROOT + 'pages/product.html?id=' + p.id
//   زر إضافة للسلة: <button data-add="رقم المنتج">أضف للسلة</button>
function productCard(p) {
  return '';
}

// TODO (المرحلة 2): في الرئيسية (#featured-list) ارسم المنتجات المميزة فقط (featured: true)

// TODO (المرحلة 3): في صفحة المنتجات (#product-list) ارسم كل المنتجات

// TODO (المرحلة 4): في صفحة التفاصيل (#product-details):
//   اقرأ id من الرابط: new URLSearchParams(location.search).get('id')
//   اعرض: صورة، وعنوان class="product-title"، وسعر class="product-price"، والوصف، وزر data-add
//   وإن لم يوجد المنتج أظهر #not-found

// TODO (المرحلة 5): البحث (#search) والتصفية (#category) معاً عند كل تغيير،
//   وأظهر #no-results إن لم يبقَ شيء

// TODO (المرحلة 6): عند الضغط على أي زر [data-add] أضف المنتج للسلة وحدّث العدّاد
//   تلميح: استمع للنقر على document واستعمل event.target.closest('[data-add]')
