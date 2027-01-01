import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FONTS } from '../fonts';
import { hapticLight, hapticSuccess, hapticTap, hapticTick } from '../haptics';
import { EventItem, NotifyOffset } from '../models';
import { daysUntilDate, formatDateKey, formatEventDateLabel } from '../notifications';
import { glassChrome, Palette, softShadow } from '../theme';
import { ScalePressable } from './Motion';
import {
  BellIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  TrashIcon,
} from './PixelIcons';

type Props = {
  visible: boolean;
  palette: Palette;
  events: EventItem[];
  onClose: () => void;
  onAddEvent: (draft: Omit<EventItem, 'id' | 'notificationIds'>) => void;
  onDeleteEvent: (id: string) => void;
};

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const OFFSET_OPTIONS: Array<{ value: NotifyOffset; label: string }> = [
  { value: 0, label: 'Same day' },
  { value: 1, label: '1d before' },
  { value: 3, label: '3d before' },
  { value: 7, label: '1w before' },
];

export const CalendarModal = ({
  visible,
  palette,
  events,
  onClose,
  onAddEvent,
  onDeleteEvent,
}: Props) => {
  const now = useMemo(() => new Date(), []);
  const todayKey = formatDateKey(now);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedKey, setSelectedKey] = useState(todayKey);

  // Add event draft
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [colorIdx, setColorIdx] = useState(0);
  const [offsets, setOffsets] = useState<NotifyOffset[]>([1, 0]);

  const backdrop = useRef(new Animated.Value(0)).current;
  const sheetY = useRef(new Animated.Value(36)).current;

  useEffect(() => {
    if (!visible) return;
    backdrop.setValue(0);
    sheetY.setValue(36);
    Animated.parallel([
      Animated.timing(backdrop, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(sheetY, {
        toValue: 0,
        speed: 22,
        bounciness: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, [backdrop, sheetY, visible]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, EventItem[]> = {};
    for (const ev of events) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return map;
  }, [events]);

  const selectedEvents = eventsByDate[selectedKey] ?? [];

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; key: string }> = [];
    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ day: null, key: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateKey = formatDateKey(new Date(viewYear, viewMonth, d));
      cells.push({ day: d, key: dateKey });
    }
    return cells;
  }, [viewMonth, viewYear]);

  const monthLabel = useMemo(
    () =>
      new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [viewMonth, viewYear]
  );

  const goPrevMonth = () => {
    hapticTick();
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    hapticTick();
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const toggleOffset = (val: NotifyOffset) => {
    hapticTick();
    setOffsets((prev) =>
      prev.includes(val) ? prev.filter((o) => o !== val) : [...prev, val].sort((a, b) => a - b)
    );
  };

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    hapticSuccess();
    onAddEvent({
      title: trimmed,
      date: selectedKey,
      note: note.trim() || undefined,
      colorIdx,
      notifyOffsets: offsets,
    });
    setTitle('');
    setNote('');
  };

  const selectedDaysAway = daysUntilDate(selectedKey);
  const selectedStatus =
    selectedDaysAway === 0
      ? 'Today'
      : selectedDaysAway === 1
        ? 'Tomorrow'
        : selectedDaysAway > 1
          ? `In ${selectedDaysAway} days`
          : `${Math.abs(selectedDaysAway)}d ago`;

  return (
    <Modal
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.container}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: palette.backdrop, opacity: backdrop }]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            glassChrome(palette, true),
            { borderTopColor: palette.glassHighlight },
            softShadow(palette, 3),
            { opacity: backdrop, transform: [{ translateY: sheetY }] },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.border }]} />

          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: palette.ink }]}>Calendar</Text>
              <Text style={[styles.subtitle, { color: palette.muted }]}>
                Mark important days & get notified early
              </Text>
            </View>
            <ScalePressable
              accessibilityRole="button"
              accessibilityLabel="Close calendar"
              onPress={onClose}
              scaleTo={0.88}
              style={[styles.closeBtn, { backgroundColor: palette.bgSubtle }]}
            >
              <CloseIcon size={16} color={palette.inkSecondary} />
            </ScalePressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Month Navigation */}
            <View style={[styles.monthCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <View style={styles.monthHeader}>
                <ScalePressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous month"
                  onPress={goPrevMonth}
                  scaleTo={0.88}
                  style={[styles.chevronBtn, { backgroundColor: palette.bgSubtle }]}
                >
                  <ChevronLeftIcon size={17} color={palette.inkSecondary} />
                </ScalePressable>

                <Text style={[styles.monthTitle, { color: palette.ink }]}>{monthLabel}</Text>

                <ScalePressable
                  accessibilityRole="button"
                  accessibilityLabel="Next month"
                  onPress={goNextMonth}
                  scaleTo={0.88}
                  style={[styles.chevronBtn, { backgroundColor: palette.bgSubtle }]}
                >
                  <ChevronRightIcon size={17} color={palette.inkSecondary} />
                </ScalePressable>
              </View>

              <View style={styles.weekdayRow}>
                {WEEKDAYS.map((wd, idx) => (
                  <Text key={idx} style={[styles.weekdayText, { color: palette.muted }]}>
                    {wd}
                  </Text>
                ))}
              </View>

              <View style={styles.grid}>
                {calendarCells.map((cell) => {
                  if (cell.day === null) {
                    return <View key={cell.key} style={styles.dayCell} />;
                  }
                  const isToday = cell.key === todayKey;
                  const isSelected = cell.key === selectedKey;
                  const dayEvents = eventsByDate[cell.key] ?? [];
                  return (
                    <ScalePressable
                      key={cell.key}
                      accessibilityRole="button"
                      accessibilityLabel={`${cell.day}, ${dayEvents.length} events`}
                      onPress={() => {
                        hapticTap();
                        setSelectedKey(cell.key);
                      }}
                      scaleTo={0.88}
                      style={[
                        styles.dayCell,
                        {
                          backgroundColor: isSelected
                            ? palette.accent
                            : isToday
                              ? palette.accentSoft
                              : 'transparent',
                          borderColor: isToday && !isSelected ? palette.accent : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          {
                            color: isSelected
                              ? palette.accentText
                              : isToday
                                ? palette.accent
                                : palette.ink,
                            fontFamily: isSelected || isToday ? FONTS.monoBold : FONTS.monoMedium,
                          },
                        ]}
                      >
                        {cell.day}
                      </Text>
                      {dayEvents.length > 0 ? (
                        <View style={styles.dotsRow}>
                          {dayEvents.slice(0, 3).map((ev) => (
                            <View
                              key={ev.id}
                              style={[
                                styles.eventDot,
                                {
                                  backgroundColor: isSelected
                                    ? palette.accentText
                                    : palette.tagSwatches[ev.colorIdx % palette.tagSwatches.length].dot,
                                },
                              ]}
                            />
                          ))}
                        </View>
                      ) : null}
                    </ScalePressable>
                  );
                })}
              </View>
            </View>

            {/* Selected Day Events */}
            <View style={styles.selectedHeader}>
              <Text style={[styles.selectedDate, { color: palette.ink }]}>
                {formatEventDateLabel(selectedKey)}
              </Text>
              <View style={[styles.statusPill, { backgroundColor: palette.bgSubtle }]}>
                <Text style={[styles.statusText, { color: palette.muted }]}>{selectedStatus}</Text>
              </View>
            </View>

            {selectedEvents.length > 0 ? (
              <View style={styles.eventList}>
                {selectedEvents.map((ev) => {
                  const sw = palette.tagSwatches[ev.colorIdx % palette.tagSwatches.length];
                  return (
                    <View
                      key={ev.id}
                      style={[
                        styles.eventCard,
                        { backgroundColor: palette.card, borderColor: palette.border },
                      ]}
                    >
                      <View style={[styles.eventAccentBar, { backgroundColor: sw.dot }]} />
                      <View style={styles.eventCopy}>
                        <Text style={[styles.eventTitle, { color: palette.ink }]}>{ev.title}</Text>
                        {ev.note ? (
                          <Text style={[styles.eventNote, { color: palette.muted }]}>{ev.note}</Text>
                        ) : null}
                        {ev.notifyOffsets.length > 0 ? (
                          <View style={styles.alertInfo}>
                            <BellIcon size={11} color={palette.accent} />
                            <Text style={[styles.alertInfoText, { color: palette.accent }]}>
                              {ev.notifyOffsets
                                .map((o) => (o === 0 ? 'Same day' : `${o}d before`))
                                .join(' · ')}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <ScalePressable
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${ev.title}`}
                        onPress={() => {
                          hapticLight();
                          onDeleteEvent(ev.id);
                        }}
                        scaleTo={0.86}
                        style={styles.deleteBtn}
                      >
                        <TrashIcon size={15} color={palette.muted} />
                      </ScalePressable>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {/* Mark Important Day Form */}
            <View style={[styles.formCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <Text style={[styles.formHeading, { color: palette.inkSecondary }]}>
                Mark this day as important
              </Text>
              <TextInput
                accessibilityLabel="Event title"
                onChangeText={setTitle}
                placeholder="e.g. Exam, Birthday, Deadline..."
                placeholderTextColor={palette.muted}
                style={[styles.input, { backgroundColor: palette.bgSubtle, color: palette.ink }]}
                value={title}
              />
              <TextInput
                accessibilityLabel="Event note (optional)"
                onChangeText={setNote}
                placeholder="Optional note..."
                placeholderTextColor={palette.muted}
                style={[styles.input, { backgroundColor: palette.bgSubtle, color: palette.ink }]}
                value={note}
              />

              {/* Color Swatches */}
              <View style={styles.swatchRow}>
                {palette.tagSwatches.map((sw, idx) => {
                  const active = colorIdx === idx;
                  return (
                    <ScalePressable
                      key={idx}
                      onPress={() => {
                        hapticTick();
                        setColorIdx(idx);
                      }}
                      scaleTo={0.88}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: sw.dot,
                          borderColor: active ? palette.ink : 'transparent',
                          transform: [{ scale: active ? 1.12 : 1 }],
                        },
                      ]}
                    />
                  );
                })}
              </View>

              {/* Advance Alert Pills */}
              <View style={styles.offsetsWrap}>
                <View style={styles.offsetsLabelRow}>
                  <BellIcon size={12} color={palette.muted} />
                  <Text style={[styles.offsetsLabel, { color: palette.muted }]}>
                    Notify at 9:00 AM:
                  </Text>
                </View>
                <View style={styles.offsetsRow}>
                  {OFFSET_OPTIONS.map((opt) => {
                    const active = offsets.includes(opt.value);
                    return (
                      <ScalePressable
                        key={opt.value}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: active }}
                        onPress={() => toggleOffset(opt.value)}
                        scaleTo={0.93}
                        style={[
                          styles.offsetPill,
                          {
                            backgroundColor: active ? palette.accentSoft : palette.bgSubtle,
                            borderColor: active ? palette.accent : palette.borderSoft,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.offsetText,
                            { color: active ? palette.accent : palette.muted },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </ScalePressable>
                    );
                  })}
                </View>
              </View>

              <ScalePressable
                accessibilityRole="button"
                onPress={handleSave}
                scaleTo={0.96}
                style={[
                  styles.saveBtn,
                  { backgroundColor: title.trim() ? palette.accent : palette.barEmpty },
                ]}
              >
                <Text
                  style={[
                    styles.saveBtnText,
                    { color: title.trim() ? palette.accentText : palette.muted },
                  ]}
                >
                  Save important day
                </Text>
              </ScalePressable>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '88%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: { width: 40, height: 4, borderRadius: 999, alignSelf: 'center', marginBottom: 10 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontFamily: FONTS.pixelBold, fontSize: 24, letterSpacing: 0.2 },
  subtitle: { fontFamily: FONTS.mono, fontSize: 11 },
  closeBtn: { width: 34, height: 34, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { gap: 12, paddingBottom: 12 },
  monthCard: { borderWidth: 1, borderRadius: 22, padding: 12, gap: 8 },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chevronBtn: { width: 34, height: 34, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  monthTitle: { fontFamily: FONTS.monoBold, fontSize: 14.5 },
  weekdayRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 4 },
  weekdayText: { width: '14.28%', textAlign: 'center', fontFamily: FONTS.monoMedium, fontSize: 11 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: '14.28%',
    height: 40,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayText: { fontSize: 13 },
  dotsRow: { flexDirection: 'row', gap: 2 },
  eventDot: { width: 4, height: 4, borderRadius: 1 },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    paddingTop: 4,
  },
  selectedDate: { fontFamily: FONTS.monoBold, fontSize: 14 },
  statusPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontFamily: FONTS.monoMedium, fontSize: 11 },
  eventList: { gap: 8 },
  eventCard: {
    borderWidth: 1,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    paddingRight: 6,
  },
  eventAccentBar: { width: 5, alignSelf: 'stretch' },
  eventCopy: { flex: 1, paddingVertical: 11, paddingHorizontal: 12, gap: 3 },
  eventTitle: { fontFamily: FONTS.monoBold, fontSize: 13 },
  eventNote: { fontFamily: FONTS.mono, fontSize: 11.5 },
  alertInfo: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  alertInfoText: { fontFamily: FONTS.monoMedium, fontSize: 10.5 },
  deleteBtn: { width: 34, height: 34, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  formCard: { borderWidth: 1, borderRadius: 22, padding: 14, gap: 10 },
  formHeading: { fontFamily: FONTS.monoBold, fontSize: 12.5 },
  input: { borderRadius: 14, paddingHorizontal: 13, minHeight: 42, fontFamily: FONTS.mono, fontSize: 13 },
  swatchRow: { flexDirection: 'row', gap: 12, paddingVertical: 2 },
  swatch: { width: 24, height: 24, borderRadius: 999, borderWidth: 2 },
  offsetsWrap: { gap: 6 },
  offsetsLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  offsetsLabel: { fontFamily: FONTS.mono, fontSize: 11 },
  offsetsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  offsetPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  offsetText: { fontFamily: FONTS.monoMedium, fontSize: 11 },
  saveBtn: { minHeight: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  saveBtnText: { fontFamily: FONTS.monoBold, fontSize: 13 },
});
