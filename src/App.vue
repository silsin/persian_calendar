<script setup>
import { ref, onMounted } from 'vue';
import CalendarView from './components/CalendarView.vue';
import DateConverter from './components/DateConverter.vue';
import NotificationCenter from './components/NotificationCenter.vue';
import SettingsPanel from './components/SettingsPanel.vue';
import { initTheme, setTheme, getTheme } from './utils/themeManager';
import { getFullDateInfo } from './utils/calendarUtils';

const activeTab = ref('calendar'); // 'calendar', 'converter', 'settings'
const activeCalendarType = ref('jalali'); // 'jalali', 'hijri', 'gregorian'
const selectedDateInfo = ref(getFullDateInfo(new Date()));
const currentTheme = getTheme();

onMounted(() => {
  initTheme();
});

const handleDateSelected = (info) => {
  selectedDateInfo.value = info;
};

const toggleTheme = () => {
  const newTheme = currentTheme.value === 'dark' ? 'light' : 'dark';
  setTheme(newTheme);
};
</script>

<template>
  <div class="app-container min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 flex">
    
    <!-- Sidebar -->
    <aside class="w-20 lg:w-64 bg-white dark:bg-gray-800 shadow-xl z-10 flex flex-col transition-all duration-300">
      <div class="p-6 flex items-center justify-center lg:justify-start gap-3 border-b dark:border-gray-700">
        <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">
          T
        </div>
        <span class="hidden lg:block font-bold text-xl text-gray-800 dark:text-white">تقویم</span>
      </div>

      <nav class="flex-1 py-6 px-3 space-y-2">
        <button 
          @click="activeTab = 'calendar'"
          class="nav-item"
          :class="{ 'active': activeTab === 'calendar' }"
        >
          <span class="text-xl">📅</span>
          <span class="hidden lg:block">تقویم</span>
        </button>
        
        <button 
          @click="activeTab = 'converter'"
          class="nav-item"
          :class="{ 'active': activeTab === 'converter' }"
        >
          <span class="text-xl">🔄</span>
          <span class="hidden lg:block">تبدیل تاریخ</span>
        </button>

        <button 
          @click="activeTab = 'settings'"
          class="nav-item"
          :class="{ 'active': activeTab === 'settings' }"
        >
          <span class="text-xl">⚙️</span>
          <span class="hidden lg:block">تنظیمات</span>
        </button>
      </nav>

      <div class="p-4 border-t dark:border-gray-700">
        <button @click="toggleTheme" class="w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition">
          <span class="text-xl">{{ currentTheme === 'dark' ? '🌙' : '☀️' }}</span>
          <span class="hidden lg:block">{{ currentTheme === 'dark' ? 'تم روشن' : 'تم تیره' }}</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col h-screen overflow-hidden">
      <!-- Top Bar (Drag Region) -->
      <div class="h-8 w-full drag-region"></div>

      <div class="flex-1 overflow-y-auto p-4 lg:p-8">
        <div class="max-w-5xl mx-auto space-y-8">
          
          <!-- Header Info -->
          <header class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 class="text-3xl font-bold text-gray-800 dark:text-white mb-2">
                {{ selectedDateInfo.jalali.dayName }} {{ selectedDateInfo.jalali.day }} {{ selectedDateInfo.jalali.monthName }}
              </h1>
              <div class="flex gap-3 text-gray-500 dark:text-gray-400 text-sm">
                <span>{{ selectedDateInfo.gregorian.day }} {{ selectedDateInfo.gregorian.monthName }} {{ selectedDateInfo.gregorian.year }}</span>
                <span>•</span>
                <span>{{ selectedDateInfo.hijri.day }} {{ selectedDateInfo.hijri.monthName }} {{ selectedDateInfo.hijri.year }}</span>
              </div>
            </div>

            <!-- Calendar Type Switcher (Only visible in calendar view) -->
            <div v-if="activeTab === 'calendar'" class="bg-white dark:bg-gray-800 p-1 rounded-xl shadow-sm border dark:border-gray-700 flex">
              <button 
                v-for="type in ['jalali', 'hijri', 'gregorian']" 
                :key="type"
                @click="activeCalendarType = type"
                class="px-4 py-2 rounded-lg text-sm font-medium transition"
                :class="activeCalendarType === type ? 'bg-blue-500 text-white shadow-md' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'"
              >
                {{ type === 'jalali' ? 'شمسی' : type === 'hijri' ? 'قمری' : 'میلادی' }}
              </button>
            </div>
          </header>

          <!-- Views -->
          <div v-if="activeTab === 'calendar'" class="space-y-6">
            <CalendarView 
              :active-calendar="activeCalendarType" 
              @date-selected="handleDateSelected"
            />
            <NotificationCenter />
          </div>

          <div v-else-if="activeTab === 'converter'">
            <DateConverter :initial-date="new Date()" />
          </div>

          <div v-else-if="activeTab === 'settings'">
            <SettingsPanel />
          </div>

        </div>
      </div>
    </main>
  </div>
</template>

<style>
.drag-region {
  -webkit-app-region: drag;
}

.nav-item {
  @apply w-full flex items-center justify-center lg:justify-start gap-3 p-3 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition mb-1;
}

.nav-item.active {
  @apply bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium;
}
</style>
