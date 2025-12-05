<script setup>
import { ref, onMounted } from 'vue';
import { getReminders, scheduleNotification, deleteReminder } from '../utils/notificationService';
import { toJalali } from '../utils/calendarUtils';

const reminders = ref([]);
const newReminder = ref({
  title: '',
  body: '',
  date: '',
  time: ''
});

const loadReminders = () => {
  reminders.value = getReminders().sort((a, b) => a.date - b.date);
};

onMounted(() => {
  loadReminders();
  // Refresh every minute to update status
  setInterval(loadReminders, 60000);
});

const addReminder = () => {
  if (!newReminder.value.title || !newReminder.value.date || !newReminder.value.time) return;

  const dateStr = `${newReminder.value.date}T${newReminder.value.time}`;
  const date = new Date(dateStr);

  scheduleNotification(newReminder.value.title, newReminder.value.body, date);
  
  newReminder.value = { title: '', body: '', date: '', time: '' };
  loadReminders();
};

const removeReminder = (id) => {
  deleteReminder(id);
  loadReminders();
};

const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
};

const formatDate = (timestamp) => {
  const date = new Date(timestamp);
  const j = toJalali(date);
  return `${j.jy}/${j.jm}/${j.jd}`;
};

const isPast = (timestamp) => {
  return timestamp < Date.now();
};
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-300">
    <h3 class="text-xl font-bold mb-6 text-gray-800 dark:text-white border-b pb-2 dark:border-gray-700">
      یادآورها و اعلان‌ها
    </h3>

    <!-- Add New Reminder -->
    <div class="mb-8 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
      <h4 class="font-bold text-gray-700 dark:text-gray-200 mb-4 text-sm">افزودن یادآور جدید</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <input 
          v-model="newReminder.title" 
          type="text" 
          placeholder="عنوان یادآور" 
          class="input-field"
        >
        <input 
          v-model="newReminder.body" 
          type="text" 
          placeholder="توضیحات (اختیاری)" 
          class="input-field"
        >
        <input 
          v-model="newReminder.date" 
          type="date" 
          class="input-field"
        >
        <input 
          v-model="newReminder.time" 
          type="time" 
          class="input-field"
        >
      </div>
      <button 
        @click="addReminder" 
        class="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition shadow-md"
      >
        ثبت یادآور
      </button>
    </div>

    <!-- Reminders List -->
    <div class="space-y-3">
      <div v-if="reminders.length === 0" class="text-center text-gray-400 py-8">
        هیچ یادآوری ثبت نشده است
      </div>
      
      <div 
        v-for="reminder in reminders" 
        :key="reminder.id"
        class="flex items-center justify-between p-4 rounded-lg border transition-all"
        :class="[
          isPast(reminder.date) ? 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-700 opacity-60' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 shadow-sm'
        ]"
      >
        <div class="flex items-start gap-3">
          <div 
            class="w-2 h-2 mt-2 rounded-full"
            :class="isPast(reminder.date) ? 'bg-gray-400' : 'bg-green-500'"
          ></div>
          <div>
            <h5 class="font-bold text-gray-800 dark:text-white">{{ reminder.title }}</h5>
            <p class="text-sm text-gray-500 dark:text-gray-400">{{ reminder.body }}</p>
            <div class="flex gap-3 mt-1 text-xs text-gray-400">
              <span>📅 {{ formatDate(reminder.date) }}</span>
              <span>⏰ {{ formatTime(reminder.date) }}</span>
            </div>
          </div>
        </div>
        
        <button 
          @click="removeReminder(reminder.id)" 
          class="text-red-400 hover:text-red-600 p-2 transition"
          title="حذف"
        >
          🗑️
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.input-field {
  @apply bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition w-full;
}
</style>
