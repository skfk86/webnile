// طبقة البيانات: كل التعامل مع localStorage هنا فقط
const STORAGE_KEY = 'tasks';

// TODO (المرحلة 4): أرجع المهام المحفوظة، أو [] إن لم توجد (استعمل try/catch مع JSON.parse)
function loadTasks() {
  return [];
}

// TODO (المرحلة 4): احفظ المصفوفة كاملة
function saveTasks(tasks) {
}

// جاهزة: معرّف فريد لكل مهمة
function newId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}
