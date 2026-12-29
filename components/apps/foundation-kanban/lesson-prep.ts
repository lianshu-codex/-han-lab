import type { Board, Card } from './kanban';

export const PREP_APP = 'han-lab-lesson-prep';
export const PREP_STORAGE_KEY = PREP_APP + ':v1';
export const LEGACY_STORAGE_KEY = 'teacher-prep-manager-weekly:v1';
export const PREP_COLUMNS = [
  { id: 'to-do', title: '待备课', order: 0 },
  { id: 'in-progress', title: '备课中', order: 1 },
  { id: 'done', title: '已备课', order: 2 },
] as const;

export type PrepStatus = typeof PREP_COLUMNS[number]['id'];
export type PrepFields = {
  title: string;
  className: string;
  dueDate: string;
  description: string;
  columnId: PrepStatus;
};

export function createPrepBoard(cards: Card[] = []): Board {
  const timestamp = new Date().toISOString();
  return {
    id: PREP_APP,
    name: '教师备课进度管理',
    columns: [...PREP_COLUMNS],
    cards,
    labels: [],
    settings: { activeView: 'board', groupBy: 'none', selectedTemplate: 'lesson-prep' },
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function makePrepCard(id: string, fields: PrepFields, order: number, timestamp = new Date().toISOString()): Card {
  return {
    ...fields,
    id,
    order,
    priority: 'medium',
    labelIds: [],
    checklist: [],
    notes: [],
    links: [],
    attachments: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('备份格式不正确。');
  return value as Record<string, unknown>;
}

function text(value: unknown): string {
  if (value == null) return '';
  if (typeof value !== 'string') throw new Error('备份中有无法识别的卡片字段。');
  return value.trim();
}

function date(value: unknown) {
  const day = text(value);
  if (!day) return '';
  const parsed = new Date(day + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) {
    throw new Error('备份中有无效的上课日期。');
  }
  return day;
}

function prepStatus(value: unknown): PrepStatus {
  const column = PREP_COLUMNS.find(item => item.id === value);
  if (!column) throw new Error('备份中有无法识别的备课状态。');
  return column.id;
}

function parseLegacyCards(value: unknown): Card[] {
  const months = record(record(value).months);
  return Object.values(months).flatMap(month => {
    const { lessons } = record(month);
    if (!Array.isArray(lessons)) throw new Error('旧备份缺少课次记录。');
    return lessons.flatMap((entry, index) => {
      const lesson = record(entry);
      const notes = text(lesson.notes);
      const title = text(lesson.prepTitle);
      if (!notes && !title && lesson.prepared !== true) return [];
      const id = text(lesson.id);
      if (!id) throw new Error('旧备份缺少课次编号。');
      const className = text(lesson.className);
      const time = text(lesson.time);
      const type = text(lesson.courseType);
      const description = [notes, time && '原上课时间 ' + time, type && '原课程类型 ' + type]
        .filter(Boolean)
        .join('\n');
      return [makePrepCard('legacy-' + id, {
        title: title || (className ? className + '备课' : '备课'),
        className,
        dueDate: date(lesson.date),
        description,
        columnId: lesson.prepared === true ? 'done' : 'to-do',
      }, index, text(lesson.updatedAt) || undefined)];
    });
  });
}

export function parsePrepImport(value: unknown): Card[] {
  const backup = record(value);
  if (backup.app === 'teacher-prep-manager' && backup.version === 1) {
    return mergePrepCards([], parseLegacyCards(backup.state));
  }
  if (backup.app !== PREP_APP || backup.version !== 1 || !Array.isArray(backup.cards)) {
    throw new Error('请选择本应用或旧版教师备课应用导出的 JSON 备份。');
  }

  const cards = backup.cards.map((entry, index) => {
    const item = record(entry);
    const id = text(item.id);
    const title = text(item.title);
    if (!id || !title) throw new Error('备份中的卡片缺少编号或课题。');
    return makePrepCard(id, {
      title,
      className: text(item.className),
      description: text(item.description),
      dueDate: date(item.dueDate),
      columnId: prepStatus(item.columnId),
    }, index, text(item.updatedAt) || undefined);
  });
  return mergePrepCards([], cards);
}

export function mergePrepCards(current: Card[], incoming: Card[]): Card[] {
  const knownIds = new Set(current.map(card => card.id));
  const counts = new Map<string, number>();
  for (const card of current) counts.set(card.columnId, (counts.get(card.columnId) ?? 0) + 1);
  const next = [...current];
  for (const card of incoming) {
    if (knownIds.has(card.id)) continue;
    const order = counts.get(card.columnId) ?? 0;
    next.push({ ...card, order });
    counts.set(card.columnId, order + 1);
    knownIds.add(card.id);
  }
  return next;
}

export function serializePrepCards(cards: Card[]): string {
  return JSON.stringify({
    app: PREP_APP,
    version: 1,
    cards: [...cards].sort((a, b) => a.order - b.order).map(card => ({
      id: card.id,
      title: card.title,
      className: card.className,
      description: card.description,
      dueDate: card.dueDate,
      columnId: card.columnId,
      updatedAt: card.updatedAt,
    })),
  }, null, 2);
}
