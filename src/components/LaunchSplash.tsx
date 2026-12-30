import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { FONTS } from '../fonts';
import { Palette } from '../theme';

type Props = {
  palette: Palette;
  ready: boolean;
  fontsLoaded: boolean;
  onFinish: () => void;
};

/**
 * Cozy animated pixel kitten rendered cleanly with SVG rects (crisp at every DPI).
 */
const PixelKitten = ({
  bodyColor,
  earInnerColor,
  eyeColor,
  cheekColor,
  blink,
  tailUp,
}: {
  bodyColor: string;
  earInnerColor: string;
  eyeColor: string;
  cheekColor: string;
  blink: boolean;
  tailUp: boolean;
}) => (
  <Svg width={116} height={100} viewBox="0 0 20 17" fill="none">
    {/* Left & right ears */}
    <Rect x={3} y={1} width={2} height={1} fill={bodyColor} />
    <Rect x={3} y={2} width={3} height={2} fill={bodyColor} />
    <Rect x={4} y={2} width={1} height={1} fill={earInnerColor} />

    <Rect x={11} y={1} width={2} height={1} fill={bodyColor} />
    <Rect x={10} y={2} width={3} height={2} fill={bodyColor} />
    <Rect x={11} y={2} width={1} height={1} fill={earInnerColor} />

    {/* Head */}
    <Rect x={3} y={4} width={10} height={6} fill={bodyColor} />
    <Rect x={2} y={5} width={12} height={4} fill={bodyColor} />

    {/* Blinking eyes */}
    {blink ? (
      <>
        <Rect x={4} y={6.6} width={2} height={0.6} fill={eyeColor} />
        <Rect x={10} y={6.6} width={2} height={0.6} fill={eyeColor} />
      </>
    ) : (
      <>
        <Rect x={4.5} y={6} width={1.3} height={1.6} fill={eyeColor} />
        <Rect x={10.2} y={6} width={1.3} height={1.6} fill={eyeColor} />
        {/* Tiny eye shine */}
        <Rect x={4.8} y={6.2} width={0.45} height={0.45} fill="#FFFFFF" />
        <Rect x={10.5} y={6.2} width={0.45} height={0.45} fill="#FFFFFF" />
      </>
    )}

    {/* Cute nose & mouth */}
    <Rect x={7.5} y={7.4} width={1} height={0.6} fill={earInnerColor} />
    <Rect x={6.8} y={8.1} width={0.7} height={0.45} fill={eyeColor} />
    <Rect x={8.5} y={8.1} width={0.7} height={0.45} fill={eyeColor} />

    {/* Rosy cheeks */}
    <Rect x={3.1} y={7.7} width={1.2} height={0.7} fill={cheekColor} opacity={0.75} />
    <Rect x={11.7} y={7.7} width={1.2} height={0.7} fill={cheekColor} opacity={0.75} />

    {/* Cozy sitting body */}
    <Rect x={4} y={10} width={8} height={5} fill={bodyColor} />
    <Rect x={3} y={11} width={10} height={3} fill={bodyColor} />

    {/* Tiny front paws */}
    <Rect x={4.5} y={14.5} width={2} height={1} fill={bodyColor} />
    <Rect x={9.5} y={14.5} width={2} height={1} fill={bodyColor} />

    {/* Animated wagging tail */}
    {tailUp ? (
      <>
        <Rect x={13} y={12} width={2} height={1} fill={bodyColor} />
        <Rect x={15} y={10} width={1} height={2} fill={bodyColor} />
        <Rect x={16} y={8} width={1} height={2} fill={bodyColor} />
      </>
    ) : (
      <>
        <Rect x={13} y={13} width={3} height={1} fill={bodyColor} />
        <Rect x={16} y={11} width={1} height={2} fill={bodyColor} />
        <Rect x={17} y={10} width={1} height={1} fill={bodyColor} />
      </>
    )}
  </Svg>
);

