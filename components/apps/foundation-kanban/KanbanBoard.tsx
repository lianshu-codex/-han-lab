"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, PointerEvent } from "react";
import { cardsForColumn, reorderAll, todayIso, uid } from "./kanban";
import type { Board, Card } from "./kanban";
import {
  createPrepBoard,
  LEGACY_STORAGE_KEY,
  makePrepCard,
  mergePrepCards,
  parsePrepImport,
  PREP_COLUMNS,
  PREP_STORAGE_KEY,
  serializePrepCards,
} from "./lesson-prep";
import type { PrepFields, PrepStatus } from "./lesson-prep";
import "./kanban.css";
import "./lesson-prep.css";

type Editor = { card?: Card; columnId: PrepStatus };
type DragOrigin = { id: string; x: number; y: number; moved: boolean };

function readCards(key: string) {
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];
  const value: unknown = JSON.parse(raw);
  return parsePrepImport(key === LEGACY_STORAGE_KEY
    ? { app: "teacher-prep-manager", version: 1, state: value }
    : value);
}

function loadCards(key: string) {
  try {
    return readCards(key);
  } catch {
    return [];
  }
}

// The card, column and pointer handling below are adapted from Foundation Kanban.
export default function KanbanBoard() {
  const [board, setBoard] = useState(() => createPrepBoard(loadCards(PREP_STORAGE_KEY)));
  const [legacyCards] = useState(() => loadCards(LEGACY_STORAGE_KEY));
  const liveCards = useRef(board.cards);
  const storageError = useRef(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [toast, setToast] = useState("");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOrigin = useRef<DragOrigin | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function syncCards(event: StorageEvent) {
      if (event.key !== PREP_STORAGE_KEY || storageError.current) return;
      try {
        const cards = readCards(PREP_STORAGE_KEY);
        liveCards.current = cards;
        setBoard(current => ({ ...current, cards }));
      } catch {
        // A failed read should not discard the cards currently on screen.
      }
    }
    window.addEventListener("storage", syncCards);
    return () => window.removeEventListener("storage", syncCards);
  }, []);

  const query = search.trim().toLowerCase();
  const visibleCards = board.cards.filter(card =>
    [card.title, card.className, card.description].some(value => value?.toLowerCase().includes(query))
  );
  const cardIds = new Set(board.cards.map(card => card.id));
  const hasLegacyCards = legacyCards.some(card => !cardIds.has(card.id));

  function updateCards(update: (cards: Card[]) => Card[]) {
    let current = liveCards.current;
    try {
      if (!storageError.current) current = readCards(PREP_STORAGE_KEY);
    } catch {
      // Keep the in-memory state if the browser restricts file or website storage.
    }

    const cards = update(current);
    try {
      window.localStorage.setItem(PREP_STORAGE_KEY, serializePrepCards(cards));
      storageError.current = false;
    } catch {
      storageError.current = true;
    }
    liveCards.current = cards;
    setBoard(previous => ({ ...previous, cards }));
    setSaveFailed(storageError.current);
  }

  function saveCard(fields: PrepFields, cardId?: string) {
    updateCards(cards => {
      const current = cards.find(card => card.id === cardId);
      const order = current?.columnId === fields.columnId
        ? current.order
        : cards.filter(card => card.columnId === fields.columnId).length;
      const updated = makePrepCard(cardId ?? uid("card"), fields, order);
      const next = current
        ? cards.map(card => card.id === current.id ? updated : card)
        : [...cards, updated];
      return reorderAll(next);
    });
    setEditor(null);
  }

  function deleteCard(cardId: string) {
    if (!window.confirm("删除这张备课卡片？")) return;
    updateCards(cards => reorderAll(cards.filter(card => card.id !== cardId)));
    setEditor(null);
    setToast("已删除卡片");
  }

  // Keep Foundation Kanban's reorder behavior for drops and manual moves.
  function moveCard(cardId: string, columnId: string, beforeId?: string) {
    updateCards(cards => {
      const targetCards = cards
        .filter(card => card.columnId === columnId && card.id !== cardId)
        .sort((a, b) => a.order - b.order);
      const card = cards.find(item => item.id === cardId);
      if (!card) return cards;
      const targetIndex = beforeId ? targetCards.findIndex(item => item.id === beforeId) : targetCards.length;
      targetCards.splice(targetIndex < 0 ? targetCards.length : targetIndex, 0, { ...card, columnId });
      const orderedTargets = targetCards.map((item, order) => ({ ...item, order }));
      const otherCards = cards.filter(item => item.columnId !== columnId && item.id !== cardId);
      return reorderAll([...otherCards, ...orderedTargets]);
    });
  }

  function moveCardWithin(card: Card, direction: -1 | 1) {
    updateCards(cards => {
      const siblings = cardsForColumn({ ...board, cards }, card.columnId);
      const index = siblings.findIndex(item => item.id === card.id);
      const current = siblings[index];
      const target = siblings[index + direction];
      if (!current || !target) return cards;
      return cards.map(item => {
        if (item.id === current.id) return { ...item, order: target.order };
        if (item.id === target.id) return { ...item, order: current.order };
        return item;
      });
    });
  }

  function openCard(card: Card) {
    setEditor({ card, columnId: card.columnId as PrepStatus });
  }

  function onPointerDown(event: PointerEvent<HTMLElement>, cardId: string) {
    if (event.button !== 0 || !event.isPrimary ||
      (event.target as HTMLElement).closest("button:not(.prep-card-title), a")) return;
    dragOrigin.current = { id: cardId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const origin = dragOrigin.current;
    if (!origin || origin.moved || Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 5) return;
    origin.moved = true;
    setDraggingId(origin.id);
  }

  function cancelDrag() {
    dragOrigin.current = null;
    setDraggingId(null);
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const origin = dragOrigin.current;
    if (!origin) return;
    cancelDrag();
    if (!origin.moved) {
      const card = liveCards.current.find(item => item.id === origin.id);
      if (card) openCard(card);
      return;
    }

    const element = document.elementFromPoint(event.clientX, event.clientY);
    const column = element?.closest<HTMLElement>("[data-column-id]");
    const beforeCard = element?.closest<HTMLElement>("[data-card-id]");
    const columnId = column?.dataset.columnId;
    const beforeId = beforeCard?.dataset.cardId;
    if (columnId && beforeId !== origin.id) moveCard(origin.id, columnId, beforeId);
  }

  function exportBackup() {
    const url = URL.createObjectURL(new Blob([serializePrepCards(liveCards.current)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "备课看板-" + todayIso() + ".json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importCards(incoming: Card[]) {
    let added = 0;
    updateCards(cards => {
      const merged = mergePrepCards(cards, incoming);
      added = merged.length - cards.length;
      return merged;
    });
    setToast(added ? "已导入 " + added + " 张卡片" : "没有新增备课记录");
  }

  async function importFile(file: File) {
    try {
      importCards(parsePrepImport(JSON.parse(await file.text())));
    } catch (error) {
      setToast(error instanceof SyntaxError ? "备份不是有效的 JSON 文件" :
        error instanceof Error ? error.message : "无法读取备份文件");
    }
  }

  return (
    <main className="kanban-shell">
      <header className="kanban-topbar prep-topbar">
        <h1>备课看板</h1>
        <button type="button" className="kb-btn primary" onClick={() => setEditor({ columnId: "to-do" })}>新建备课</button>
      </header>
      <section className="kanban-toolbar prep-toolbar" aria-label="备课工具">
        <label className="search-box">
          <span>搜索</span>
          <input type="search" value={search} placeholder="课题、班级或笔记" onChange={event => setSearch(event.target.value)} />
        </label>
        <div className="prep-backup">
          {hasLegacyCards && <button type="button" className="kb-btn" onClick={() => importCards(legacyCards)}>导入旧记录</button>}
          <button type="button" className="kb-btn" onClick={() => fileInput.current?.click()}>导入备份</button>
          <input ref={fileInput} type="file" hidden accept=".json,application/json" onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void importFile(file);
          }} />
          <button type="button" className="kb-btn" onClick={exportBackup}>导出备份</button>
        </div>
      </section>
      {saveFailed && <p className="prep-save-error" role="alert">浏览器无法保存本机记录。请在关闭页面前导出备份。</p>}

      <BoardView
        board={board}
        visibleCards={visibleCards}
        searching={Boolean(query)}
        addCard={columnId => setEditor({ columnId })}
        openCard={openCard}
        moveCardWithin={moveCardWithin}
        handlers={{ onPointerDown, onPointerMove, onPointerUp, onPointerCancel: cancelDrag }}
        draggingId={draggingId}
      />
      {editor && <CardDrawer editor={editor} save={saveCard} remove={deleteCard} close={() => setEditor(null)} />}
      {toast && <div className="kb-toast" role="status">{toast}</div>}
    </main>
  );
}

type CardHandlers = {
  onPointerDown: (event: PointerEvent<HTMLElement>, cardId: string) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
};

function BoardView({ board, visibleCards, searching, addCard, openCard, moveCardWithin, handlers, draggingId }: {
  board: Board;
  visibleCards: Card[];
  searching: boolean;
  addCard: (columnId: PrepStatus) => void;
  openCard: (card: Card) => void;
  moveCardWithin: (card: Card, direction: -1 | 1) => void;
  handlers: CardHandlers;
  draggingId: string | null;
}) {
  const visibleIds = new Set(visibleCards.map(card => card.id));
  return (
    <section className="kanban-board" aria-label="备课进度">
      {PREP_COLUMNS.map(column => {
        const cards = cardsForColumn(board, column.id).filter(card => visibleIds.has(card.id));
        return (
          <article key={column.id} className="kanban-column" data-column-id={column.id}>
            <header className="column-head">
              <h2>{column.title}</h2>
              <span className="prep-card-count" aria-label={cards.length + " 张卡片"}>{cards.length}</span>
            </header>
            <div className="column-cards">
              {cards.length ? cards.map(card => (
                <KanbanCard key={card.id} card={card} dragging={draggingId === card.id}
                  openCard={openCard} moveCardWithin={moveCardWithin} handlers={handlers} />
              )) : <p className="empty-state">{searching ? "没有匹配的卡片" : "暂无卡片"}</p>}
            </div>
            <button type="button" className="add-card" aria-label={"在" + column.title + "添加卡片"}
              onClick={() => addCard(column.id)}>添加卡片</button>
          </article>
        );
      })}
    </section>
  );
}

function KanbanCard({ card, dragging, openCard, moveCardWithin, handlers }: {
  card: Card;
  dragging: boolean;
  openCard: (card: Card) => void;
  moveCardWithin: (card: Card, direction: -1 | 1) => void;
  handlers: CardHandlers;
}) {
  const overdue = card.columnId !== "done" && Boolean(card.dueDate && card.dueDate < todayIso());
  return (
    <article
      className={"kanban-card" + (dragging ? " dragging" : "")}
      data-card-id={card.id}
      onPointerDown={event => handlers.onPointerDown(event, card.id)}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerCancel}
    >
      <h3><button className="prep-card-title" type="button"
        onClick={event => { if (event.detail === 0) openCard(card); }}>{card.title}</button></h3>
      {card.description && <p>{card.description}</p>}
      {(card.className || card.dueDate) && (
        <footer>
          {card.className && <span>{card.className}</span>}
          {card.dueDate && <time dateTime={card.dueDate} className={overdue ? "overdue" : ""}>{card.dueDate}</time>}
        </footer>
      )}
      <div className="card-movers">
        <button type="button" aria-label="向上移动" onClick={() => moveCardWithin(card, -1)}>↑</button>
        <button type="button" aria-label="向下移动" onClick={() => moveCardWithin(card, 1)}>↓</button>
      </div>
    </article>
  );
}

