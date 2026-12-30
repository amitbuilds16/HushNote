import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Palette } from '../theme';

type Props = {
  palette: Palette;
};

/**
 * Ultra-subtle atmospheric canvas inspired by Artefact's Aurora & Liquid Glass desk.
 * Adds soft ambient light pools behind floating cards plus a faint architectural dot grid.
 */
export const AmbientBackdrop = ({ palette }: Props) => {
  const glowA = palette.id === 'paper'
    ? '#E89B72'
    : palette.id === 'sage'
      ? '#7FA876'
      : '#E9A77B';

  const glowB = palette.id === 'paper'
    ? '#B8C9E8'
    : palette.id === 'sage'
      ? '#9CC0B5'
      : '#6C7CE0';

  const opacityA = palette.isDark ? 0.16 : 0.18;
  const opacityB = palette.isDark ? 0.13 : 0.14;
  const dotColor = palette.isDark ? 'rgba(255,255,255,0.055)' : 'rgba(31,26,22,0.05)';

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="glowTopRight" cx="85%" cy="10%" r="58%">
            <Stop offset="0%" stopColor={glowA} stopOpacity={opacityA} />
            <Stop offset="100%" stopColor={palette.bg} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="glowBottomLeft" cx="12%" cy="82%" r="55%">
            <Stop offset="0%" stopColor={glowB} stopOpacity={opacityB} />
            <Stop offset="100%" stopColor={palette.bg} stopOpacity={0} />
          </RadialGradient>
          <Pattern id="dotGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <Circle cx="12" cy="12" r="0.9" fill={dotColor} />
          </Pattern>
        </Defs>

        <Rect x="0" y="0" width="100%" height="100%" fill="url(#glowTopRight)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#glowBottomLeft)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#dotGrid)" />
      </Svg>
    </View>
  );
};
