import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { FONTS } from '../fonts';
import { hapticLight, hapticSuccess, hapticTap } from '../haptics';
import { hashPin } from '../storage';
import { glassChrome, Palette, softShadow } from '../theme';
import { ScalePressable } from './Motion';
import { BackspaceIcon, CloseIcon, PixelLockIcon } from './PixelIcons';

type Props = {
  visible: boolean;
  palette: Palette;
  savedPinHash: string | null;
  onClose: () => void;
  onUnlocked: () => void;
  onSetPin: (hash: string) => void;
};

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'DEL'] as const;
const PIN_LEN = 4;

/**
 * Aesthetic pixel-styled PIN dialer modal for locking/unlocking hidden notes.
 */
export const PixelPinModal = ({
  visible,
  palette,
  savedPinHash,
  onClose,
  onUnlocked,
  onSetPin,
}: Props) => {
  const isSetup = !savedPinHash;
  const [stage, setStage] = useState<'enter' | 'create' | 'confirm'>(isSetup ? 'create' : 'enter');
  const [firstPin, setFirstPin] = useState('');
  const [digits, setDigits] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const backdrop = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.94)).current;
  const shakeX = useRef(new Animated.Value(0)).current;
  const dotScales = useRef(Array.from({ length: PIN_LEN }, () => new Animated.Value(1))).current;

  useEffect(() => {
    if (!visible) return;
    setStage(!savedPinHash ? 'create' : 'enter');
    setFirstPin('');
    setDigits('');
    setErrorMsg('');
    backdrop.setValue(0);
    cardScale.setValue(0.94);
    Animated.parallel([
      Animated.timing(backdrop, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        speed: 22,
        bounciness: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [backdrop, cardScale, savedPinHash, visible]);

  const triggerShake = (message: string) => {
    hapticLight();
    setErrorMsg(message);
    Animated.sequence([
      Animated.timing(shakeX, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -7, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 7, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start(() => {
      setDigits('');
    });
  };

  const popDot = (idx: number) => {
    const val = dotScales[idx];
    if (!val) return;
    val.setValue(0.6);
    Animated.spring(val, {
      toValue: 1,
      speed: 28,
      bounciness: 14,
      useNativeDriver: true,
    }).start();
  };

  const handleComplete = (code: string) => {
    if (stage === 'create') {
      hapticTap();
      setFirstPin(code);
      setDigits('');
      setErrorMsg('');
      setStage('confirm');
      return;
    }

    if (stage === 'confirm') {
      if (code !== firstPin) {
        triggerShake('PINs did not match');
        return;
      }
      hapticSuccess();
      onSetPin(hashPin(code));
      onUnlocked();
      return;
    }

    // stage === 'enter'
    if (hashPin(code) !== savedPinHash) {
      triggerShake('Wrong PIN — try again');
      return;
    }
    hapticSuccess();
    onUnlocked();
  };

  const handleKey = (key: (typeof KEYS)[number]) => {
    setErrorMsg('');
    if (key === 'C') {
      hapticLight();
      setDigits('');
      return;
    }
    if (key === 'DEL') {
      hapticLight();
      setDigits((prev) => prev.slice(0, -1));
      return;
    }
    if (digits.length >= PIN_LEN) return;
    hapticTap();
    const next = digits + key;
    setDigits(next);
    popDot(next.length - 1);
    if (next.length === PIN_LEN) {
      setTimeout(() => handleComplete(next), 120);
    }
  };

  const heading =
    stage === 'create' ? 'SET VAULT PIN' : stage === 'confirm' ? 'CONFIRM PIN' : 'ENTER PIN';

  const subtitle = errorMsg
    ? errorMsg
    : stage === 'create'
      ? 'Pick 4 digits to lock hidden notes'
      : stage === 'confirm'
        ? 'Enter those same 4 digits again'
        : 'Unlock your private notes vault';

  return (
    <Modal animationType="none" onRequestClose={onClose} statusBarTranslucent transparent visible={visible}>
      <View style={styles.container}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: palette.backdrop, opacity: backdrop }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            glassChrome(palette, true),
            { borderTopColor: palette.glassHighlight },
            softShadow(palette, 3),
            { opacity: backdrop, transform: [{ scale: cardScale }] },
          ]}
        >
          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel="Close PIN dialer"
            onPress={onClose}
            scaleTo={0.88}
            style={[styles.closeBtn, { backgroundColor: palette.bgSubtle }]}
          >
            <CloseIcon size={16} color={palette.inkSecondary} />
          </ScalePressable>

          <View style={[styles.lockBadge, { backgroundColor: palette.accentSoft }]}>
            <PixelLockIcon size={28} color={palette.accent} />
          </View>

          <Text style={[styles.title, { color: palette.ink }]}>{heading}</Text>
          <Text style={[styles.subtitle, { color: errorMsg ? palette.danger : palette.muted }]}>
            {subtitle}
          </Text>

          {/* 4 Pixel Square PIN Slots */}
          <Animated.View style={[styles.pinRow, { transform: [{ translateX: shakeX }] }]}>
            {Array.from({ length: PIN_LEN }, (_, idx) => {
              const filled = idx < digits.length;
              return (
                <Animated.View
                  key={idx}
                  style={[
                    styles.pinBox,
                    {
                      backgroundColor: filled ? palette.accent : palette.bgSubtle,
                      borderColor: errorMsg
                        ? palette.danger
                        : filled
                          ? palette.accent
                          : palette.border,
                      transform: [{ scale: dotScales[idx] }],
                    },
                  ]}
                >
                  {filled ? (
                    <View style={[styles.pinCore, { backgroundColor: palette.accentText }]} />
                  ) : null}
                </Animated.View>
              );
            })}
          </Animated.View>

          {/* 3x4 Aesthetic Pixel Keypad */}
          <View style={styles.keypad}>
            {KEYS.map((key) => {
              const isAction = key === 'C' || key === 'DEL';
              return (
                <ScalePressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={key === 'DEL' ? 'Delete digit' : key === 'C' ? 'Clear PIN' : `Digit ${key}`}
                  onPress={() => handleKey(key)}
                  scaleTo={0.9}
                  style={[
                    styles.keyBtn,
                    {
                      backgroundColor: isAction ? palette.bgSubtle : palette.card,
                      borderColor: isAction ? palette.borderSoft : palette.border,
                    },
                    !isAction && softShadow(palette, 1),
                  ]}
                >
                  {key === 'DEL' ? (
                    <BackspaceIcon size={20} color={palette.inkSecondary} />
                  ) : (
                    <Text
                      style={[
                        styles.keyText,
                        {
                          color: key === 'C' ? palette.muted : palette.ink,
                          fontSize: key === 'C' ? 16 : 24,
                        },
                      ]}
                    >
                      {key}
                    </Text>
                  )}
                </ScalePressable>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderWidth: 1,
    borderRadius: 30,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 24,
    alignItems: 'center',
    position: 'relative',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontFamily: FONTS.pixelBold,
    fontSize: 24,
    letterSpacing: 0.8,
  },
  subtitle: {
    fontFamily: FONTS.mono,
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 4,
    minHeight: 16,
  },
  pinRow: {
    flexDirection: 'row',
    gap: 14,
    marginVertical: 20,
  },
  pinBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinCore: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  keypad: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  keyBtn: {
    width: '30.5%',
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontFamily: FONTS.pixelBold,
    letterSpacing: 0.4,
  },
});