function CardDrawer({ editor, save, remove, close }: {
  editor: Editor;
  save: (fields: PrepFields, id?: string) => void;
  remove: (id: string) => void;
  close: () => void;
}) {
  const { card, columnId } = editor;
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    drawer.current?.showModal();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title")).trim();
    if (!title) {
      const input = event.currentTarget.elements.namedItem("title") as HTMLInputElement;
      input.setCustomValidity("请输入课题");
      input.reportValidity();
      return;
    }
    save({
      title,
      className: String(form.get("className")).trim(),
      dueDate: String(form.get("dueDate")),
      description: String(form.get("description")).trim(),
      columnId: form.get("status") as PrepStatus,
    }, card?.id);
  }

  return (
    <dialog ref={drawer} className="prep-dialog" aria-labelledby="prep-drawer-title"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <form className="card-drawer" onSubmit={submit}>
        <header className="drawer-head">
          <h2 id="prep-drawer-title">{card ? "编辑备课" : "新建备课"}</h2>
          <button type="button" onClick={close} aria-label="关闭">×</button>
        </header>
        <label>
          课题
          <input name="title" autoFocus required maxLength={160} defaultValue={card?.title}
            onInput={event => event.currentTarget.setCustomValidity("")} />
        </label>
        <div className="drawer-grid">
          <label>班级<input name="className" maxLength={80} defaultValue={card?.className} /></label>
          <label>上课日期<input name="dueDate" type="date" defaultValue={card?.dueDate} /></label>
        </div>
        <label>
          备课进度
          <select name="status" defaultValue={columnId}>
            {PREP_COLUMNS.map(column => <option key={column.id} value={column.id}>{column.title}</option>)}
          </select>
        </label>
        <label>备课笔记<textarea name="description" rows={5} maxLength={4000} defaultValue={card?.description} /></label>
        <footer className="prep-drawer-actions">
          {card && <button type="button" className="kb-btn danger" onClick={() => remove(card.id)}>删除</button>}
          <button type="button" className="kb-btn" onClick={close}>取消</button>
          <button type="submit" className="kb-btn primary">保存</button>
        </footer>
      </form>
    </dialog>
  );
}

