// طبقة البيانات: كل التعامل مع localStorage هنا فقط
const STORAGE_KEY = 'tasks';

// TODO (المرحلة 4): أرجع المهام المحفوظة، أو [] إن لم توجد (استعمل try/catch مع JSON.parse)
function loadTasks() {
  return [];
}

// TODO (المرحلة 4): احفظ المصفوفة كاملة
function saveTasks(tasks) {
}

// جاهزة: معرّف فريد لكل مهمة (لا يتكرر حتى لو أنشأت عدة مهام في اللحظة نفسها)
let lastId = 0;
function newId() {
  lastId = Math.max(Date.now(), lastId + 1);
  return lastId;
}
