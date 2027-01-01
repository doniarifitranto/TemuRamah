export async function loadReminderSetting() { return false; }
export async function saveReminderSetting() {
  throw new Error('Pengingat getar tersedia di aplikasi Android dan iOS.');
}
export function listenForReminderNotifications() { return () => {}; }
export async function reconcileReminders() {}
export async function syncPushRegistration() {}
export async function unregisterPushToken() {}
