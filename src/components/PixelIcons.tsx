import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Signature HushNote mark (kept subtly geometric inside a rounded pill badge).
export const HushNoteLogo = ({ size = 20, color = '#FFFFFF' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 8 8" fill="none">
    <Rect x={1} y={1} width={6} height={5} rx={0.4} fill={color} />
    <Rect x={2} y={2.2} width={1} height={1} fill="rgba(0,0,0,0.35)" />
    <Rect x={3.8} y={2.2} width={2.2} height={1} fill="rgba(0,0,0,0.35)" />
    <Rect x={2} y={4} width={4} height={0.9} fill="rgba(0,0,0,0.35)" />
    <Rect x={0.5} y={6.5} width={7} height={0.8} rx={0.4} fill={color} />
  </Svg>
);

export const CheckIcon = ({ size = 14, color = '#FFFFFF', strokeWidth = 2.4 }: { size?: number; color?: string; strokeWidth?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12.5l4.5 4.5L19 7.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const PlusIcon = ({ size = 18, color = '#FFFFFF', strokeWidth = 2.2 }: { size?: number; color?: string; strokeWidth?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const TrashIcon = ({ size = 16, color = '#6E5B4C' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2m3 0l-.8 12a2 2 0 01-2 1.85H8.8A2 2 0 016.8 19L6 7"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const TasksNavIcon = ({ size = 18, color = '#1F1A16', active = false }: { size?: number; color?: string; active?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x={3.5}
      y={3.5}
      width={17}
      height={17}
      rx={5}
      stroke={color}
      strokeWidth={active ? 2.1 : 1.75}
    />
    <Path
      d="M8 12.3l2.6 2.6L16 9.5"
      stroke={color}
      strokeWidth={active ? 2.2 : 1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const NotesNavIcon = ({ size = 18, color = '#1F1A16', active = false }: { size?: number; color?: string; active?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.5 3.5h8.2L19 7.8v11.7a1 1 0 01-1 1H6.5a1 1 0 01-1-1v-15a1 1 0 011-1z"
      stroke={color}
      strokeWidth={active ? 2.1 : 1.75}
      strokeLinejoin="round"
    />
    <Path d="M14 3.8V8h4.2" stroke={color} strokeWidth={active ? 2 : 1.65} strokeLinejoin="round" />
    <Path
      d="M9 12.5h6M9 16h4"
      stroke={color}
      strokeWidth={active ? 2 : 1.7}
      strokeLinecap="round"
    />
  </Svg>
);

export const FocusNavIcon = ({ size = 18, color = '#1F1A16', active = false }: { size?: number; color?: string; active?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx={12} cy={12} r={8.5} stroke={color} strokeWidth={active ? 2.1 : 1.75} />
    <Path
      d="M12 7.5V12l3 2"
      stroke={color}
      strokeWidth={active ? 2.1 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const PlayIcon = ({ size = 18, color = '#FFFFFF' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M7.5 5.2L19 12 7.5 18.8V5.2z" fill={color} />
  </Svg>
);

export const PauseIcon = ({ size = 18, color = '#FFFFFF' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={6.5} y={5} width={4} height={14} rx={1.5} fill={color} />
    <Rect x={13.5} y={5} width={4} height={14} rx={1.5} fill={color} />
  </Svg>
);

export const ResetIcon = ({ size = 17, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4.5 12a7.5 7.5 0 102.2-5.3L4.5 9"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M4.5 4.5V9H9" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const EditIcon = ({ size = 15, color = '#6E5B4C' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 20h4l10.2-10.2a2.1 2.1 0 00-3-3L5 17v3z"
      stroke={color}
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M13.5 6.5l4 4" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const LockIcon = ({ size = 16, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={5} y={10.5} width={14} height={10} rx={2.5} stroke={color} strokeWidth={1.9} />
    <Path
      d="M8.5 10.5V7.8a3.5 3.5 0 117 0v2.7"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
    />
    <Circle cx={12} cy={15.5} r={1.3} fill={color} />
  </Svg>
);

export const UnlockIcon = ({ size = 16, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={5} y={10.5} width={14} height={10} rx={2.5} stroke={color} strokeWidth={1.9} />
    <Path
      d="M8.5 10.5V7.8a3.5 3.5 0 016.8-1.1"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
    />
    <Circle cx={12} cy={15.5} r={1.3} fill={color} />
  </Svg>
);

export const BackspaceIcon = ({ size = 20, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9.5 6H19a2 2 0 012 2v8a2 2 0 01-2 2H9.5L4 12l5.5-6z"
      stroke={color}
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M12.5 9.5l4 5M16.5 9.5l-4 5" stroke={color} strokeWidth={1.85} strokeLinecap="round" />
  </Svg>
);

export const CloseIcon = ({ size = 17, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const PixelLockIcon = ({ size = 26, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <Rect x={4} y={1} width={4} height={1} fill={color} />
    <Rect x={3} y={2} width={1} height={3} fill={color} />
    <Rect x={8} y={2} width={1} height={3} fill={color} />
    <Rect x={2} y={5} width={8} height={6} fill={color} />
    <Rect x={5.2} y={7.1} width={1.6} height={1.8} fill="rgba(0,0,0,0.35)" />
  </Svg>
);

export const BellIcon = ({ size = 15, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 9.5a6 6 0 10-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5z"
      stroke={color}
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M10.2 19.5a2 2 0 003.6 0"
      stroke={color}
      strokeWidth={1.85}
      strokeLinecap="round"
    />
  </Svg>
);

export const CalendarIcon = ({ size = 16, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x={3.5} y={5} width={17} height={15.5} rx={3.5} stroke={color} strokeWidth={1.85} />
    <Path d="M8 3.2v3.3M16 3.2v3.3M3.8 9.8h16.4" stroke={color} strokeWidth={1.85} strokeLinecap="round" />
    <Circle cx={12} cy={14.8} r={1.4} fill={color} />
  </Svg>
);

export const ChevronLeftIcon = ({ size = 18, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M14.5 6.5L9 12l5.5 5.5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const ChevronRightIcon = ({ size = 18, color = '#1F1A16' }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9.5 6.5L15 12l-5.5 5.5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

// Keep aliases for backward compatibility
export const PixelCheck = CheckIcon;
export const PixelTrash = TrashIcon;
export const PixelPlus = PlusIcon;
