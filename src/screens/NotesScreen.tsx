import React, { useEffect, useRef, useState } from 'react';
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
import { FadeSlideView, ScalePressable } from '../components/Motion';
import {
  LockIcon,
  PlusIcon,
  TrashIcon,
  UnlockIcon,
} from '../components/PixelIcons';
import { PixelPinModal } from '../components/PixelPinModal';
import { FONTS } from '../fonts';
import { hapticLight, hapticSuccess, hapticTap, hapticTick } from '../haptics';
import { DomainItem, getDomainLabel, NoteItem } from '../models';
import { getDomainColors, glassChrome, Palette, softShadow } from '../theme';

type Props = {
  palette: Palette;
  notes: NoteItem[];
  domains: DomainItem[];
  savedPinHash: string | null;
  onSetPin: (hash: string) => void;
  onSave: (note: NoteItem) => void;
  onDelete: (id: string) => void;
};

function formatUpdated(iso: string): string {
  try {
    const date = new Date(iso);
    const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return 'Saved';
  }
}

export const NotesScreen = ({
  palette,
  notes,
  domains,
  savedPinHash,
  onSetPin,
  onSave,
  onDelete,
}: Props) => {
  const [editing, setEditing] = useState<NoteItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Hidden Vault state
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pendingHideAfterPin, setPendingHideAfterPin] = useState(false);

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const sheetY = useRef(new Animated.Value(48)).current;
  const sheetScale = useRef(new Animated.Value(0.96)).current;

  const hiddenCount = notes.filter((n) => n.hidden).length;
  const visibleNotes = notes.filter((n) => (vaultUnlocked ? Boolean(n.hidden) : !n.hidden));

  useEffect(() => {
    if (editing && !modalVisible) {
      setModalVisible(true);
      backdropOpacity.setValue(0);
      sheetY.setValue(48);
      sheetScale.setValue(0.96);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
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
        Animated.spring(sheetScale, {
          toValue: 1,
          speed: 22,
          bounciness: 4,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [backdropOpacity, editing, modalVisible, sheetScale, sheetY]);

  const closeEditor = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(sheetY, {
        toValue: 36,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(sheetScale, {
        toValue: 0.96,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setModalVisible(false);
      setEditing(null);
    });
  };

  const openNew = () => {
    hapticTap();
    setEditing({
      id: `note-${Date.now()}`,
      title: '',
      body: '',
      tag: domains[0]?.id ?? 'study',
      updatedAt: new Date().toISOString(),
      hidden: vaultUnlocked,
    });
  };

  const commit = (draft: NoteItem) => {
    const updated = { ...draft, updatedAt: new Date().toISOString() };
    setEditing(updated);
    if (updated.title.trim() || updated.body.trim()) {
      onSave(updated);
    }
  };

  const handleToggleVault = () => {
    hapticTap();
    if (vaultUnlocked) {
      setVaultUnlocked(false);
      return;
    }
    setPendingHideAfterPin(false);
    setPinModalOpen(true);
  };

  const handleToggleHideNote = () => {
    if (!editing) return;
    if (!editing.hidden && !savedPinHash) {
      hapticTap();
      setPendingHideAfterPin(true);
      setPinModalOpen(true);
      return;
    }
    hapticSuccess();
    const nextHidden = !editing.hidden;
    commit({ ...editing, hidden: nextHidden });
  };

  const handlePinUnlocked = () => {
    setPinModalOpen(false);
    if (pendingHideAfterPin && editing) {
      setPendingHideAfterPin(false);
      commit({ ...editing, hidden: true });
      return;
    }
    setVaultUnlocked(true);
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <FadeSlideView delay={0} distance={8}>
          <View style={styles.headerRow}>
            <View style={styles.headerCopy}>
              <Text style={[styles.sectionTitle, { color: palette.ink }]}>
                {vaultUnlocked ? 'Hidden vault' : 'Notes'}
              </Text>
              <Text style={[styles.sectionCount, { color: palette.muted }]}>
                {visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'} · auto-saved
              </Text>
            </View>

            <View style={styles.headerActions}>
              <ScalePressable
                accessibilityRole="button"
                accessibilityLabel={vaultUnlocked ? 'Lock hidden notes' : 'Open hidden notes'}
                onPress={handleToggleVault}
                scaleTo={0.93}
                style={[
                  styles.vaultBtn,
                  {
                    backgroundColor: vaultUnlocked ? palette.ink : palette.card,
                    borderColor: vaultUnlocked ? palette.ink : palette.border,
                  },
                  softShadow(palette, 1),
                ]}
              >
                {vaultUnlocked ? (
                  <UnlockIcon size={15} color={palette.bg} />
                ) : (
                  <LockIcon size={15} color={palette.inkSecondary} />
                )}
                <Text
                  style={[
                    styles.vaultBtnText,
                    { color: vaultUnlocked ? palette.bg : palette.inkSecondary },
                  ]}
                >
                  {vaultUnlocked ? 'Lock' : hiddenCount > 0 ? `Hidden (${hiddenCount})` : 'Vault'}
                </Text>
              </ScalePressable>

              <ScalePressable
                accessibilityRole="button"
                accessibilityLabel="Create new note"
                onPress={openNew}
                scaleTo={0.94}
                style={[styles.newBtn, { backgroundColor: palette.accent }, softShadow(palette, 1)]}
              >
                <PlusIcon size={16} color={palette.accentText} strokeWidth={2.5} />
                <Text style={[styles.newBtnText, { color: palette.accentText }]}>New</Text>
              </ScalePressable>
            </View>
          </View>
        </FadeSlideView>

        {visibleNotes.length === 0 ? (
          <FadeSlideView delay={60}>
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.emptyTitle, { color: palette.ink }]}>
                {vaultUnlocked ? 'Vault is empty' : 'No notes yet'}
              </Text>
              <Text style={[styles.emptyBody, { color: palette.muted }]}>
                {vaultUnlocked
                  ? 'Tap New to write a private note, or tap the lock icon inside any note to hide it here.'
                  : 'Capture formulas, reminders, or quick ideas. Everything stays offline on your device.'}
              </Text>
            </View>
          </FadeSlideView>
        ) : (
          <View style={styles.grid}>
            {visibleNotes.map((note, idx) => {
              const tagColor = getDomainColors(palette, domains, note.tag);
              return (
                <FadeSlideView key={note.id} delay={Math.min(idx * 50, 220)} distance={12}>
                  <ScalePressable
                    accessibilityRole="button"
                    accessibilityLabel={`Edit note ${note.title || 'Untitled'}`}
                    onPress={() => setEditing(note)}
                    scaleTo={0.985}
                    style={[
                      styles.card,
                      { backgroundColor: palette.card, borderColor: palette.border },
                      softShadow(palette, 1),
                    ]}
                  >
                    <View style={styles.cardTop}>
                      <View style={styles.cardTopLeft}>
                        <View style={[styles.tagPill, { backgroundColor: tagColor.bg }]}>
                          <View style={[styles.tagDot, { backgroundColor: tagColor.dot }]} />
                          <Text style={[styles.tagText, { color: tagColor.fg }]}>
                            {getDomainLabel(domains, note.tag)}
                          </Text>
                        </View>
                        {note.hidden ? (
                          <View style={[styles.hiddenBadge, { backgroundColor: palette.accentSoft }]}>
                            <LockIcon size={11} color={palette.accent} />
                          </View>
                        ) : null}
                      </View>
                      <View style={styles.cardMetaRight}>
                        <Text style={[styles.timestamp, { color: palette.muted }]}>
                          {formatUpdated(note.updatedAt)}
                        </Text>
                        <ScalePressable
                          accessibilityRole="button"
                          accessibilityLabel={`Delete note ${note.title || 'Untitled'}`}
                          onPress={(e) => {
                            e.stopPropagation();
                            hapticLight();
                            onDelete(note.id);
                          }}
                          scaleTo={0.85}
                          style={styles.trashBtn}
                        >
                          <TrashIcon size={15} color={palette.muted} />
                        </ScalePressable>
                      </View>
                    </View>
                    <Text numberOfLines={1} style={[styles.cardTitle, { color: palette.ink }]}>
                      {note.title.trim() || 'Untitled note'}
                    </Text>
                    <Text numberOfLines={3} style={[styles.cardBody, { color: palette.inkSecondary }]}>
                      {note.body.trim() || 'Tap to start writing...'}
                    </Text>
                  </ScalePressable>
                </FadeSlideView>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Artefact-style Floating Sheet Note Editor */}
      <Modal
        animationType="none"
        onRequestClose={closeEditor}
        statusBarTranslucent
        transparent
        visible={modalVisible}
      >
        <View style={styles.modalContainer}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: palette.backdrop, opacity: backdropOpacity },
            ]}
          >
            <Pressable style={StyleSheet.absoluteFill} onPress={closeEditor} />
          </Animated.View>

          <Animated.View
            style={[
              styles.modalCard,
              glassChrome(palette, true),
              softShadow(palette, 3),
              {
                opacity: backdropOpacity,
                transform: [{ translateY: sheetY }, { scale: sheetScale }],
              },
            ]}
          >
            {editing ? (
              <>
                <View style={[styles.handle, { backgroundColor: palette.border }]} />

                <View style={styles.modalHeader}>
                  <View style={styles.tagRow}>
                    {domains.map((dom) => {
                      const active = editing.tag === dom.id;
                      const colors = getDomainColors(palette, domains, dom.id);
                      return (
                        <ScalePressable
                          key={dom.id}
                          accessibilityRole="radio"
                          accessibilityState={{ selected: active }}
                          onPress={() => {
                            hapticTick();
                            commit({ ...editing, tag: dom.id });
                          }}
                          scaleTo={0.93}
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
                              { backgroundColor: active ? colors.dot : palette.muted, opacity: active ? 1 : 0.4 },
                            ]}
                          />
                          <Text style={[styles.tagText, { color: active ? colors.fg : palette.muted }]}>
                            {dom.label}
                          </Text>
                        </ScalePressable>
                      );
                    })}
                  </View>

                  <View style={styles.modalActionsRight}>
                    <ScalePressable
                      accessibilityRole="button"
                      accessibilityLabel={editing.hidden ? 'Unhide note' : 'Hide note behind PIN'}
                      onPress={handleToggleHideNote}
                      scaleTo={0.9}
                      style={[
                        styles.hideToggleBtn,
                        {
                          backgroundColor: editing.hidden ? palette.accentSoft : palette.bgSubtle,
                          borderColor: editing.hidden ? palette.accent : palette.borderSoft,
                        },
                      ]}
                    >
                      {editing.hidden ? (
                        <LockIcon size={15} color={palette.accent} />
                      ) : (
                        <UnlockIcon size={15} color={palette.muted} />
                      )}
                    </ScalePressable>

                    <ScalePressable
                      accessibilityRole="button"
                      onPress={closeEditor}
                      scaleTo={0.93}
                      style={[styles.doneBtn, { backgroundColor: palette.ink }]}
                    >
                      <Text style={[styles.doneBtnText, { color: palette.bg }]}>Done</Text>
                    </ScalePressable>
                  </View>
                </View>

                <TextInput
                  accessibilityLabel="Note title"
                  onChangeText={(title) => commit({ ...editing, title })}
                  placeholder="Title"
                  placeholderTextColor={palette.muted}
                  style={[
                    styles.titleInput,
                    { color: palette.ink, borderBottomColor: palette.borderSoft },
                  ]}
                  value={editing.title}
                />

                <TextInput
                  accessibilityLabel="Note content"
                  multiline
                  onChangeText={(body) => commit({ ...editing, body })}
                  placeholder="Write freely — auto-saved offline..."
                  placeholderTextColor={palette.muted}
                  style={[styles.bodyInput, { color: palette.ink }]}
                  textAlignVertical="top"
                  value={editing.body}
                />

                <View style={styles.footerRow}>
                  <View
                    style={[
                      styles.savedDot,
                      { backgroundColor: editing.hidden ? palette.accent : palette.muted },
                    ]}
                  />
                  <Text style={[styles.autoSaveHint, { color: palette.muted }]}>
                    {editing.hidden ? 'Hidden in PIN vault · auto-saved' : 'Auto-saved offline'}
                  </Text>
                </View>
              </>
            ) : null}
          </Animated.View>
        </View>
      </Modal>

      {/* Pixel PIN Dialer Modal */}
      <PixelPinModal
        onClose={() => {
          setPinModalOpen(false);
          setPendingHideAfterPin(false);
        }}
        onSetPin={onSetPin}
        onUnlocked={handlePinUnlocked}
        palette={palette}
        savedPinHash={savedPinHash}
        visible={pinModalOpen}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 118, gap: 14 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: 8,
  },
  headerCopy: { gap: 2, flexShrink: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontFamily: FONTS.monoBold, fontSize: 18, letterSpacing: -0.2 },
  sectionCount: { fontFamily: FONTS.mono, fontSize: 11.5 },
  vaultBtn: {
    borderWidth: 1,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    minHeight: 38,
  },
  vaultBtnText: { fontFamily: FONTS.monoBold, fontSize: 11.5 },
  newBtn: {
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    minHeight: 38,
  },
  newBtnText: { fontFamily: FONTS.monoBold, fontSize: 12 },
  grid: { gap: 12 },
  card: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTopLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardMetaRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hiddenBadge: {
    width: 22,
    height: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timestamp: { fontFamily: FONTS.mono, fontSize: 11 },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagDot: { width: 6, height: 6, borderRadius: 999 },
  tagText: { fontFamily: FONTS.monoMedium, fontSize: 11 },
  trashBtn: { width: 32, height: 32, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: FONTS.monoBold, fontSize: 15.5, letterSpacing: -0.1 },
  cardBody: { fontFamily: FONTS.mono, fontSize: 12.5, lineHeight: 19.5 },
  emptyCard: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 24,
    paddingVertical: 38,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontFamily: FONTS.monoBold, fontSize: 16 },
  emptyBody: { fontFamily: FONTS.mono, fontSize: 12.5, textAlign: 'center', lineHeight: 19, maxWidth: 280 },
  modalContainer: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 560,
    minHeight: 380,
    maxHeight: '84%',
    borderWidth: 1,
    borderRadius: 28,
    padding: 20,
    paddingTop: 12,
    gap: 14,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  modalActionsRight: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  hideToggleBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', flexShrink: 1 },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  doneBtn: {
    borderRadius: 999,
    paddingHorizontal: 16,
    minHeight: 36,
    justifyContent: 'center',
  },
  doneBtnText: { fontFamily: FONTS.monoBold, fontSize: 12.5 },
  titleInput: {
    fontFamily: FONTS.monoBold,
    fontSize: 20,
    borderBottomWidth: 1,
    paddingVertical: 10,
    letterSpacing: -0.3,
  },
  bodyInput: {
    flex: 1,
    minHeight: 200,
    fontFamily: FONTS.mono,
    fontSize: 13.5,
    lineHeight: 23,
    paddingVertical: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  savedDot: { width: 6, height: 6, borderRadius: 999 },
  autoSaveHint: { fontFamily: FONTS.mono, fontSize: 11 },
});
