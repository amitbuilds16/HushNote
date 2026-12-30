export type TagId = 'study' | 'code' | 'life';
export type TabId = 'tasks' | 'notes' | 'focus';
export type PaletteId = 'paper' | 'sage' | 'midnight';

export type TaskItem = {
  id: string;
  text: string;
  tag: TagId;
  done: boolean;
  createdAt: string;
};

export type NoteItem = {
  id: string;
  title: string;
  body: string;
  tag: TagId;
  updatedAt: string;
};

export const TAG_META: Record<TagId, { label: string; badge: string }> = {
  study: { label: 'Study', badge: 'STD' },
  code: { label: 'Code', badge: 'DEV' },
  life: { label: 'Life', badge: 'DAY' },
};
