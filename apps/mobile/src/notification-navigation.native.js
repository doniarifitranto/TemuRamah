import { useEffect } from 'react';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';

export function useNotificationNavigation() {
  useEffect(() => {
    function open(response) {
      const data = response?.notification?.request?.content?.data;
      if (data?.source !== 'temuramah') return;
      Notifications.clearLastNotificationResponse();
      if (data.kind === 'reminder' && typeof data.eventId === 'string') router.push(`/events/${data.eventId}`);
      else router.push('/notifications');
    }
    open(Notifications.getLastNotificationResponse());
    const listener = Notifications.addNotificationResponseReceivedListener(open);
    return () => listener.remove();
  }, []);
}
