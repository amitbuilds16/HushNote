import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CalendarModal } from '../components/CalendarModal';
import { AnimatedProgressBar, FadeSlideView, ScalePressable } from '../components/Motion';
import {
  BellIcon,
  CalendarIcon,
  CheckIcon,
  CloseIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
} from '../components/PixelIcons';
import { FONTS } from '../fonts';
import { hapticLight, hapticSuccess, hapticTap, hapticTick } from '../haptics';
import { DomainItem, EventItem, getDomainLabel, TagId, TaskItem } from '../models';
import { daysUntilDate, formatReminderShort } from '../notifications';
import { getDomainColors, glassChrome, Palette, softShadow } from '../theme';

type Props = {
  palette: Palette;
  tasks: TaskItem[];
  domains: DomainItem[];
  events: EventItem[];
  sessions: number;
  onAdd: (text: string, tag: TagId) => void;
  onUpdate: (id: string, text: string, tag: TagId, reminderAt?: string | null) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onClearDone: () => void;
  onAddDomain: (label: string, colorIdx: number) => DomainItem;
  onDeleteDomain: (id: TagId) => void;
  onAddEvent: (draft: Omit<EventItem, 'id' | 'notificationIds'>) => void;
  onDeleteEvent: (id: string) => void;
};

const TaskRow = ({
  task,
  palette,
  domains,
  index,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: TaskItem;
  palette: Palette;
  domains: DomainItem[];
  index: number;
  onToggle: (id: string) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (id: string) => void;
}) => {
  const tagColor = getDomainColors(palette, domains, task.tag);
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
            <View style={styles.metaRow}>
              <View style={[styles.inlineTag, { backgroundColor: tagColor.bg }]}>
                <View style={[styles.tagDot, { backgroundColor: tagColor.dot }]} />
                <Text style={[styles.inlineTagText, { color: tagColor.fg }]}>
                  {getDomainLabel(domains, task.tag)}
                </Text>
              </View>
              {task.reminderAt && !task.done ? (
                <View style={[styles.reminderBadge, { backgroundColor: palette.accentSoft }]}>
                  <BellIcon size={10} color={palette.accent} />
                  <Text style={[styles.reminderBadgeText, { color: palette.accent }]}>
                    {formatReminderShort(task.reminderAt)}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>

        <View style={styles.rowActions}>
          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${task.text}`}
            onPress={() => {
              hapticTap();
              onEdit(task);
            }}
            scaleTo={0.86}
            style={styles.actionBtn}
          >
            <EditIcon size={15} color={palette.muted} />
          </ScalePressable>

          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${task.text}`}
            onPress={() => {
              hapticLight();
              onDelete(task.id);
            }}
            scaleTo={0.86}
            style={styles.actionBtn}
          >
            <TrashIcon size={15} color={palette.muted} />
          </ScalePressable>
        </View>
      </View>
    </FadeSlideView>
  );
};