const PixelSparkle = ({ size = 14, color }: { size?: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 5 5" fill="none">
    <Rect x={2} y={0} width={1} height={5} fill={color} />
    <Rect x={0} y={2} width={5} height={1} fill={color} />
  </Svg>
);

export const LaunchSplash = ({ palette, ready, fontsLoaded, onFinish }: Props) => {
  const [hidden, setHidden] = useState(false);
  const [blink, setBlink] = useState(false);
  const [tailUp, setTailUp] = useState(false);
  const [dotIdx, setDotIdx] = useState(0);

  const entranceOpacity = useRef(new Animated.Value(0)).current;
  const bounceY = useRef(new Animated.Value(0)).current;
  const sparkleOpacity = useRef(new Animated.Value(0.35)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const overlayY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Smooth entrance
    Animated.timing(entranceOpacity, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    // Gentle hopping kitten loop
    const hopLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceY, {
          toValue: -7,
          duration: 320,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bounceY, {
          toValue: 0,
          duration: 320,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    hopLoop.start();

    // Twinkling sparkles
    const sparkleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkleOpacity, {
          toValue: 1,
          duration: 480,
          useNativeDriver: true,
        }),
        Animated.timing(sparkleOpacity, {
          toValue: 0.25,
          duration: 480,
          useNativeDriver: true,
        }),
      ])
    );
    sparkleLoop.start();

    // Tail wag + loading blocks
    const tailTimer = setInterval(() => {
      setTailUp((prev) => !prev);
      setDotIdx((prev) => (prev + 1) % 3);
    }, 340);

    // Cute periodic blink
    const blinkTimer = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 1150);

    return () => {
      hopLoop.stop();
      sparkleLoop.stop();
      clearInterval(tailTimer);
      clearInterval(blinkTimer);
    };
  }, [bounceY, entranceOpacity, sparkleOpacity]);

  useEffect(() => {
    if (!ready) return;

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(overlayY, {
          toValue: -18,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {
        setHidden(true);
        onFinish();
      });
    }, 1350);

    return () => clearTimeout(timer);
  }, [onFinish, overlayOpacity, overlayY, ready]);

  if (hidden) return null;

  const bodyColor = palette.isDark ? '#F3ECE2' : '#2D2420';
  const eyeColor = palette.isDark ? '#1A1412' : '#FFFDF9';
  const earInnerColor = palette.accent;
  const cheekColor = '#F28B82';
  const sparkleColor = palette.accent;

  return (
    <Modal
      animationType="none"
      statusBarTranslucent
      transparent
      visible={!hidden}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.overlay,
          {
            backgroundColor: palette.bg,
            opacity: overlayOpacity,
            transform: [{ translateY: overlayY }],
          },
        ]}
      >
        <Animated.View style={[styles.center, { opacity: entranceOpacity }]}>
        <View style={styles.scene}>
          <Animated.View style={[styles.sparkleLeft, { opacity: sparkleOpacity }]}>
            <PixelSparkle size={12} color={sparkleColor} />
          </Animated.View>
          <Animated.View style={[styles.sparkleRight, { opacity: sparkleOpacity }]}>
            <PixelSparkle size={16} color={sparkleColor} />
          </Animated.View>

          <Animated.View style={{ transform: [{ translateY: bounceY }] }}>
            <PixelKitten
              blink={blink}
              bodyColor={bodyColor}
              cheekColor={cheekColor}
              earInnerColor={earInnerColor}
              eyeColor={eyeColor}
              tailUp={tailUp}
            />
          </Animated.View>

          {/* Subtle ground shadow dot line */}
          <View
            style={[
              styles.groundLine,
              { backgroundColor: palette.borderSoft },
            ]}
          />
        </View>

        <View style={styles.copy}>
          <Text
            style={[
              styles.title,
              {
                color: palette.ink,
                fontFamily: fontsLoaded ? FONTS.pixelBold : undefined,
                fontWeight: fontsLoaded ? undefined : '700',
              },
            ]}
          >
            HushNote
          </Text>
          <View style={styles.dotsRow}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.pixelDot,
                  {
                    backgroundColor: i === dotIdx ? palette.accent : palette.barEmpty,
                  },
                ]}
              />
            ))}
          </View>
        </View>
      </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    gap: 14,
  },
  scene: {
    width: 150,
    height: 112,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  sparkleLeft: {
    position: 'absolute',
    top: 16,
    left: 10,
  },
  sparkleRight: {
    position: 'absolute',
    top: 4,
    right: 12,
  },
  groundLine: {
    width: 72,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  copy: {
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 32,
    letterSpacing: 0.5,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  pixelDot: {
    width: 9,
    height: 9,
    borderRadius: 2,
  },
});
