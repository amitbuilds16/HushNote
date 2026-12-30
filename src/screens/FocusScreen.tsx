import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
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
  onSessionComplete: () => void;
};

type Mode = 'focus' | 'break';
const DURATIONS: Record<Mode, number> = { focus: 25 * 60, break: 5 * 60 };
const MODES: Mode[] = ['focus', 'break'];

const RING_SIZE = 236;
const STROKE_WIDTH = 10;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const FocusScreen = ({ palette, sessions, onSessionComplete }: Props) => {
  const [mode, setMode] = useState<Mode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(DURATIONS.focus);
  const [running, setRunning] = useState(false);
  const [segWidth, setSegWidth] = useState(0);

  const indicatorX = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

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
          if (mode === 'focus') {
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
    setSecondsLeft(DURATIONS[next]);
  };

  const reset = () => {
    hapticTap();
    setRunning(false);
    setSecondsLeft(DURATIONS[mode]);
  };

  const handleSegLayout = (e: LayoutChangeEvent) => {
    setSegWidth(e.nativeEvent.layout.width);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const total = DURATIONS[mode];
  const progress = (total - secondsLeft) / total;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const statusText = running
    ? mode === 'focus'
      ? 'Stay in flow'
      : 'Rest your eyes'
    : secondsLeft === 0
      ? 'Session complete'
      : 'Ready when you are';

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
                  style={[
                    styles.segmentText,
                    {
                      color: active ? palette.ink : palette.muted,
                      fontFamily: active ? FONTS.monoBold : FONTS.monoMedium,
                    },
                  ]}
                >
                  {item === 'focus' ? 'Focus · 25m' : 'Break · 5m'}
                </Text>
              </ScalePressable>
            );
          })}
        </View>
      </FadeSlideView>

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
              <Text style={[styles.modeSubLabel, { color: palette.muted }]}>
                {mode === 'focus' ? 'DEEP WORK' : 'SHORT BREAK'}
              </Text>
            </View>
          </View>

          {/* Controls inside hero card for calm unified focus */}
          <View style={styles.controls}>
            <ScalePressable
              accessibilityRole="button"
              onPress={() => {
                hapticTap();
                if (secondsLeft === 0) setSecondsLeft(DURATIONS[mode]);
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
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 112, gap: 16 },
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
    zIndex: 1,
  },
  segmentText: { fontSize: 12.5 },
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