export const TasksScreen = ({
  palette,
  tasks,
  domains,
  events,
  sessions,
  onAdd,
  onUpdate,
  onToggle,
  onDelete,
  onClearDone,
  onAddDomain,
  onDeleteDomain,
  onAddEvent,
  onDeleteEvent,
}: Props) => {
  const [input, setInput] = useState('');
  const [newTag, setNewTag] = useState<TagId>(domains[0]?.id ?? 'study');
  const [filter, setFilter] = useState<'all' | TagId>('all');

  // Edit Task modal state
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editTag, setEditTag] = useState<TagId>('study');
  const [editReminderAt, setEditReminderAt] = useState<string | null>(null);

  // Calendar modal state
  const [calendarOpen, setCalendarOpen] = useState(false);

  // New Domain modal state
  const [domainModalOpen, setDomainModalOpen] = useState(false);
  const [domainDraft, setDomainDraft] = useState('');
  const [domainColorIdx, setDomainColorIdx] = useState(3);

  const nextEvent = useMemo(() => {
    const upcoming = events
      .map((ev) => ({ ev, days: daysUntilDate(ev.date) }))
      .filter((x) => x.days >= 0)
      .sort((a, b) => a.days - b.days);
    return upcoming[0] ?? null;
  }, [events]);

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

  const openEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setEditDraft(task.text);
    setEditTag(task.tag);
    setEditReminderAt(task.reminderAt ?? null);
  };

  const setReminderPreset = (preset: '1h' | 'tonight' | 'tomorrow' | '+1h' | 'clear') => {
    hapticTick();
    if (preset === 'clear') {
      setEditReminderAt(null);
      return;
    }
    const now = new Date();
    if (preset === '1h') {
      setEditReminderAt(new Date(now.getTime() + 60 * 60 * 1000).toISOString());
      return;
    }
    if (preset === 'tonight') {
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 0, 0, 0);
      if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
      setEditReminderAt(target.toISOString());
      return;
    }
    if (preset === 'tomorrow') {
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0, 0, 0);
      setEditReminderAt(target.toISOString());
      return;
    }
    // +1h from current selection or now
    const base = editReminderAt ? new Date(editReminderAt) : now;
    setEditReminderAt(new Date(base.getTime() + 60 * 60 * 1000).toISOString());
  };

  const saveEditTask = () => {
    if (!editingTask) return;
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    hapticSuccess();
    onUpdate(editingTask.id, trimmed, editTag, editReminderAt);
    setEditingTask(null);
  };

  const handleCreateDomain = () => {
    const trimmed = domainDraft.trim();
    if (!trimmed) return;
    hapticSuccess();
    const created = onAddDomain(trimmed, domainColorIdx);
    setNewTag(created.id);
    if (editingTask) setEditTag(created.id);
    setDomainDraft('');
    setDomainColorIdx((prev) => (prev + 1) % palette.tagSwatches.length);
    setDomainModalOpen(false);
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
    <View style={styles.root}>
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
            <View style={styles.headerRightGroup}>
              <ScalePressable
                accessibilityRole="button"
                accessibilityLabel="Open calendar"
                onPress={() => {
                  hapticTap();
                  setCalendarOpen(true);
                }}
                scaleTo={0.92}
                style={[
                  styles.calendarPill,
                  { backgroundColor: palette.glassBg, borderColor: palette.glassBorder },
                  softShadow(palette, 1),
                ]}
              >
                <CalendarIcon size={15} color={palette.inkSecondary} />
              </ScalePressable>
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
          </View>
        </FadeSlideView>

        {/* Upcoming Important Day Countdown Pill */}
        {nextEvent ? (
          <FadeSlideView delay={20} distance={6}>
            <ScalePressable
              accessibilityRole="button"
              onPress={() => {
                hapticTap();
                setCalendarOpen(true);
              }}
              scaleTo={0.98}
              style={[
                styles.upcomingPill,
                {
                  backgroundColor: palette.card,
                  borderColor: palette.border,
                },
                softShadow(palette, 1),
              ]}
            >
              <View
                style={[
                  styles.upcomingDot,
                  {
                    backgroundColor:
                      palette.tagSwatches[nextEvent.ev.colorIdx % palette.tagSwatches.length].dot,
                  },
                ]}
              />
              <Text numberOfLines={1} style={[styles.upcomingTitle, { color: palette.ink }]}>
                {nextEvent.ev.title}
              </Text>
              <View style={[styles.upcomingDaysBadge, { backgroundColor: palette.accentSoft }]}>
                <Text style={[styles.upcomingDaysText, { color: palette.accent }]}>
                  {nextEvent.days === 0
                    ? 'Today'
                    : nextEvent.days === 1
                      ? 'Tomorrow'
                      : `${nextEvent.days}d left`}
                </Text>
              </View>
            </ScalePressable>
          </FadeSlideView>
        ) : null}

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
        <FadeSlideView delay={70} distance={8}>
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
                style={[styles.input, { backgroundColor: palette.bgSubtle, color: palette.ink }]}
                value={input}
              />
              <ScalePressable
                accessibilityRole="button"
                accessibilityLabel="Add task"
                onPress={handleAdd}
                scaleTo={0.9}
                style={[
                  styles.addBtn,
                  { backgroundColor: canSubmit ? palette.accent : palette.barEmpty },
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
              {domains.map((dom) => {
                const active = newTag === dom.id;
                const colors = getDomainColors(palette, domains, dom.id);
                return (
                  <ScalePressable
                    key={dom.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      hapticTick();
                      setNewTag(dom.id);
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
                      {dom.label}
                    </Text>
                  </ScalePressable>
                );
              })}

              <ScalePressable
                accessibilityRole="button"
                accessibilityLabel="Create new domain"
                onPress={() => {
                  hapticTap();
                  setDomainModalOpen(true);
                }}
                scaleTo={0.92}
                style={[
                  styles.addDomainChip,
                  { borderColor: palette.border, backgroundColor: palette.bgSubtle },
                ]}
              >
                <PlusIcon size={12} color={palette.inkSecondary} strokeWidth={2.4} />
                <Text style={[styles.addDomainText, { color: palette.inkSecondary }]}>New</Text>
              </ScalePressable>
            </View>
          </View>
        </FadeSlideView>

        {/* Filter Pills */}
        <View style={styles.filterRow}>
          <View style={styles.filterChips}>
            <ScalePressable
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === 'all' }}
              onPress={() => {
                hapticTick();
                setFilter('all');
              }}
              scaleTo={0.94}
              style={[
                styles.filterBtn,
                {
                  backgroundColor: filter === 'all' ? palette.ink : palette.card,
                  borderColor: filter === 'all' ? palette.ink : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: filter === 'all' ? palette.bg : palette.inkSecondary },
                ]}
              >
                All
              </Text>
            </ScalePressable>

            {domains.map((dom) => {
              const active = filter === dom.id;
              return (
                <ScalePressable
                  key={dom.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onLongPress={() => {
                    if (!dom.builtIn) {
                      hapticLight();
                      if (filter === dom.id) setFilter('all');
                      onDeleteDomain(dom.id);
                    }
                  }}
                  onPress={() => {
                    hapticTick();
                    setFilter(dom.id);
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
                  <Text
                    style={[
                      styles.filterText,
                      { color: active ? palette.bg : palette.inkSecondary },
                    ]}
                  >
                    {dom.label}
                  </Text>
                </ScalePressable>
              );
            })}
          </View>

          {doneCount > 0 ? (
            <ScalePressable
              accessibilityRole="button"
              onPress={() => {
                hapticLight();
                onClearDone();
              }}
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
                domains={domains}
                index={idx}
                onDelete={onDelete}
                onEdit={openEditTask}
                onToggle={onToggle}
                palette={palette}
                task={task}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Edit Task Modal */}
      <Modal
        animationType="fade"
        onRequestClose={() => setEditingTask(null)}
        statusBarTranslucent
        transparent
        visible={Boolean(editingTask)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setEditingTask(null)} />
          <View
            style={[
              styles.modalCard,
              glassChrome(palette, true),
              { borderTopColor: palette.glassHighlight },
              softShadow(palette, 3),
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: palette.ink }]}>Edit task</Text>
              <ScalePressable
                accessibilityRole="button"
                accessibilityLabel="Close edit dialog"
                onPress={() => setEditingTask(null)}
                scaleTo={0.88}
                style={[styles.closeCircle, { backgroundColor: palette.bgSubtle }]}
              >
                <CloseIcon size={16} color={palette.inkSecondary} />
              </ScalePressable>
            </View>

            <TextInput
              accessibilityLabel="Edit task text"
              autoFocus
              multiline
              onChangeText={setEditDraft}
              onSubmitEditing={saveEditTask}
              placeholder="Task description..."
              placeholderTextColor={palette.muted}
              style={[
                styles.modalInput,
                { backgroundColor: palette.bgSubtle, color: palette.ink, borderColor: palette.borderSoft },
              ]}
              value={editDraft}
            />

            <View style={styles.tagSelectRow}>
              {domains.map((dom) => {
                const active = editTag === dom.id;
                const colors = getDomainColors(palette, domains, dom.id);
                return (
                  <ScalePressable
                    key={dom.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      hapticTick();
                      setEditTag(dom.id);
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
                      {dom.label}
                    </Text>
                  </ScalePressable>
                );
              })}
            </View>

            {/* Task Reminder Picker */}
            <View style={styles.reminderSection}>
              <View style={styles.reminderHeader}>
                <BellIcon size={13} color={editReminderAt ? palette.accent : palette.muted} />
                <Text
                  style={[
                    styles.reminderLabel,
                    { color: editReminderAt ? palette.accent : palette.muted },
                  ]}
                >
                  {editReminderAt ? formatReminderShort(editReminderAt) : 'Add reminder'}
                </Text>
              </View>
              <View style={styles.reminderPills}>
                <ScalePressable
                  onPress={() => setReminderPreset('1h')}
                  scaleTo={0.93}
                  style={[styles.presetPill, { backgroundColor: palette.bgSubtle }]}
                >
                  <Text style={[styles.presetPillText, { color: palette.inkSecondary }]}>In 1h</Text>
                </ScalePressable>
                <ScalePressable
                  onPress={() => setReminderPreset('tonight')}
                  scaleTo={0.93}
                  style={[styles.presetPill, { backgroundColor: palette.bgSubtle }]}
                >
                  <Text style={[styles.presetPillText, { color: palette.inkSecondary }]}>
                    Tonight 8 PM
                  </Text>
                </ScalePressable>
                <ScalePressable
                  onPress={() => setReminderPreset('tomorrow')}
                  scaleTo={0.93}
                  style={[styles.presetPill, { backgroundColor: palette.bgSubtle }]}
                >
                  <Text style={[styles.presetPillText, { color: palette.inkSecondary }]}>
                    Tmrw 9 AM
                  </Text>
                </ScalePressable>
                <ScalePressable
                  onPress={() => setReminderPreset('+1h')}
                  scaleTo={0.93}
                  style={[styles.presetPill, { backgroundColor: palette.bgSubtle }]}
                >
                  <Text style={[styles.presetPillText, { color: palette.inkSecondary }]}>+1h</Text>
                </ScalePressable>
                {editReminderAt ? (
                  <ScalePressable
                    onPress={() => setReminderPreset('clear')}
                    scaleTo={0.93}
                    style={[styles.presetPill, { backgroundColor: palette.dangerSoft }]}
                  >
                    <Text style={[styles.presetPillText, { color: palette.danger }]}>Clear</Text>
                  </ScalePressable>
                ) : null}
              </View>
            </View>

            <ScalePressable
              accessibilityRole="button"
              onPress={saveEditTask}
              scaleTo={0.96}
              style={[styles.saveBtn, { backgroundColor: palette.accent }]}
            >
              <Text style={[styles.saveBtnText, { color: palette.accentText }]}>Save changes</Text>
            </ScalePressable>
          </View>
        </View>
      </Modal>

      {/* New Custom Domain Modal */}
      <Modal
        animationType="fade"
        onRequestClose={() => setDomainModalOpen(false)}
        statusBarTranslucent
        transparent
        visible={domainModalOpen}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setDomainModalOpen(false)} />
          <View
            style={[
              styles.modalCard,
              glassChrome(palette, true),
              { borderTopColor: palette.glassHighlight },
              softShadow(palette, 3),
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: palette.ink }]}>New domain</Text>
              <ScalePressable
                accessibilityRole="button"
                accessibilityLabel="Close domain dialog"
                onPress={() => setDomainModalOpen(false)}
                scaleTo={0.88}
                style={[styles.closeCircle, { backgroundColor: palette.bgSubtle }]}
              >
                <CloseIcon size={16} color={palette.inkSecondary} />
              </ScalePressable>
            </View>

            <TextInput
              accessibilityLabel="Domain name"
              autoFocus
              maxLength={18}
              onChangeText={setDomainDraft}
              onSubmitEditing={handleCreateDomain}
              placeholder="e.g. Fitness, Reading, Work..."
              placeholderTextColor={palette.muted}
              returnKeyType="done"
              style={[
                styles.modalSingleInput,
                { backgroundColor: palette.bgSubtle, color: palette.ink, borderColor: palette.borderSoft },
              ]}
              value={domainDraft}
            />

            <View style={styles.swatchPickerRow}>
              {palette.tagSwatches.map((sw, idx) => {
                const active = domainColorIdx === idx;
                return (
                  <ScalePressable
                    key={idx}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      hapticTick();
                      setDomainColorIdx(idx);
                    }}
                    scaleTo={0.88}
                    style={[
                      styles.swatchPick,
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

            <Text style={[styles.domainHint, { color: palette.muted }]}>
              Tip: long-press a custom domain filter pill anytime to remove it.
            </Text>

            <ScalePressable
              accessibilityRole="button"
              onPress={handleCreateDomain}
              scaleTo={0.96}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: domainDraft.trim() ? palette.accent : palette.barEmpty,
                },
              ]}
            >
              <Text
                style={[
                  styles.saveBtnText,
                  { color: domainDraft.trim() ? palette.accentText : palette.muted },
                ]}
              >
                Create domain
              </Text>
            </ScalePressable>
          </View>
        </View>
      </Modal>
      {/* Calendar Modal */}
      <CalendarModal
        events={events}
        onAddEvent={onAddEvent}
        onClose={() => setCalendarOpen(false)}
        onDeleteEvent={onDeleteEvent}
        palette={palette}
        visible={calendarOpen}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 118, gap: 14 },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  greetingCopy: { gap: 2 },
  greetingTitle: { fontFamily: FONTS.pixelBold, fontSize: 25, letterSpacing: 0.2 },
  headerRightGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  calendarPill: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upcomingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  upcomingDot: { width: 8, height: 8, borderRadius: 999 },
  upcomingTitle: { flex: 1, fontFamily: FONTS.monoMedium, fontSize: 12.5 },
  upcomingDaysBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  upcomingDaysText: { fontFamily: FONTS.monoBold, fontSize: 10.5 },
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
  tagSelectRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
    minHeight: 30,
  },
  addDomainChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 30,
  },
  addDomainText: { fontFamily: FONTS.monoMedium, fontSize: 11 },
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
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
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
  reminderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  reminderBadgeText: { fontFamily: FONTS.monoMedium, fontSize: 10 },
  reminderSection: { gap: 7 },
  reminderHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reminderLabel: { fontFamily: FONTS.monoMedium, fontSize: 11.5 },
  reminderPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  presetPill: { borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  presetPillText: { fontFamily: FONTS.monoMedium, fontSize: 11 },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  actionBtn: {
    width: 34,
    height: 36,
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(12, 10, 14, 0.52)',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderRadius: 26,
    padding: 20,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontFamily: FONTS.pixelBold, fontSize: 22, letterSpacing: 0.2 },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 74,
    fontFamily: FONTS.mono,
    fontSize: 13.5,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  modalSingleInput: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 46,
    fontFamily: FONTS.mono,
    fontSize: 13.5,
  },
  swatchPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 2,
  },
  swatchPick: {
    width: 28,
    height: 28,
    borderRadius: 999,
    borderWidth: 2.5,
  },
  domainHint: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    lineHeight: 16,
  },
  saveBtn: {
    minHeight: 46,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontFamily: FONTS.monoBold, fontSize: 13.5 },
});
