import { Platform, ViewStyle } from 'react-native';
import { DomainItem, PaletteId } from './models';

export type TagColor = { bg: string; fg: string; dot: string };

export type Palette = {
  id: PaletteId;
  name: string;
  bg: string;
  bgSubtle: string;
  card: string;
  cardAlt: string;
  glassBg: string;
  glassStrong: string;
  glassBorder: string;
  glassHighlight: string;
  ink: string;
  inkSecondary: string;
  muted: string;
  border: string;
  borderSoft: string;
  shadow: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  barEmpty: string;
  danger: string;
  dangerSoft: string;
  backdrop: string;
  isDark: boolean;
  tags: Record<'study' | 'code' | 'life', TagColor>;
  tagSwatches: TagColor[];
};

export const PALETTES: Record<PaletteId, Palette> = {
  paper: {
    id: 'paper',
    name: 'Warm Paper',
    bg: '#F7F3EC',
    bgSubtle: '#EFE9DE',
    card: '#FFFFFF',
    cardAlt: '#F2ECE2',
    glassBg: 'rgba(255, 253, 249, 0.78)',
    glassStrong: 'rgba(255, 253, 249, 0.90)',
    glassBorder: 'rgba(43, 33, 24, 0.10)',
    glassHighlight: 'rgba(255, 255, 255, 0.85)',
    ink: '#1F1A16',
    inkSecondary: '#4A3F36',
    muted: '#7B6D60',
    border: 'rgba(31, 26, 22, 0.12)',
    borderSoft: 'rgba(31, 26, 22, 0.06)',
    shadow: 'rgba(43, 33, 24, 0.09)',
    accent: '#C95A33',
    accentSoft: 'rgba(201, 90, 51, 0.12)',
    accentText: '#FFFFFF',
    barEmpty: 'rgba(31, 26, 22, 0.08)',
    danger: '#C23B2B',
    dangerSoft: 'rgba(194, 59, 43, 0.10)',
    backdrop: 'rgba(25, 20, 16, 0.36)',
    isDark: false,
    tags: {
      study: { bg: '#FCEAE2', fg: '#9A3412', dot: '#EA580C' },
      code: { bg: '#E6EFFD', fg: '#1E40AF', dot: '#2563EB' },
      life: { bg: '#E5F4E7', fg: '#166534', dot: '#16A34A' },
    },
    tagSwatches: [
      { bg: '#FCEAE2', fg: '#9A3412', dot: '#EA580C' },
      { bg: '#E6EFFD', fg: '#1E40AF', dot: '#2563EB' },
      { bg: '#E5F4E7', fg: '#166534', dot: '#16A34A' },
      { bg: '#F2E8FD', fg: '#6B21A8', dot: '#9333EA' },
      { bg: '#FDF3D7', fg: '#92400E', dot: '#D97706' },
      { bg: '#FDE8EE', fg: '#9F1239', dot: '#E11D48' },
    ],
  },
  sage: {
    id: 'sage',
    name: 'Sage Glass',
    bg: '#E8EDE0',
    bgSubtle: '#DDE4D3',
    card: '#F7FAF2',
    cardAlt: '#E2E9D8',
    glassBg: 'rgba(247, 250, 242, 0.78)',
    glassStrong: 'rgba(247, 250, 242, 0.90)',
    glassBorder: 'rgba(31, 45, 28, 0.11)',
    glassHighlight: 'rgba(255, 255, 255, 0.72)',
    ink: '#1A2617',
    inkSecondary: '#394B34',
    muted: '#5D7057',
    border: 'rgba(26, 38, 23, 0.12)',
    borderSoft: 'rgba(26, 38, 23, 0.06)',
    shadow: 'rgba(26, 38, 23, 0.09)',
    accent: '#346237',
    accentSoft: 'rgba(52, 98, 55, 0.13)',
    accentText: '#F5FAF2',
    barEmpty: 'rgba(26, 38, 23, 0.09)',
    danger: '#B43F34',
    dangerSoft: 'rgba(180, 63, 52, 0.10)',
    backdrop: 'rgba(16, 26, 14, 0.38)',
    isDark: false,
    tags: {
      study: { bg: '#DCE8CC', fg: '#26421F', dot: '#4D7C0F' },
      code: { bg: '#D6E8E2', fg: '#134E4A', dot: '#0D9488' },
      life: { bg: '#EDE9CE', fg: '#5B4E12', dot: '#A16207' },
    },
    tagSwatches: [
      { bg: '#DCE8CC', fg: '#26421F', dot: '#4D7C0F' },
      { bg: '#D6E8E2', fg: '#134E4A', dot: '#0D9488' },
      { bg: '#EDE9CE', fg: '#5B4E12', dot: '#A16207' },
      { bg: '#E4DFEE', fg: '#4C336E', dot: '#7C3AED' },
      { bg: '#EDE0CE', fg: '#78350F', dot: '#B45309' },
      { bg: '#EEDCE0', fg: '#7F1D1D', dot: '#BE123C' },
    ],
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Glass',
    bg: '#0E0E13',
    bgSubtle: '#15151D',
    card: '#181822',
    cardAlt: '#21212E',
    glassBg: 'rgba(26, 26, 36, 0.72)',
    glassStrong: 'rgba(30, 30, 42, 0.88)',
    glassBorder: 'rgba(255, 255, 255, 0.11)',
    glassHighlight: 'rgba(255, 255, 255, 0.08)',
    ink: '#F4F1EC',
    inkSecondary: '#C9C4BC',
    muted: '#8D8996',
    border: 'rgba(255, 255, 255, 0.10)',
    borderSoft: 'rgba(255, 255, 255, 0.05)',
    shadow: 'rgba(0, 0, 0, 0.48)',
    accent: '#E9A77B',
    accentSoft: 'rgba(233, 167, 123, 0.16)',
    accentText: '#1A120C',
    barEmpty: 'rgba(255, 255, 255, 0.09)',
    danger: '#F28B82',
    dangerSoft: 'rgba(242, 139, 130, 0.14)',
    backdrop: 'rgba(0, 0, 0, 0.62)',
    isDark: true,
    tags: {
      study: { bg: 'rgba(233, 167, 123, 0.15)', fg: '#F6BE98', dot: '#E9A77B' },
      code: { bg: 'rgba(130, 177, 255, 0.14)', fg: '#A8CBFF', dot: '#60A5FA' },
      life: { bg: 'rgba(134, 219, 169, 0.14)', fg: '#9CE4B8', dot: '#4ADE80' },
    },
    tagSwatches: [
      { bg: 'rgba(233, 167, 123, 0.15)', fg: '#F6BE98', dot: '#E9A77B' },
      { bg: 'rgba(130, 177, 255, 0.14)', fg: '#A8CBFF', dot: '#60A5FA' },
      { bg: 'rgba(134, 219, 169, 0.14)', fg: '#9CE4B8', dot: '#4ADE80' },
      { bg: 'rgba(192, 132, 252, 0.16)', fg: '#D8B4FE', dot: '#C084FC' },
      { bg: 'rgba(251, 191, 36, 0.15)', fg: '#FDE68A', dot: '#FBBF24' },
      { bg: 'rgba(251, 113, 133, 0.15)', fg: '#FECDD3', dot: '#FB7185' },
    ],
  },
};

