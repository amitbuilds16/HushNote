import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AmbientBackdrop } from './src/components/AmbientBackdrop';
import { LaunchSplash } from './src/components/LaunchSplash';
import { ScalePressable } from './src/components/Motion';
import {
  FocusNavIcon,
  NotesNavIcon,
  HushNoteLogo,
  TasksNavIcon,
} from './src/components/PixelIcons';
import { FONTS, usePixelFonts } from './src/fonts';
import { hapticTick } from './src/haptics';
import { DEFAULT_DOMAINS, DomainItem, EventItem, NoteItem, PaletteId, TabId, TagId, TaskItem } from './src/models';
import {
  cancelNotification,
  cancelNotifications,
  configureNotifications,
  scheduleEventReminders,
  scheduleTaskReminder,
} from './src/notifications';
import { FocusScreen } from './src/screens/FocusScreen';
import { NotesScreen } from './src/screens/NotesScreen';
import { TasksScreen } from './src/screens/TasksScreen';
import {
  loadCustomFocusMin,
  loadDomains,
  loadEvents,
  loadFocusSessions,
  loadNotes,
  loadNotesPin,
  loadPalette,
  loadTasks,
  saveCustomFocusMin,
  saveDomains,
  saveEvents,
  saveFocusSessions,
  saveNotes,
  saveNotesPin,
  savePalette,
  saveTasks,
} from './src/storage';
import { glassChrome, nextPalette, PALETTE_ORDER, PALETTES, softShadow } from './src/theme';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'tasks', label: 'Today' },
  { id: 'notes', label: 'Notes' },
  { id: 'focus', label: 'Focus' },
];

