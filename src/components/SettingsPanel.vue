<script setup>
import { ref, watch } from 'vue';
import { setTheme, getTheme } from '../utils/themeManager';

const currentTheme = getTheme();
const selectedTheme = ref(currentTheme.value);
const defaultCalendar = ref(localStorage.getItem('default-calendar') || 'jalali');
const startOfWeek = ref(localStorage.getItem('start-of-week') || 'saturday');

watch(selectedTheme, (val) => {
  setTheme(val);
});

watch(defaultCalendar, (val) => {
  localStorage.setItem('default-calendar', val);
  // Ideally emit event or use store to update app state immediately
});

watch(startOfWeek, (val) => {
  localStorage.setItem('start-of-week', val);
});
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-300">
    <h3 class="text-xl font-bold mb-6 text-gray-800 dark:text-white border-b pb-2 dark:border-gray-700">
      تنظیمات برنامه
    </h3>

    <div class="space-y-8">
      <!-- Theme Settings -->
      <div>
        <h4 class="font-medium text-gray-700 dark:text-gray-300 mb-3">ظاهر برنامه</h4>
        <div class="grid grid-cols-3 gap-3">
          <button 
            @click="selectedTheme = 'light'"
            class="setting-option"
            :class="{ 'active': selectedTheme === 'light' }"
          >
            ☀️ روشن
          </button>
          <button 
            @click="selectedTheme = 'dark'"
            class="setting-option"
            :class="{ 'active': selectedTheme === 'dark' }"
          >
            🌙 تیره
          </button>
          <button 
            @click="selectedTheme = 'auto'"
            class="setting-option"
            :class="{ 'active': selectedTheme === 'auto' }"
          >
            💻 سیستم
          </button>
        </div>
      </div>

      <!-- Calendar Settings -->
      <div>
        <h4 class="font-medium text-gray-700 dark:text-gray-300 mb-3">تقویم پیش‌فرض</h4>
        <div class="grid grid-cols-3 gap-3">
          <button 
            @click="defaultCalendar = 'jalali'"
            class="setting-option"
            :class="{ 'active': defaultCalendar === 'jalali' }"
          >
            شمسی
          </button>
          <button 
            @click="defaultCalendar = 'gregorian'"
            class="setting-option"
            :class="{ 'active': defaultCalendar === 'gregorian' }"
          >
            میلادی
          </button>
          <button 
            @click="defaultCalendar = 'hijri'"
            class="setting-option"
            :class="{ 'active': defaultCalendar === 'hijri' }"
          >
            قمری
          </button>
        </div>
      </div>

      <!-- About -->
      <div class="pt-6 border-t dark:border-gray-700">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-2xl">
            📅
          </div>
          <div>
            <h4 class="font-bold text-gray-800 dark:text-white">تقویم فارسی</h4>
            <p class="text-sm text-gray-500 dark:text-gray-400">نسخه 1.0.0</p>
          </div>
        </div>
        <p class="mt-4 text-sm text-gray-500 leading-relaxed">
          یک تقویم ساده و کاربردی با قابلیت تبدیل تاریخ و یادآورها. طراحی شده با Vue.js و Electron.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.setting-option {
  @apply p-3 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition text-sm font-medium;
}

.setting-option.active {
  @apply bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-600 dark:text-blue-400;
}
</style>
