<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import moment from 'moment-hijri';
import { 
  toJalali, toHijri, jalaliToGregorian, hijriToGregorian, 
  PERSIAN_MONTHS, HIJRI_MONTHS, GREGORIAN_MONTHS, WEEK_DAYS,
  getMonthDays, getFullDateInfo
} from '../utils/calendarUtils';

const props = defineProps({
  activeCalendar: {
    type: String,
    default: 'jalali' // 'jalali', 'hijri', 'gregorian'
  }
});

const emit = defineEmits(['date-selected']);

const currentDate = ref(new Date());
const selectedDate = ref(new Date());
const viewDate = ref(new Date()); // The date determining the current month view

// State for navigation
const currentYear = ref(0);
const currentMonth = ref(0); // 1-based for Jalali/Hijri, 0-based for Gregorian internally if needed, but utils use 1-based for J/H

// Initialize view based on active calendar
const initView = () => {
  const date = viewDate.value;
  if (props.activeCalendar === 'jalali') {
    const j = toJalali(date);
    currentYear.value = j.jy;
    currentMonth.value = j.jm;
  } else if (props.activeCalendar === 'hijri') {
    const h = toHijri(date);
    currentYear.value = h.hy;
    currentMonth.value = h.hm;
  } else {
    currentYear.value = date.getFullYear();
    currentMonth.value = date.getMonth() + 1;
  }
};

watch(() => props.activeCalendar, initView);
onMounted(initView);

const monthName = computed(() => {
  if (props.activeCalendar === 'jalali') return PERSIAN_MONTHS[currentMonth.value - 1];
  if (props.activeCalendar === 'hijri') return HIJRI_MONTHS[currentMonth.value - 1];
  return GREGORIAN_MONTHS[currentMonth.value - 1];
});

const calendarDays = computed(() => {
  let days = [];
  let firstOfMonth;
  let daysInMonth;
  let startDayOfWeek;

  // Get the first day of the month in Gregorian
  if (props.activeCalendar === 'jalali') {
    firstOfMonth = jalaliToGregorian(currentYear.value, currentMonth.value, 1);
    daysInMonth = getMonthDays(currentYear.value, currentMonth.value, 'jalali').filter(d => d !== null).length;
  } else if (props.activeCalendar === 'hijri') {
    firstOfMonth = hijriToGregorian(currentYear.value, currentMonth.value, 1);
    const m = moment(`${currentYear.value}/${currentMonth.value}/1`, 'iYYYY/iM/iD');
    daysInMonth = m.iDaysInMonth();
  } else {
    firstOfMonth = new Date(currentYear.value, currentMonth.value - 1, 1);
    daysInMonth = new Date(currentYear.value, currentMonth.value, 0).getDate();
  }

  // Calculate start day of week (Saturday = 0)
  startDayOfWeek = (firstOfMonth.getDay() + 1) % 7;

  // Add empty slots for days before the 1st
  for (let i = 0; i < startDayOfWeek; i++) {
    days.push(null);
  }

  // Add all days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    let gDate;
    if (props.activeCalendar === 'jalali') {
      gDate = jalaliToGregorian(currentYear.value, currentMonth.value, i);
    } else if (props.activeCalendar === 'hijri') {
      gDate = hijriToGregorian(currentYear.value, currentMonth.value, i);
    } else {
      gDate = new Date(currentYear.value, currentMonth.value - 1, i);
    }

    days.push({
      day: i,
      date: gDate,
      isToday: isSameDay(gDate, currentDate.value),
      isSelected: isSameDay(gDate, selectedDate.value),
      info: getFullDateInfo(gDate)
    });
  }

  return days;
});

const isSameDay = (d1, d2) => {
  return d1.getDate() === d2.getDate() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getFullYear() === d2.getFullYear();
};

const nextMonth = () => {
  if (currentMonth.value === 12) {
    currentMonth.value = 1;
    currentYear.value++;
  } else {
    currentMonth.value++;
  }
};

const prevMonth = () => {
  if (currentMonth.value === 1) {
    currentMonth.value = 12;
    currentYear.value--;
  } else {
    currentMonth.value--;
  }
};

const goToday = () => {
  viewDate.value = new Date();
  selectedDate.value = new Date();
  initView();
  emit('date-selected', getFullDateInfo(new Date()));
};

const selectDay = (dayObj) => {
  if (!dayObj) return;
  selectedDate.value = dayObj.date;
  emit('date-selected', dayObj.info);
};

</script>

<template>
  <div class="calendar-view bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-300">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-4">
        <button @click="prevMonth" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <h2 class="text-2xl font-bold text-gray-800 dark:text-white min-w-[150px] text-center">
          {{ monthName }} {{ currentYear }}
        </h2>
        <button @click="nextMonth" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
      
      <button @click="goToday" class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition shadow-md">
        امروز
      </button>
    </div>

    <!-- Week Days Header -->
    <div class="grid grid-cols-7 mb-4">
      <div v-for="day in WEEK_DAYS" :key="day.id" class="text-center text-gray-500 dark:text-gray-400 font-medium text-sm py-2">
        {{ day.fa }}
      </div>
    </div>

    <!-- Calendar Grid -->
    <div class="grid grid-cols-7 gap-2">
      <div 
        v-for="(dayObj, index) in calendarDays" 
        :key="index"
        class="aspect-square relative"
      >
        <button
          v-if="dayObj"
          @click="selectDay(dayObj)"
          class="w-full h-full rounded-lg flex flex-col items-center justify-center transition-all duration-200 border border-transparent"
          :class="[
            dayObj.isSelected ? 'bg-blue-500 text-white shadow-lg scale-105' : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200',
            dayObj.isToday && !dayObj.isSelected ? 'border-blue-500 text-blue-500 font-bold' : ''
          ]"
        >
          <span class="text-lg">{{ dayObj.day }}</span>
          
          <!-- Secondary Dates (Small) -->
          <div class="flex gap-1 mt-1 text-[10px] opacity-70" v-if="activeCalendar === 'jalali'">
            <span>{{ dayObj.info.hijri.day }}</span>
            <span class="mx-0.5">|</span>
            <span>{{ dayObj.info.gregorian.day }}</span>
          </div>
          <div class="flex gap-1 mt-1 text-[10px] opacity-70" v-else-if="activeCalendar === 'hijri'">
            <span>{{ dayObj.info.jalali.day }}</span>
            <span class="mx-0.5">|</span>
            <span>{{ dayObj.info.gregorian.day }}</span>
          </div>
           <div class="flex gap-1 mt-1 text-[10px] opacity-70" v-else>
            <span>{{ dayObj.info.jalali.day }}</span>
            <span class="mx-0.5">|</span>
            <span>{{ dayObj.info.hijri.day }}</span>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.calendar-view {
  backdrop-filter: blur(10px);
}
</style>