export const PALETTE_ORDER: PaletteId[] = ['paper', 'sage', 'midnight'];

export const nextPalette = (current: PaletteId): PaletteId => {
  const idx = PALETTE_ORDER.indexOf(current);
  return PALETTE_ORDER[(idx + 1) % PALETTE_ORDER.length];
};

// Soft ambient card elevation inspired by Artefact's floating surfaces.
export const softShadow = (palette: Palette, level: 1 | 2 | 3 = 1): ViewStyle => {
  const configs = {
    1: { y: 4, blur: 14, opacity: palette.isDark ? 0.32 : 0.07, elev: 2 },
    2: { y: 10, blur: 28, opacity: palette.isDark ? 0.45 : 0.10, elev: 6 },
    3: { y: 18, blur: 48, opacity: palette.isDark ? 0.60 : 0.16, elev: 12 },
  };
  const cfg = configs[level];
  return Platform.select<ViewStyle>({
    web: {
      boxShadow: palette.isDark
        ? `0 ${cfg.y}px ${cfg.blur}px rgba(0, 0, 0, ${cfg.opacity}), inset 0 1px 0 ${palette.glassHighlight}`
        : `0 ${cfg.y}px ${cfg.blur}px rgba(31, 26, 22, ${cfg.opacity}), 0 1px 2px rgba(31, 26, 22, 0.04)`,
    } as any,
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: cfg.y },
      shadowOpacity: cfg.opacity,
      shadowRadius: cfg.blur / 2,
      elevation: cfg.elev,
    },
  }) as ViewStyle;
};

// Frosted liquid-glass chrome styling (real CSS blur on web, crisp translucent surface on native).
export const glassChrome = (palette: Palette, strong = false): ViewStyle =>
  Platform.select<ViewStyle>({
    web: {
      backgroundColor: strong ? palette.glassStrong : palette.glassBg,
      backdropFilter: 'blur(20px) saturate(165%)',
      WebkitBackdropFilter: 'blur(20px) saturate(165%)',
      borderColor: palette.glassBorder,
    } as any,
    default: {
      backgroundColor: strong ? palette.glassStrong : palette.glassBg,
      borderColor: palette.glassBorder,
    },
  }) as ViewStyle;

export const getDomainColors = (
  palette: Palette,
  domains: DomainItem[],
  id: string
): TagColor => {
  const found = domains.find((d) => d.id === id);
  const idx = found ? found.colorIdx : 0;
  return palette.tagSwatches[idx % palette.tagSwatches.length];
};

// Kept for compatibility if referenced anywhere.
export const pixelShadow = (palette: Palette, offset = 2): ViewStyle =>
  softShadow(palette, offset >= 4 ? 2 : 1);
