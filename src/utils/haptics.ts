import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export async function triggerImpact(style: 'light' | 'medium' | 'heavy' = 'light'): Promise<void> {
  try {
    const map: Record<typeof style, ImpactStyle> = {
      light: ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy: ImpactStyle.Heavy,
    };
    await Haptics.impact({ style: map[style] });
  } catch {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      const ms = style === 'heavy' ? 45 : style === 'medium' ? 22 : 10;
      navigator.vibrate(ms);
    }
  }
}

export async function triggerAlertHaptic(type: 'success' | 'warning' | 'error'): Promise<void> {
  try {
    const map: Record<typeof type, NotificationType> = {
      success: NotificationType.Success,
      warning: NotificationType.Warning,
      error: NotificationType.Error,
    };
    await Haptics.notification({ type: map[type] });
  } catch {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(type === 'error' ? [60, 40, 80] : [25, 30, 25]);
    }
  }
}
