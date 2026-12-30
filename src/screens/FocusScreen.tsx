import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { FadeSlideView, ScalePressable } from '../components/Motion';
import { PauseIcon, PlayIcon, ResetIcon } from '../components/PixelIcons';
import { FONTS } from '../fonts';
import { hapticSuccess, hapticTap, hapticTick } from '../haptics';
import { Palette, softShadow } from '../theme';

type Props = {
  palette: Palette;
  sessions: number;
  customMinutes: number;
  onChangeCustomMinutes: (minutes: number) => void;
  onSessionComplete: () => void;
};

type Mode = 'focus' | 'break' | 'custom';
const MODES: Mode[] = ['focus', 'break', 'custom'];
const CUSTOM_PRESETS = [15, 30, 45, 60, 90];

const RING_SIZE = 232;
const STROKE_WIDTH = 10;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const FocusScreen = ({
  palette,
  sessions,
  customMinutes,
  onChangeCustomMinutes,
  onSessionComplete,
}: Props) => {
  const [mode, setMode] = useState<Mode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [segWidth, setSegWidth] = useState(0);
  const [customDraft, setCustomDraft] = useState(String(customMinutes));

  const indicatorX = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  const getDuration = (m: Mode, customMin = customMinutes) => {
    if (m === 'focus') return 25 * 60;
    if (m === 'break') return 5 * 60;
    return Math.max(1, Math.min(180, customMin)) * 60;
  };

  useEffect(() => {
    setCustomDraft(String(customMinutes));
  }, [customMinutes]);

  const SEG_PAD = 4;
  const itemWidth = segWidth > 0 ? (segWidth - SEG_PAD * 2) / MODES.length : 0;

  useEffect(() => {
    if (itemWidth <= 0) return;
    const idx = MODES.indexOf(mode);
    Animated.spring(indicatorX, {
      toValue: idx * itemWidth,
      useNativeDriver: true,
      speed: 22,
      bounciness: 6,
    }).start();
  }, [indicatorX, itemWidth, mode]);

  useEffect(() => {
    if (!running) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, running]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (mode !== 'break') {
            hapticSuccess();
            onSessionComplete();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [mode, onSessionComplete, running]);

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    hapticTick();
    setRunning(false);
    setMode(next);
    setSecondsLeft(getDuration(next));
  };

  const applyCustomMinutes = (mins: number) => {
    const clamped = Math.max(1, Math.min(180, Math.round(mins)));
    onChangeCustomMinutes(clamped);
    setCustomDraft(String(clamped));
    if (mode === 'custom' && !running) {
      setSecondsLeft(clamped * 60);
    }
  };

  const handleDraftSubmit = () => {
    const parsed = parseInt(customDraft, 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      hapticTick();
      applyCustomMinutes(parsed);
    } else {
      setCustomDraft(String(customMinutes));
    }
  };

  const reset = () => {
    hapticTap();
    setRunning(false);
    setSecondsLeft(getDuration(mode));
  };

  const handleSegLayout = (e: LayoutChangeEvent) => {
    setSegWidth(e.nativeEvent.layout.width);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const total = getDuration(mode);
  const progress = total > 0 ? (total - secondsLeft) / total : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const statusText = running
    ? mode === 'break'
      ? 'Rest your eyes'
      : 'Stay in flow'
    : secondsLeft === 0
      ? 'Session complete'
      : 'Ready when you are';

  const modeSubLabel =
    mode === 'focus' ? 'DEEP WORK' : mode === 'break' ? 'SHORT BREAK' : `CUSTOM · ${customMinutes}M`;

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Segmented Pill Mode Switcher */}
      <FadeSlideView delay={0} distance={8}>
        <View
          onLayout={handleSegLayout}
          style={[
            styles.segmentWrap,
            { backgroundColor: palette.cardAlt, borderColor: palette.border },
          ]}
        >
          {itemWidth > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.segmentActive,
                {
                  width: itemWidth,
                  backgroundColor: palette.card,
                  transform: [{ translateX: indicatorX }],
                },
                softShadow(palette, 1),
              ]}
            />
          ) : null}

          {MODES.map((item) => {
            const active = mode === item;
            const label =
              item === 'focus' ? 'Focus · 25m' : item === 'break' ? 'Break · 5m' : `Custom · ${customMinutes}m`;
            return (
              <ScalePressable
                key={item}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => switchMode(item)}
                scaleTo={0.96}
                style={styles.segmentBtn}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.segmentText,
                    {
                      color: active ? palette.ink : palette.muted,
                      fontFamily: active ? FONTS.monoBold : FONTS.monoMedium,
                    },
                  ]}
                >
                  {label}
                </Text>
              </ScalePressable>
            );
          })}
        </View>
      </FadeSlideView>

      {/* Custom Timer Picker (shown cleanly when Custom mode is active) */}
      {mode === 'custom' ? (
        <FadeSlideView delay={20} distance={6}>
          <View
            style={[
              styles.customCard,
              { backgroundColor: palette.card, borderColor: palette.border },
              softShadow(palette, 1),
            ]}
          >
            <View style={styles.customTop}>
              <Text style={[styles.customLabel, { color: palette.inkSecondary }]}>Duration (min)</Text>
              <View style={styles.stepperRow}>
                <ScalePressable
                  accessibilityRole="button"
                  accessibilityLabel="Decrease 5 minutes"
                  onPress={() => {
                    hapticTick();
                    applyCustomMinutes(customMinutes - 5);
                  }}
                  scaleTo={0.9}
                  style={[styles.stepBtn, { backgroundColor: palette.bgSubtle, borderColor: palette.borderSoft }]}
                >
                  <Text style={[styles.stepText, { color: palette.ink }]}>−5</Text>
                </ScalePressable>

                <TextInput
                  accessibilityLabel="Custom minutes"
                  keyboardType="number-pad"
                  maxLength={3}
                  onBlur={handleDraftSubmit}
                  onChangeText={setCustomDraft}
                  onSubmitEditing={handleDraftSubmit}
                  style={[
                    styles.customInput,
                    { backgroundColor: palette.bgSubtle, color: palette.ink, borderColor: palette.border },
                  ]}
                  value={customDraft}
                />

                <ScalePressable
                  accessibilityRole="button"
                  accessibilityLabel="Increase 5 minutes"
                  onPress={() => {
                    hapticTick();
                    applyCustomMinutes(customMinutes + 5);
                  }}
                  scaleTo={0.9}
                  style={[styles.stepBtn, { backgroundColor: palette.bgSubtle, borderColor: palette.borderSoft }]}
                >
                  <Text style={[styles.stepText, { color: palette.ink }]}>+5</Text>
                </ScalePressable>
              </View>
            </View>

            <View style={styles.presetsRow}>
              {CUSTOM_PRESETS.map((min) => {
                const active = customMinutes === min;
                return (
                  <ScalePressable
                    key={min}
                    accessibilityRole="button"
                    onPress={() => {
                      hapticTick();
                      applyCustomMinutes(min);
                    }}
                    scaleTo={0.93}
                    style={[
                      styles.presetPill,
                      {
                        backgroundColor: active ? palette.accent : palette.bgSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        { color: active ? palette.accentText : palette.inkSecondary },
                      ]}
                    >
                      {min}m
                    </Text>
                  </ScalePressable>
                );
              })}
            </View>
          </View>
        </FadeSlideView>
      ) : null}

      {/* Hero Circular Ring Timer Card */}
      <FadeSlideView delay={60} distance={10}>
        <View
          style={[
            styles.clockCard,
            { backgroundColor: palette.card, borderColor: palette.border },
            softShadow(palette, 2),
          ]}
        >
          <View style={[styles.statusPill, { backgroundColor: running ? palette.accentSoft : palette.bgSubtle }]}>
            <Animated.View
              style={[
                styles.statusDot,
                {
                  backgroundColor: running ? palette.accent : palette.muted,
                  opacity: running ? pulse : 0.6,
                },
              ]}
            />
            <Text style={[styles.statusText, { color: running ? palette.accent : palette.muted }]}>
              {statusText}
            </Text>
          </View>

          <View style={styles.ringWrap}>
            <Svg width={RING_SIZE} height={RING_SIZE} style={styles.ringSvg}>
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke={palette.barEmpty}
                strokeWidth={STROKE_WIDTH}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RADIUS}
                stroke={palette.accent}
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
              />
            </Svg>

            <View style={styles.digitsOverlay}>
              <Text
                style={[styles.digits, { color: palette.ink }]}
                accessibilityLabel={`${mm} minutes ${ss} seconds remaining`}
              >
                {mm}:{ss}
              </Text>
              <Text style={[styles.modeSubLabel, { color: palette.muted }]}>{modeSubLabel}</Text>
            </View>
          </View>

          <View style={styles.controls}>
            <ScalePressable
              accessibilityRole="button"
              onPress={() => {
                hapticTap();
                if (secondsLeft === 0) setSecondsLeft(getDuration(mode));
                setRunning((r) => !r);
              }}
              scaleTo={0.95}
              style={[
                styles.primaryBtn,
                { backgroundColor: palette.accent },
                softShadow(palette, 1),
              ]}
            >
              {running ? (
                <PauseIcon size={17} color={palette.accentText} />
              ) : (
                <PlayIcon size={17} color={palette.accentText} />
              )}
              <Text style={[styles.primaryText, { color: palette.accentText }]}>
                {running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}
              </Text>
            </ScalePressable>

            <ScalePressable
              accessibilityRole="button"
              accessibilityLabel="Reset timer"
              onPress={reset}
              scaleTo={0.92}
              style={[
                styles.resetBtn,
                { backgroundColor: palette.bgSubtle, borderColor: palette.borderSoft },
              ]}
            >
              <ResetIcon size={18} color={palette.inkSecondary} />
            </ScalePressable>
          </View>
        </View>
      </FadeSlideView>

      {/* Session Stats Card */}
      <FadeSlideView delay={120} distance={10}>
        <View
          style={[
            styles.statsCard,
            { backgroundColor: palette.card, borderColor: palette.border },
            softShadow(palette, 1),
          ]}
        >
          <View style={styles.statsTop}>
            <View style={styles.statsCopy}>
              <Text style={[styles.statsLabel, { color: palette.muted }]}>Completed today</Text>
              <Text style={[styles.statsValue, { color: palette.ink }]}>
                {sessions} {sessions === 1 ? 'session' : 'sessions'}
              </Text>
            </View>
            <View style={styles.sessionDots}>
              {Array.from({ length: Math.max(4, Math.min(8, sessions + 1)) }, (_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.sessionDot,
                    {
                      backgroundColor: idx < sessions ? palette.accent : palette.barEmpty,
                    },
                  ]}
                />
              ))}
            </View>
          </View>
          <Text style={[styles.statsTip, { color: palette.muted }]}>
            Zero ads. Zero distractions. One calm study block at a time.
          </Text>
        </View>
      </FadeSlideView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 118, gap: 14 },
  segmentWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 999,
    borderWidth: 1,
    position: 'relative',
  },
  segmentActive: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 999,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    paddingHorizontal: 4,
    zIndex: 1,
  },
  segmentText: { fontSize: 11 },
  customCard: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
    gap: 12,
  },
  customTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  customLabel: { fontFamily: FONTS.monoMedium, fontSize: 12 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    minWidth: 40,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  stepText: { fontFamily: FONTS.monoBold, fontSize: 12 },
  customInput: {
    width: 56,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: FONTS.monoBold,
    fontSize: 14,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 7,
    flexWrap: 'wrap',
  },
  presetPill: {
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  presetText: { fontFamily: FONTS.monoBold, fontSize: 11.5 },
  clockCard: {
    borderWidth: 1,
    borderRadius: 30,
    paddingVertical: 26,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 20,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusDot: { width: 7, height: 7, borderRadius: 999 },
  statusText: { fontFamily: FONTS.monoMedium, fontSize: 12 },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ringSvg: { position: 'absolute' },
  digitsOverlay: { alignItems: 'center', gap: 4 },
  digits: {
    fontFamily: FONTS.monoBold,
    fontSize: 52,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  modeSubLabel: {
    fontFamily: FONTS.monoMedium,
    fontSize: 10.5,
    letterSpacing: 1.8,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    maxWidth: 260,
  },
  primaryBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: { fontFamily: FONTS.monoBold, fontSize: 15 },
  resetBtn: {
    width: 50,
    height: 50,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
    gap: 10,
  },
  statsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  statsCopy: { gap: 2 },
  statsLabel: { fontFamily: FONTS.mono, fontSize: 11.5 },
  statsValue: { fontFamily: FONTS.monoBold, fontSize: 19, letterSpacing: -0.2 },
  sessionDots: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  sessionDot: { width: 10, height: 10, borderRadius: 999 },
  statsTip: { fontFamily: FONTS.mono, fontSize: 12, lineHeight: 18 },
});
