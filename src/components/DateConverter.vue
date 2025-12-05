<script setup>
import { ref, watch } from 'vue';
import { 
  toJalali, toHijri, jalaliToGregorian, hijriToGregorian, getFullDateInfo 
} from '../utils/calendarUtils';

const props = defineProps({
  initialDate: {
    type: Date,
    default: () => new Date()
  }
});

const dateInfo = ref(getFullDateInfo(props.initialDate));

// Inputs for manual entry
const jalaliInput = ref({ y: 0, m: 0, d: 0 });
const hijriInput = ref({ y: 0, m: 0, d: 0 });
const gregorianInput = ref({ y: 0, m: 0, d: 0 });

const updateInputs = (info) => {
  jalaliInput.value = { y: info.jalali.year, m: info.jalali.month, d: info.jalali.day };
  hijriInput.value = { y: info.hijri.year, m: info.hijri.month, d: info.hijri.day };
  gregorianInput.value = { y: info.gregorian.year, m: info.gregorian.month, d: info.gregorian.day };
};

watch(() => props.initialDate, (newDate) => {
  const info = getFullDateInfo(newDate);
  dateInfo.value = info;
  updateInputs(info);
}, { immediate: true });

const convertFromJalali = () => {
  try {
    const gDate = jalaliToGregorian(jalaliInput.value.y, jalaliInput.value.m, jalaliInput.value.d);
    dateInfo.value = getFullDateInfo(gDate);
    updateInputs(dateInfo.value);
  } catch (e) {
    console.error('Invalid Jalali Date');
  }
};

const convertFromHijri = () => {
  try {
    const gDate = hijriToGregorian(hijriInput.value.y, hijriInput.value.m, hijriInput.value.d);
    dateInfo.value = getFullDateInfo(gDate);
    updateInputs(dateInfo.value);
  } catch (e) {
    console.error('Invalid Hijri Date');
  }
};

const convertFromGregorian = () => {
  try {
    const gDate = new Date(gregorianInput.value.y, gregorianInput.value.m - 1, gregorianInput.value.d);
    dateInfo.value = getFullDateInfo(gDate);
    updateInputs(dateInfo.value);
  } catch (e) {
    console.error('Invalid Gregorian Date');
  }
};

const copyDate = (text) => {
  navigator.clipboard.writeText(text);
  // Could add a toast notification here
};
</script>

<template>
  <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors duration-300">
    <h3 class="text-xl font-bold mb-6 text-gray-800 dark:text-white border-b pb-2 dark:border-gray-700">
      تبدیل تاریخ
    </h3>

    <div class="space-y-6">
      <!-- Jalali Row -->
      <div class="flex flex-col md:flex-row gap-4 items-end">
        <div class="flex-1 w-full">
          <label class="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">شمسی (جلالی)</label>
          <div class="flex gap-2" dir="ltr">
            <input type="number" v-model="jalaliInput.y" class="input-field w-20" placeholder="Year" @change="convertFromJalali">
            <span class="self-center">/</span>
            <input type="number" v-model="jalaliInput.m" class="input-field w-16" placeholder="Month" @change="convertFromJalali">
            <span class="self-center">/</span>
            <input type="number" v-model="jalaliInput.d" class="input-field w-16" placeholder="Day" @change="convertFromJalali">
          </div>
        </div>
        <div class="text-left min-w-[150px] pb-2 text-gray-700 dark:text-gray-300 font-medium">
          {{ dateInfo.jalali.dayName }} {{ dateInfo.jalali.day }} {{ dateInfo.jalali.monthName }} {{ dateInfo.jalali.year }}
        </div>
        <button @click="copyDate(`${dateInfo.jalali.year}/${dateInfo.jalali.month}/${dateInfo.jalali.day}`)" class="btn-icon" title="کپی">
          📋
        </button>
      </div>

      <!-- Hijri Row -->
      <div class="flex flex-col md:flex-row gap-4 items-end">
        <div class="flex-1 w-full">
          <label class="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">قمری (هجری)</label>
          <div class="flex gap-2" dir="ltr">
            <input type="number" v-model="hijriInput.y" class="input-field w-20" placeholder="Year" @change="convertFromHijri">
            <span class="self-center">/</span>
            <input type="number" v-model="hijriInput.m" class="input-field w-16" placeholder="Month" @change="convertFromHijri">
            <span class="self-center">/</span>
            <input type="number" v-model="hijriInput.d" class="input-field w-16" placeholder="Day" @change="convertFromHijri">
          </div>
        </div>
        <div class="text-left min-w-[150px] pb-2 text-gray-700 dark:text-gray-300 font-medium">
          {{ dateInfo.hijri.day }} {{ dateInfo.hijri.monthName }} {{ dateInfo.hijri.year }}
        </div>
        <button @click="copyDate(`${dateInfo.hijri.year}/${dateInfo.hijri.month}/${dateInfo.hijri.day}`)" class="btn-icon" title="کپی">
          📋
        </button>
      </div>

      <!-- Gregorian Row -->
      <div class="flex flex-col md:flex-row gap-4 items-end">
        <div class="flex-1 w-full">
          <label class="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">میلادی (Gregorian)</label>
          <div class="flex gap-2" dir="ltr">
            <input type="number" v-model="gregorianInput.y" class="input-field w-20" placeholder="Year" @change="convertFromGregorian">
            <span class="self-center">/</span>
            <input type="number" v-model="gregorianInput.m" class="input-field w-16" placeholder="Month" @change="convertFromGregorian">
            <span class="self-center">/</span>
            <input type="number" v-model="gregorianInput.d" class="input-field w-16" placeholder="Day" @change="convertFromGregorian">
          </div>
        </div>
        <div class="text-left min-w-[150px] pb-2 text-gray-700 dark:text-gray-300 font-medium">
          {{ dateInfo.gregorian.dayName }}, {{ dateInfo.gregorian.day }} {{ dateInfo.gregorian.monthName }} {{ dateInfo.gregorian.year }}
        </div>
        <button @click="copyDate(`${dateInfo.gregorian.year}-${dateInfo.gregorian.month}-${dateInfo.gregorian.day}`)" class="btn-icon" title="کپی">
          📋
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.input-field {
  @apply bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition;
}
.btn-icon {
  @apply p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-gray-700 rounded-lg transition;
}
</style>
