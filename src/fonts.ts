import * as Font from 'expo-font';
import { FontDisplay } from 'expo-font';
import { useEffect, useState } from 'react';
import {
  PixelifySans_400Regular,
  PixelifySans_600SemiBold,
  PixelifySans_700Bold,
} from '@expo-google-fonts/pixelify-sans';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';

export const FONTS = {
  pixel: 'PixelifySans_400Regular',
  pixelSemi: 'PixelifySans_600SemiBold',
  pixelBold: 'PixelifySans_700Bold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

export function usePixelFonts(): boolean {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    void Font.loadAsync({
      [FONTS.pixel]: { uri: PixelifySans_400Regular, display: FontDisplay.SWAP },
      [FONTS.pixelSemi]: { uri: PixelifySans_600SemiBold, display: FontDisplay.SWAP },
      [FONTS.pixelBold]: { uri: PixelifySans_700Bold, display: FontDisplay.SWAP },
      [FONTS.mono]: { uri: JetBrainsMono_400Regular, display: FontDisplay.SWAP },
      [FONTS.monoMedium]: { uri: JetBrainsMono_500Medium, display: FontDisplay.SWAP },
      [FONTS.monoBold]: { uri: JetBrainsMono_700Bold, display: FontDisplay.SWAP },
    })
      .then(() => {
        if (mounted) setLoaded(true);
      })
      .catch(() => {
        if (mounted) setLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return loaded;
}
