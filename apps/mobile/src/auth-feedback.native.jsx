import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Dialog } from 'heroui-native/dialog';
import { Button } from 'heroui-native/button';
import * as Haptics from 'expo-haptics';

const AuthFeedbackContext = createContext(() => {});

export function AuthFeedbackProvider({ children }) {
  const [feedback, setFeedback] = useState(null);
  const dismissTimer = useRef(null);

  function dismiss() {
    clearTimeout(dismissTimer.current);
    setFeedback(null);
  }

  function showFeedback(variant, label, description) {
    clearTimeout(dismissTimer.current);
    Haptics.notificationAsync(variant === 'danger'
      ? Haptics.NotificationFeedbackType.Error
      : Haptics.NotificationFeedbackType.Success).catch(() => {});
    setFeedback({ variant, label, description });
    dismissTimer.current = setTimeout(() => setFeedback(null), 5000);
  }

  useEffect(() => () => clearTimeout(dismissTimer.current), []);

  return (
    <AuthFeedbackContext.Provider value={showFeedback}>
      {children}
      <Dialog isOpen={!!feedback} onOpenChange={(open) => { if (!open) dismiss(); }}>
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content className="gap-4 rounded-3xl">
            <Dialog.Title>{feedback?.label}</Dialog.Title>
            <Dialog.Description>{feedback?.description}</Dialog.Description>
            <Button variant="primary" onPress={dismiss}>
              <Button.Label>Tutup</Button.Label>
            </Button>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </AuthFeedbackContext.Provider>
  );
}

export function useAuthFeedback() {
  return useContext(AuthFeedbackContext);
}
