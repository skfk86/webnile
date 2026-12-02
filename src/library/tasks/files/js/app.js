// طبقة الربط: الحالة والأحداث

let tasks = loadTasks();
let filter = 'all';

// TODO (المرحلة 5): أرجع المهام حسب filter: all أو active (غير المنجزة) أو done
function visibleTasks() {
  return tasks;
}

function refresh() {
  saveTasks(tasks);
  renderTasks(visibleTasks());
  renderStats(tasks);
}

// TODO (المرحلة 2): عند إرسال #task-form:
//   امنع إعادة التحميل، وتجاهل العنوان الفارغ (بعد trim)،
//   أضف { id: newId(), title, priority, done: false } إلى tasks، ثم refresh() وأفرغ الحقل

// TODO (المرحلة 3): استمع للنقر/التغيير على #task-list (تفويض الأحداث):
//   .task-toggle يقلب done، و .task-delete يحذف المهمة، ثم refresh()

// TODO (المرحلة 5): أزرار [data-filter] تغيّر filter وتضيف الصنف active للزر

// TODO (المرحلة 6): .task-edit يحوّل العنوان إلى <input class="task-edit-input">
//   Enter يحفظ العنوان الجديد (إن لم يكن فارغاً)، و Escape يلغي

// TODO (المرحلة 7): #load-sample يجلب data/sample-tasks.json ويضيف المهام
//   (بمعرّفات جديدة) دون حذف مهامك الحالية

refresh();
