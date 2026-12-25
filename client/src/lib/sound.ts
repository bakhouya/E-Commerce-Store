
let audio: HTMLAudioElement | null = null;

export const playNotificationSound = () => {
  try {
    if (!audio) {
      audio = new Audio('/sounds/notification.mp3');
      audio.volume = 0.5;
    }
    audio.currentTime = 0;
    audio.play().catch(() => {});
  } catch {}
};