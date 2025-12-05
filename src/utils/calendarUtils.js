import jalaali from 'jalaali-js';
import moment from 'moment-hijri';

// Configure moment-hijri to use English digits by default, we'll handle localization
moment.locale('en');

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

export const HIJRI_MONTHS = [
  'محرم', 'صفر', 'ربیع‌الاول', 'ربیع‌الثانی', 'جمادی‌الاول', 'جمادی‌الثانی',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذیقعده', 'ذیحجه'
];

export const GREGORIAN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const WEEK_DAYS = [
  { fa: 'شنبه', en: 'Saturday', id: 6 },
  { fa: 'یکشنبه', en: 'Sunday', id: 0 },
  { fa: 'دوشنبه', en: 'Monday', id: 1 },
  { fa: 'سه‌شنبه', en: 'Tuesday', id: 2 },
  { fa: 'چهارشنبه', en: 'Wednesday', id: 3 },
  { fa: 'پنج‌شنبه', en: 'Thursday', id: 4 },
  { fa: 'جمعه', en: 'Friday', id: 5 },
];

/**
 * Converts a Gregorian date to Jalali
 * @param {Date} date 
 * @returns {Object} { jy, jm, jd }
 */
export const toJalali = (date) => {
  return jalaali.toJalaali(date);
};

/**
 * Converts a Gregorian date to Hijri
 * @param {Date} date 
 * @returns {Object} { hy, hm, hd }
 */
export const toHijri = (date) => {
  const m = moment(date);
  return {
    hy: m.iYear(),
    hm: m.iMonth() + 1, // moment months are 0-indexed
    hd: m.iDate()
  };
};

/**
 * Converts Jalali to Gregorian
 * @param {number} jy 
 * @param {number} jm 
 * @param {number} jd 
 * @returns {Date}
 */
export const jalaliToGregorian = (jy, jm, jd) => {
  const g = jalaali.toGregorian(jy, jm, jd);
  return new Date(g.gy, g.gm - 1, g.gd);
};

/**
 * Converts Hijri to Gregorian
 * @param {number} hy 
 * @param {number} hm 
 * @param {number} hd 
 * @returns {Date}
 */
export const hijriToGregorian = (hy, hm, hd) => {
  return moment(`${hy}/${hm}/${hd}`, 'iYYYY/iM/iD').toDate();
};

/**
 * Get full date information for a given Gregorian date
 * @param {Date} date 
 */
export const getFullDateInfo = (date) => {
  const j = toJalali(date);
  const h = toHijri(date);
  
  return {
    gregorian: {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      monthName: GREGORIAN_MONTHS[date.getMonth()],
      dayName: date.toLocaleDateString('en-US', { weekday: 'long' })
    },
    jalali: {
      year: j.jy,
      month: j.jm,
      day: j.jd,
      monthName: PERSIAN_MONTHS[j.jm - 1],
      dayName: WEEK_DAYS.find(d => d.id === (date.getDay() + 1) % 7)?.fa // Adjusting for Saturday start
    },
    hijri: {
      year: h.hy,
      month: h.hm,
      day: h.hd,
      monthName: HIJRI_MONTHS[h.hm - 1]
    },
    timestamp: date.getTime()
  };
};

export const getMonthDays = (year, month, type = 'jalali') => {
  const days = [];
  
  if (type === 'jalali') {
    const daysInMonth = jalaali.jalaaliMonthLength(year, month);
    // Find the day of the week for the 1st of the month
    const firstDayGregorian = jalaliToGregorian(year, month, 1);
    const startDayOfWeek = (firstDayGregorian.getDay() + 1) % 7; // 0 = Saturday, 1 = Sunday, ...

    // Add empty slots for days before the 1st
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
  }
  // Implement logic for other calendars if needed for grid view
  
  return days;
};
