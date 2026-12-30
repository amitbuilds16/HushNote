import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AnimatedProgressBar, FadeSlideView, ScalePressable } from '../components/Motion';
import { CheckIcon, PlusIcon, TrashIcon } from '../components/PixelIcons';
import { FONTS } from '../fonts';
import { hapticLight, hapticSuccess, hapticTap, hapticTick } from '../haptics';
import { TAG_META, TagId, TaskItem } from '../models';
import { Palette, softShadow } from '../theme';

type Props = {
  palette: Palette;
  tasks: TaskItem[];
  sessions: number;
  onAdd: (text: string, tag: TagId) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onClearDone: () => void;
};

const TAGS: TagId[] = ['study', 'code', 'life'];

const TaskRow = ({
  task,
  palette,
  index,
  onToggle,
  onDelete,
}: {
  task: TaskItem;
  palette: Palette;
  index: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  const tagColor = palette.tags[task.tag];
  const checkScale = useRef(new Animated.Value(1)).current;

  const handleToggle = () => {
    if (task.done) {
      hapticLight();
    } else {
      hapticSuccess();
    }
    Animated.sequence([
      Animated.spring(checkScale, {
        toValue: 0.78,
        speed: 50,
        bounciness: 0,
        useNativeDriver: true,
      }),
      Animated.spring(checkScale, {
        toValue: 1,
        speed: 24,
        bounciness: 14,
        useNativeDriver: true,
      }),
    ]).start();
    onToggle(task.id);
  };

  return (
    <FadeSlideView delay={Math.min(index * 45, 220)} distance={10} duration={280}>
      <View
        style={[
          styles.taskCard,
          {
            backgroundColor: task.done ? palette.cardAlt : palette.card,
            borderColor: task.done ? palette.borderSoft : palette.border,
            opacity: task.done ? 0.68 : 1,
          },
          !task.done && softShadow(palette, 1),
        ]}
      >
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={task.text}
          accessibilityState={{ checked: task.done }}
          onPress={handleToggle}
          style={styles.taskMain}
        >
          <Animated.View
            style={[
              styles.checkbox,
              {
                backgroundColor: task.done ? palette.accent : 'transparent',
                borderColor: task.done ? palette.accent : palette.muted,
                transform: [{ scale: checkScale }],
              },
            ]}
          >
            {task.done ? <CheckIcon size={13} color={palette.accentText} strokeWidth={2.8} /> : null}
          </Animated.View>

          <View style={styles.taskCopy}>
            <Text
              style={[
                styles.taskText,
                { color: task.done ? palette.muted : palette.ink },
                task.done && styles.taskTextDone,
              ]}
            >
              {task.text}
            </Text>
            <View style={[styles.inlineTag, { backgroundColor: tagColor.bg }]}>
              <View style={[styles.tagDot, { backgroundColor: tagColor.dot }]} />
              <Text style={[styles.inlineTagText, { color: tagColor.fg }]}>
                {TAG_META[task.tag].label}
              </Text>
            </View>
          </View>
        </Pressable>

        <ScalePressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${task.text}`}
          onPress={() => {
            hapticLight();
            onDelete(task.id);
          }}
          scaleTo={0.86}
          style={styles.deleteBtn}
        >
          <TrashIcon size={16} color={palette.muted} />
        </ScalePressable>
      </View>
    </FadeSlideView>
  );
};

export const TasksScreen = ({
  palette,
  tasks,
  sessions,
  onAdd,
  onToggle,
  onDelete,
  onClearDone,
}: Props) => {
  const [input, setInput] = useState('');
  const [newTag, setNewTag] = useState<TagId>('study');
  const [filter, setFilter] = useState<'all' | TagId>('all');

  const doneCount = tasks.filter((t) => t.done).length;
  const totalCount = tasks.length;
  const remainingCount = Math.max(0, totalCount - doneCount);
  const progress = totalCount > 0 ? doneCount / totalCount : 0;
  const percent = Math.round(progress * 100);
  const allDone = totalCount > 0 && remainingCount === 0;

  const visibleTasks = useMemo(
    () =>
      tasks
        .filter((t) => filter === 'all' || t.tag === filter)
        .sort((a, b) => Number(a.done) - Number(b.done)),
    [filter, tasks]
  );

  const handleAdd = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    hapticTap();
    onAdd(trimmed, newTag);
    setInput('');
  };

  const today = useMemo(() => {
    try {
      return new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Today';
    }
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const canSubmit = input.trim().length > 0;

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Calm Greeting Header */}
      <FadeSlideView delay={0} distance={6}>
        <View style={styles.greetingRow}>
          <View style={styles.greetingCopy}>
            <Text style={[styles.greetingTitle, { color: palette.ink }]}>{greeting}</Text>
            <Text style={[styles.dateLabel, { color: palette.muted }]}>{today}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: allDone ? palette.accent : palette.glassBg,
                borderColor: allDone ? 'transparent' : palette.glassBorder,
              },
              softShadow(palette, 1),
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                { color: allDone ? palette.accentText : palette.inkSecondary },
              ]}
            >
              {allDone ? 'All done' : `${remainingCount} left`}
            </Text>
          </View>
        </View>
      </FadeSlideView>

      {/* Hero Progress Card */}
      <FadeSlideView delay={40} distance={8}>
        <View
          style={[
            styles.progressCard,
            {
              backgroundColor: palette.glassStrong,
              borderColor: palette.glassBorder,
              borderTopColor: palette.glassHighlight,
            },
            softShadow(palette, 2),
          ]}
        >
          <View style={styles.progressHeader}>
            <View style={styles.progressTitleWrap}>
              <Text style={[styles.counterText, { color: palette.ink }]}>
                {doneCount} of {totalCount} completed
              </Text>
              <Text style={[styles.focusSub, { color: palette.muted }]}>
                {sessions === 0
                  ? 'Ready for your first focus block'
                  : `${sessions} focus ${sessions === 1 ? 'session' : 'sessions'} logged today`}
              </Text>
            </View>
            <View style={[styles.percentPill, { backgroundColor: palette.accentSoft }]}>
              <Text style={[styles.percentText, { color: palette.accent }]}>{percent}%</Text>
            </View>
          </View>
          <AnimatedProgressBar
            progress={progress}
            trackColor={palette.barEmpty}
            fillColor={palette.accent}
            height={8}
          />
        </View>
      </FadeSlideView>

      {/* Quick Add Capsule */}
      <FadeSlideView delay={50} distance={8}>
        <View
          style={[
            styles.addCard,
            { backgroundColor: palette.card, borderColor: palette.border },
            softShadow(palette, 1),
          ]}
        >
          <View style={styles.addRow}>
            <TextInput
              accessibilityLabel="New task"
              onChangeText={setInput}
              onSubmitEditing={handleAdd}
              placeholder="Write a task for today..."
              placeholderTextColor={palette.muted}
              returnKeyType="done"
              style={[
                styles.input,
                { backgroundColor: palette.bgSubtle, color: palette.ink },
              ]}
              value={input}
            />
            <ScalePressable
              accessibilityRole="button"
              accessibilityLabel="Add task"
              onPress={handleAdd}
              scaleTo={0.9}
              style={[
                styles.addBtn,
                {
                  backgroundColor: canSubmit ? palette.accent : palette.barEmpty,
                },
              ]}
            >
              <PlusIcon
                size={20}
                color={canSubmit ? palette.accentText : palette.muted}
                strokeWidth={2.4}
              />
            </ScalePressable>
          </View>

          <View style={styles.tagSelectRow}>
            {TAGS.map((tag) => {
              const active = newTag === tag;
              const colors = palette.tags[tag];
              return (
                <ScalePressable
                  key={tag}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    hapticTick();
                    setNewTag(tag);
                  }}
                  scaleTo={0.94}
                  style={[
                    styles.tagChip,
                    {
                      backgroundColor: active ? colors.bg : 'transparent',
                      borderColor: active ? 'transparent' : palette.borderSoft,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.tagDot,
                      { backgroundColor: active ? colors.dot : palette.muted, opacity: active ? 1 : 0.45 },
                    ]}
                  />
                  <Text style={[styles.tagChipText, { color: active ? colors.fg : palette.muted }]}>
                    {TAG_META[tag].label}
                  </Text>
                </ScalePressable>
              );
            })}
          </View>
        </View>
      </FadeSlideView>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        <View style={styles.filterChips}>
          {(['all', ...TAGS] as const).map((item) => {
            const active = filter === item;
            return (
              <ScalePressable
                key={item}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  hapticTick();
                  setFilter(item);
                }}
                scaleTo={0.94}
                style={[
                  styles.filterBtn,
                  {
                    backgroundColor: active ? palette.ink : palette.card,
                    borderColor: active ? palette.ink : palette.border,
                  },
                ]}
              >
                <Text style={[styles.filterText, { color: active ? palette.bg : palette.inkSecondary }]}>
                  {item === 'all' ? 'All' : TAG_META[item].label}
                </Text>
              </ScalePressable>
            );
          })}
        </View>

        {doneCount > 0 ? (
          <ScalePressable
            accessibilityRole="button"
            onPress={onClearDone}
            scaleTo={0.94}
            style={[styles.clearBtn, { backgroundColor: palette.accentSoft }]}
          >
            <Text style={[styles.clearText, { color: palette.accent }]}>Clear done</Text>
          </ScalePressable>
        ) : null}
      </View>

      {/* Task List */}
      {visibleTasks.length === 0 ? (
        <FadeSlideView delay={60}>
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: palette.ink }]}>All clear</Text>
            <Text style={[styles.emptyBody, { color: palette.muted }]}>
              Nothing pending here. Add one small step to keep your momentum going.
            </Text>
          </View>
        </FadeSlideView>
      ) : (
        <View style={styles.list}>
          {visibleTasks.map((task, idx) => (
            <TaskRow
              key={task.id}
              index={idx}
              onDelete={onDelete}
              onToggle={onToggle}
              palette={palette}
              task={task}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 118, gap: 14 },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    paddingTop: 2,
    paddingBottom: 2,
  },
  greetingCopy: { gap: 2 },
  greetingTitle: { fontFamily: FONTS.pixelBold, fontSize: 25, letterSpacing: 0.2 },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  statusBadgeText: { fontFamily: FONTS.monoBold, fontSize: 11.5 },
  progressCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitleWrap: { gap: 3, flexShrink: 1, paddingRight: 10 },
  dateLabel: { fontFamily: FONTS.mono, fontSize: 11.5, letterSpacing: 0.2 },
  focusSub: { fontFamily: FONTS.mono, fontSize: 11.5 },
  counterText: { fontFamily: FONTS.monoBold, fontSize: 16, letterSpacing: -0.2 },
  percentPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  percentText: { fontFamily: FONTS.monoBold, fontSize: 13 },
  addCard: {
    borderWidth: 1,
    borderRadius: 24,
    padding: 12,
    gap: 10,
  },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1,
    minHeight: 46,
    borderRadius: 16,
    paddingHorizontal: 14,
    fontFamily: FONTS.mono,
    fontSize: 13.5,
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagSelectRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minHeight: 30,
  },
  tagDot: { width: 6, height: 6, borderRadius: 999 },
  tagChipText: { fontFamily: FONTS.monoMedium, fontSize: 11.5 },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 2,
  },
  filterChips: { flexDirection: 'row', gap: 6, flexShrink: 1, flexWrap: 'wrap' },
  filterBtn: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    minHeight: 32,
    justifyContent: 'center',
  },
  filterText: { fontFamily: FONTS.monoMedium, fontSize: 11.5 },
  clearBtn: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 32,
    justifyContent: 'center',
    flexShrink: 0,
  },
  clearText: { fontFamily: FONTS.monoBold, fontSize: 11 },
  list: { gap: 10 },
  taskCard: {
    borderWidth: 1,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 6,
  },
  taskMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
    paddingVertical: 14,
    paddingLeft: 14,
    paddingRight: 4,
    minHeight: 58,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 999,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  taskCopy: { flex: 1, gap: 7 },
  taskText: { fontFamily: FONTS.monoMedium, fontSize: 13.5, lineHeight: 20 },
  taskTextDone: {
    fontFamily: FONTS.pixel,
    fontSize: 15.5,
    letterSpacing: 0.3,
    textDecorationLine: 'line-through',
  },
  inlineTag: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  inlineTagText: { fontFamily: FONTS.monoMedium, fontSize: 10.5 },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 24,
    paddingVertical: 36,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontFamily: FONTS.monoBold, fontSize: 16 },
  emptyBody: { fontFamily: FONTS.mono, fontSize: 12.5, textAlign: 'center', lineHeight: 19, maxWidth: 280 },
});