export default function App() {
  const fontsLoaded = usePixelFonts();
  const [paletteId, setPaletteId] = useState<PaletteId>('paper');
  const [tab, setTab] = useState<TabId>('tasks');
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [domains, setDomains] = useState<DomainItem[]>(DEFAULT_DOMAINS);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [sessions, setSessions] = useState(0);
  const [customMinutes, setCustomMinutes] = useState(45);
  const [notesPinHash, setNotesPinHash] = useState<string | null>(null);
  const [dataReady, setDataReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [dockWidth, setDockWidth] = useState(0);

  const palette = PALETTES[paletteId];
  const activeTabIndex = TABS.findIndex((t) => t.id === tab);

  // Sliding pill indicator for the floating glass dock
  const indicatorX = useRef(new Animated.Value(0)).current;
  // Screen transition animation
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const contentY = useRef(new Animated.Value(0)).current;

  const DOCK_PAD = 5;
  const segmentWidth = dockWidth > 0 ? (dockWidth - DOCK_PAD * 2) / TABS.length : 0;

  useEffect(() => {
    if (segmentWidth <= 0) return;
    Animated.spring(indicatorX, {
      toValue: activeTabIndex * segmentWidth,
      useNativeDriver: true,
      speed: 22,
      bounciness: 6,
    }).start();
  }, [activeTabIndex, indicatorX, segmentWidth]);

  const handleTabPress = useCallback(
    (next: TabId) => {
      if (next === tab) return;
      hapticTick();
      setTab(next);
      contentOpacity.setValue(0.35);
      contentY.setValue(10);
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(contentY, {
          toValue: 0,
          speed: 24,
          bounciness: 4,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [contentOpacity, contentY, tab]
  );

  const handleDockLayout = (e: LayoutChangeEvent) => {
    setDockWidth(e.nativeEvent.layout.width);
  };

  useEffect(() => {
    configureNotifications();
    void Promise.all([
      loadTasks(),
      loadNotes(),
      loadDomains(),
      loadEvents(),
      loadPalette(),
      loadFocusSessions(),
      loadCustomFocusMin(),
      loadNotesPin(),
    ]).then(
      ([
        loadedTasks,
        loadedNotes,
        loadedDomains,
        loadedEvents,
        loadedPalette,
        loadedSessions,
        loadedCustomMin,
        loadedPin,
      ]) => {
        setTasks(loadedTasks);
        setNotes(loadedNotes);
        setDomains(loadedDomains);
        setEvents(loadedEvents);
        setPaletteId(loadedPalette);
        setSessions(loadedSessions);
        setCustomMinutes(loadedCustomMin);
        setNotesPinHash(loadedPin);
        setDataReady(true);
      }
    );
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.body.style.backgroundColor = palette.bg;
      document.body.style.color = palette.ink;
      document.body.style.transition = 'background-color 280ms ease, color 280ms ease';
      document.title = 'HushNote — Minimal Tasks & Notes';
    }
  }, [palette.bg, palette.ink]);

  const cyclePalette = useCallback(() => {
    hapticTick();
    setPaletteId((prev) => {
      const next = nextPalette(prev);
      void savePalette(next);
      return next;
    });
  }, []);

  const addTask = useCallback((text: string, tag: TagId) => {
    setTasks((prev) => {
      const next = [
        { id: `t-${Date.now()}`, text, tag, done: false, createdAt: new Date().toISOString() },
        ...prev,
      ];
      void saveTasks(next);
      return next;
    });
  }, []);

  const updateTask = useCallback(
    (id: string, text: string, tag: TagId, reminderAt?: string | null) => {
      const existing = tasks.find((t) => t.id === id);
      const prevReminderId = existing?.reminderId;

      const apply = (nextReminderAt?: string, nextReminderId?: string) => {
        setTasks((prev) => {
          const next = prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  text,
                  tag,
                  reminderAt: nextReminderAt,
                  reminderId: nextReminderId,
                }
              : t
          );
          void saveTasks(next);
          return next;
        });
      };

      // Update immediately for instant UI responsiveness
      if (reminderAt === undefined) {
        apply(existing?.reminderAt, existing?.reminderId);
        return;
      }

      if (reminderAt === null) {
        void cancelNotification(prevReminderId);
        apply(undefined, undefined);
        return;
      }

      // Reschedule notification only if time or text changed
      if (reminderAt === existing?.reminderAt && text === existing?.text && prevReminderId) {
        apply(reminderAt, prevReminderId);
        return;
      }

      apply(reminderAt, undefined);
      void (async () => {
        await cancelNotification(prevReminderId);
        const newId = await scheduleTaskReminder(text, new Date(reminderAt));
        if (newId) {
          apply(reminderAt, newId);
        }
      })();
    },
    [tasks]
  );

  const addEvent = useCallback((draft: Omit<EventItem, 'id' | 'notificationIds'>) => {
    const newEvent: EventItem = {
      ...draft,
      id: `ev-${Date.now().toString(36)}`,
      notificationIds: [],
    };
    setEvents((prev) => {
      const next = [...prev, newEvent];
      void saveEvents(next);
      return next;
    });
    void scheduleEventReminders(newEvent).then((ids) => {
      if (ids.length === 0) return;
      setEvents((prev) => {
        const next = prev.map((ev) =>
          ev.id === newEvent.id ? { ...ev, notificationIds: ids } : ev
        );
        void saveEvents(next);
        return next;
      });
    });
  }, []);

  const deleteEvent = useCallback(
    (id: string) => {
      const target = events.find((ev) => ev.id === id);
      void cancelNotifications(target?.notificationIds);
      setEvents((prev) => {
        const next = prev.filter((ev) => ev.id !== id);
        void saveEvents(next);
        return next;
      });
    },
    [events]
  );

  const addDomain = useCallback((label: string, colorIdx: number): DomainItem => {
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom';
    const created: DomainItem = {
      id: `${slug}-${Date.now().toString(36)}`,
      label,
      colorIdx,
    };
    setDomains((prev) => {
      const next = [...prev, created];
      void saveDomains(next);
      return next;
    });
    return created;
  }, []);

  const deleteDomain = useCallback((id: TagId) => {
    setDomains((prev) => {
      const next = prev.filter((d) => d.id !== id || d.builtIn);
      void saveDomains(next);
      return next;
    });
    setTasks((prev) => {
      const next = prev.map((t) => (t.tag === id ? { ...t, tag: 'study' } : t));
      void saveTasks(next);
      return next;
    });
    setNotes((prev) => {
      const next = prev.map((n) => (n.tag === id ? { ...n, tag: 'study' } : n));
      void saveNotes(next);
      return next;
    });
  }, []);

  const handleChangeCustomMinutes = useCallback((minutes: number) => {
    setCustomMinutes(minutes);
    void saveCustomFocusMin(minutes);
  }, []);

  const handleSetPin = useCallback((hash: string) => {
    setNotesPinHash(hash);
    void saveNotesPin(hash);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => {
      const next = prev.map((t) => {
        if (t.id !== id) return t;
        const nextDone = !t.done;
        if (nextDone && t.reminderId) {
          void cancelNotification(t.reminderId);
          return { ...t, done: true, reminderId: undefined, reminderAt: undefined };
        }
        return { ...t, done: nextDone };
      });
      void saveTasks(next);
      return next;
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target?.reminderId) {
        void cancelNotification(target.reminderId);
      }
      const next = prev.filter((t) => t.id !== id);
      void saveTasks(next);
      return next;
    });
  }, []);

  const clearDoneTasks = useCallback(() => {
    setTasks((prev) => {
      const next = prev.filter((t) => !t.done);
      void saveTasks(next);
      return next;
    });
  }, []);

  const upsertNote = useCallback((note: NoteItem) => {
    setNotes((prev) => {
      const exists = prev.some((item) => item.id === note.id);
      const next = exists
        ? prev.map((item) => (item.id === note.id ? note : item))
        : [note, ...prev];
      void saveNotes(next);
      return next;
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => {
      const next = prev.filter((item) => item.id !== id);
      void saveNotes(next);
      return next;
    });
  }, []);

  const completeSession = useCallback(() => {
    setSessions((prev) => {
      const next = prev + 1;
      void saveFocusSessions(next);
      return next;
    });
  }, []);

  const ready = fontsLoaded && dataReady;

  const renderNavIcon = (id: TabId, color: string, active: boolean) => {
    if (id === 'tasks') return <TasksNavIcon size={18} color={color} active={active} />;
    if (id === 'notes') return <NotesNavIcon size={18} color={color} active={active} />;
    return <FocusNavIcon size={18} color={color} active={active} />;
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <StatusBar barStyle={palette.isDark ? 'light-content' : 'dark-content'} />
      {fontsLoaded ? (
        <SafeAreaView style={styles.safe}>
          <AmbientBackdrop palette={palette} />
          <View style={styles.shell}>
        {/* Calm Floating-Feel Header */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <View
              style={[
                styles.logoBox,
                { backgroundColor: palette.accent },
                softShadow(palette, 1),
              ]}
            >
              <HushNoteLogo size={18} color={palette.accentText} />
            </View>
            <View style={styles.brandCopy}>
              <Text style={[styles.brandTitle, { color: palette.ink }]}>HushNote</Text>
              <Text style={[styles.brandSub, { color: palette.muted }]}>Offline · Distraction-free</Text>
            </View>
          </View>

          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={`Theme: ${palette.name}. Tap to switch theme`}
            onPress={cyclePalette}
            scaleTo={0.94}
            style={[styles.themePill, glassChrome(palette), softShadow(palette, 1)]}
          >
            <View style={styles.swatchRow}>
              {PALETTE_ORDER.map((id) => {
                const active = id === paletteId;
                return (
                  <View
                    key={id}
                    style={[
                      styles.swatchDot,
                      {
                        backgroundColor: PALETTES[id].accent,
                        opacity: active ? 1 : 0.35,
                        transform: [{ scale: active ? 1.15 : 0.85 }],
                        borderColor: active ? palette.ink : 'transparent',
                      },
                    ]}
                  />
                );
              })}
            </View>
            <Text style={[styles.themeLabel, { color: palette.inkSecondary }]}>
              {palette.id.charAt(0).toUpperCase() + palette.id.slice(1)}
            </Text>
          </ScalePressable>
        </View>

        {/* Active Screen with Smooth Cross-Fade & Lift */}
        <Animated.View
          style={[
            styles.content,
            { opacity: contentOpacity, transform: [{ translateY: contentY }] },
          ]}
        >
          {tab === 'tasks' ? (
            <TasksScreen
              domains={domains}
              events={events}
              onAdd={addTask}
              onAddDomain={addDomain}
              onAddEvent={addEvent}
              onClearDone={clearDoneTasks}
              onDelete={deleteTask}
              onDeleteDomain={deleteDomain}
              onDeleteEvent={deleteEvent}
              onToggle={toggleTask}
              onUpdate={updateTask}
              palette={palette}
              sessions={sessions}
              tasks={tasks}
            />
          ) : tab === 'notes' ? (
            <NotesScreen
              domains={domains}
              notes={notes}
              onDelete={deleteNote}
              onSave={upsertNote}
              onSetPin={handleSetPin}
              palette={palette}
              savedPinHash={notesPinHash}
            />
          ) : (
            <FocusScreen
              customMinutes={customMinutes}
              onChangeCustomMinutes={handleChangeCustomMinutes}
              onSessionComplete={completeSession}
              palette={palette}
              sessions={sessions}
            />
          )}
        </Animated.View>

        {/* Floating Liquid-Glass Bottom Dock */}
        <View pointerEvents="box-none" style={styles.dockWrap}>
          <View
            onLayout={handleDockLayout}
            style={[
              styles.dock,
              glassChrome(palette, true),
              { borderTopColor: palette.glassHighlight },
              softShadow(palette, 2),
            ]}
          >
            {segmentWidth > 0 ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.activePill,
                  {
                    width: segmentWidth,
                    backgroundColor: palette.accent,
                    transform: [{ translateX: indicatorX }],
                  },
                  softShadow(palette, 1),
                ]}
              />
            ) : null}

            {TABS.map((item) => {
              const active = tab === item.id;
              const fg = active ? palette.accentText : palette.inkSecondary;
              return (
                <ScalePressable
                  key={item.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => handleTabPress(item.id)}
                  scaleTo={0.93}
                  style={styles.dockItem}
                >
                  {renderNavIcon(item.id, fg, active)}
                  <Text
                    style={[
                      styles.dockText,
                      {
                        color: fg,
                        fontFamily: active ? FONTS.monoBold : FONTS.monoMedium,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </ScalePressable>
              );
            })}
          </View>
        </View>
        </View>
        </SafeAreaView>
      ) : null}

      {!splashDone ? (
        <LaunchSplash
          fontsLoaded={fontsLoaded}
          onFinish={() => setSplashDone(true)}
          palette={palette}
          ready={ready}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 28) + 6 : 0,
  },
  shell: { flex: 1, width: '100%', maxWidth: 680, alignSelf: 'center', position: 'relative' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  brandCopy: { gap: 1 },
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { fontFamily: FONTS.pixelBold, fontSize: 21, letterSpacing: 0.2, lineHeight: 23 },
  brandSub: { fontFamily: FONTS.mono, fontSize: 10.5, letterSpacing: 0.3 },
  themePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    minHeight: 36,
  },
  swatchRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatchDot: { width: 8, height: 8, borderRadius: 999, borderWidth: 1 },
  themeLabel: { fontFamily: FONTS.monoMedium, fontSize: 11.5, letterSpacing: 0.2 },
  content: { flex: 1 },
  dockWrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: Platform.OS === 'android' ? 28 : 20,
    alignItems: 'center',
  },
  dock: {
    width: '100%',
    maxWidth: 360,
    flexDirection: 'row',
    padding: 5,
    borderRadius: 999,
    borderWidth: 1,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 5,
    borderRadius: 999,
  },
  dockItem: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 999,
    zIndex: 1,
  },
  dockText: { fontSize: 12.5, letterSpacing: 0.2 },
});
