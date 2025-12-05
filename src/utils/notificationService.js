const REMINDERS_KEY = 'app-reminders';

export const scheduleNotification = (title, body, date) => {
  // In a real app, we'd use a background process or local notifications
  // For this demo, we'll check periodically if the app is open
  
  // Save to local storage
  const reminders = getReminders();
  reminders.push({
    id: Date.now(),
    title,
    body,
    date: date.getTime(),
    shown: false
  });
  saveReminders(reminders);
};

export const getReminders = () => {
  const saved = localStorage.getItem(REMINDERS_KEY);
  return saved ? JSON.parse(saved) : [];
};

export const saveReminders = (reminders) => {
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
};

export const deleteReminder = (id) => {
  const reminders = getReminders().filter(r => r.id !== id);
  saveReminders(reminders);
};

export const checkReminders = () => {
  const reminders = getReminders();
  const now = Date.now();
  let changed = false;

  reminders.forEach(reminder => {
    if (!reminder.shown && reminder.date <= now) {
      // Show notification
      if (window.electronAPI) {
        window.electronAPI.showNotification(reminder.title, reminder.body);
      } else if (Notification.permission === 'granted') {
        new Notification(reminder.title, { body: reminder.body });
      }
      
      reminder.shown = true;
      changed = true;
    }
  });

  if (changed) {
    saveReminders(reminders);
  }
};

// Start checking loop
setInterval(checkReminders, 60000); // Check every minute

// Request permission
if (!window.electronAPI && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
  Notification.requestPermission();
}
