import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const canHaptic = Platform.OS === 'ios' || Platform.OS === 'android';

/**
 * Tactile feel helpers inspired by Artefact's haptics system.
 * Safe no-op on web or devices without haptic hardware.
 */
export const hapticTap = () => {
  if (!canHaptic) return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
};

export const hapticLight = () => {
  if (!canHaptic) return;
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => undefined);
};

export const hapticTick = () => {
  if (!canHaptic) return;
  void Haptics.selectionAsync().catch(() => undefined);
};

export const hapticSuccess = () => {
  if (!canHaptic) return;
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
};
