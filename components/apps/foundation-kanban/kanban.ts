export type Priority = "low" | "medium" | "high" | "urgent";
export type Estimate = "XS" | "S" | "M" | "L" | "XL";
export type GroupBy = "none" | "priority" | "assignee" | "label" | "dueDate" | "blocked";
export type ViewMode = "board" | "list" | "today";

export type Label = {
  id: string;
  name: string;
  color: string;
};

export type Column = {
  id: string;
  title: string;
  order: number;
  wipLimit?: number;
  wipEnabled?: boolean;
  collapsed?: boolean;
};

export type ChecklistItem = {
  id: string;
  text: string;
  completed: boolean;
};

export type Note = {
  id: string;
  text: string;
  createdAt: string;
};

export type CardLink = {
  id: string;
  title: string;
  url: string;
};

export type CardAttachment = {
  id: string;
  title: string;
  url: string;
};

export type Card = {
  id: string;
  title: string;
  description?: string;
  className?: string;
  columnId: string;
  order: number;
  priority: Priority;
  labelIds: string[];
  dueDate?: string;
  estimate?: Estimate;
  assignee?: string;
  checklist: ChecklistItem[];
  notes: Note[];
  links: CardLink[];
  attachments: CardAttachment[];
  blocked?: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BoardSettings = {
  groupBy: GroupBy;
  selectedTemplate: string;
  activeView: ViewMode;
};

export type Board = {
  id: string;
  name: string;
  columns: Column[];
  cards: Card[];
  labels: Label[];
  settings: BoardSettings;
  createdAt: string;
  updatedAt: string;
};

export type Filters = {
  search: string;
  labelId: string;
  priority: "all" | Priority;
  assignee: string;
  due: "all" | "overdue" | "today" | "week" | "none";
  blockedOnly: boolean;
};

export type BoardTemplate = {
  id: string;
  name: string;
  description: string;
  columns: string[];
  labels: string[];
};

export type DoctorSuggestion = {
  tone: "warning" | "info" | "good";
  text: string;
};

export type PlanningInput = {
  minutes: number;
  energy: "low" | "normal" | "high";
  mode: "easy" | "important" | "deadline" | "blockers";
};

export type PlanningSuggestion = {
  card: Card;
  reason: string;
};

export const STORAGE_KEY = "foundationbase.kanban-board.v1";

export const PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"];
export const ESTIMATES: Estimate[] = ["XS", "S", "M", "L", "XL"];

export const EMPTY_STATES: Record<string, string> = {
  backlog: "Drop ideas here before they are ready.",
  todo: "Ready work goes here.",
  "in-progress": "Limit this column. Finish before starting more.",
  review: "Check quality before done.",
  done: "Completed work lands here."
};

const labelPalette = [
  "#dcfce7",
  "#fee2e2",
  "#dbeafe",
  "#fef3c7",
  "#ede9fe",
  "#fce7f3",
  "#e0f2fe",
  "#f1f5f9"
];

export const DEFAULT_LABELS = [
  "Idea",
  "Bug",
  "Feature",
  "Admin",
  "Content",
  "Client",
  "Personal",
  "Waiting"
];

export const BOARD_TEMPLATES: BoardTemplate[] = [
  {
    id: "default",
    name: "Foundation Kanban",
    description: "A flexible work board for projects, teams, and personal systems.",
    columns: ["Backlog", "To Do", "In Progress", "Review", "Done"],
    labels: DEFAULT_LABELS
  },
  {
    id: "personal",
    name: "Personal Tasks",
    description: "A lighter board for errands, reminders, and personal work.",
    columns: ["Inbox", "Next", "Doing", "Waiting", "Done"],
    labels: ["Personal", "Home", "Admin", "Errand", "Waiting"]
  },
  {
    id: "software",
    name: "Software Project",
    description: "A builder-focused board for product and engineering work.",
    columns: ["Backlog", "Ready", "Building", "Review", "Shipped"],
    labels: ["Bug", "Feature", "Refactor", "Docs", "Release"]
  },
  {
    id: "content",
    name: "Content Calendar",
    description: "Plan ideas, drafts, edits, scheduling, and publishing.",
    columns: ["Ideas", "Drafting", "Editing", "Scheduled", "Published"],
    labels: ["Blog", "Video", "Social", "Email", "Research"]
  },
  {
    id: "crm",
    name: "CRM Pipeline",
    description: "Track leads and follow-up without a heavyweight CRM.",
    columns: ["Lead", "Contacted", "Qualified", "Proposal", "Won", "Lost"],
    labels: ["Hot", "Warm", "Cold", "Follow-up"]
  },
  {
    id: "household",
    name: "Household Board",
    description: "A shared home board for tasks, repairs, bills, and errands.",
    columns: ["To Do", "Errands", "In Progress", "Waiting", "Done"],
    labels: ["Home", "Family", "Bills", "Repair", "Cleaning"]
  }
];

export const defaultFilters: Filters = {
  search: "",
  labelId: "all",
  priority: "all",
  assignee: "",
  due: "all",
  blockedOnly: false
};

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function todayIso(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  // Build from local parts: toISOString() converts to UTC, which is tomorrow
  // (or yesterday) around midnight for anyone not on UTC — and Today View,
  // due dates, and overdue checks would all shift with it.
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function createLabels(names: string[]): Label[] {
  return names.map((name, index) => ({
    id: slugify(name),
    name,
    color: labelPalette[index % labelPalette.length]
  }));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getTemplate(id: string) {
  return BOARD_TEMPLATES.find((template) => template.id === id) ?? BOARD_TEMPLATES[0];
}

export function createBoardFromTemplate(templateId = "default") {
  const template = getTemplate(templateId);
  const now = new Date().toISOString();
  const columns = template.columns.map((title, index) => ({
    id: slugify(title),
    title,
    order: index,
    wipEnabled: title === "In Progress" || title === "Review" || title === "Building",
    wipLimit: title === "Review" ? 2 : title === "In Progress" || title === "Building" ? 3 : undefined,
    collapsed: false
  }));
  const labels = createLabels(template.labels);
  const findColumn = (title: string) => columns.find((column) => column.title === title)?.id ?? columns[0].id;
  const firstWorkColumn = columns[1]?.id ?? columns[0].id;
  const activeColumn =
    columns.find((column) => /progress|doing|building|drafting/i.test(column.title))?.id ?? firstWorkColumn;
  const reviewColumn =
    columns.find((column) => /review|editing|scheduled|proposal|waiting/i.test(column.title))?.id ??
    activeColumn;
  const doneColumn = columns[columns.length - 1].id;

  const cards: Card[] = [
    seedCard({
      title: "Plan the project",
      description: "Use this starter board to decide what belongs in your workflow before you customize fields.",
      columnId: findColumn("Backlog"),
      priority: "high",
      labelIds: [labels[0]?.id, labels[2]?.id].filter(Boolean),
      dueDate: todayIso(2),
      estimate: "M",
      assignee: "Charlie",
      checklist: ["Rename columns", "Choose labels", "Set WIP limits"],
      notes: ["This card shows labels, due dates, notes, estimate, and assignee fields."],
      order: 0,
      now
    }),
    seedCard({
      title: "Try dragging this card",
      description: "Drag cards between columns on desktop or mobile. The move updates local storage.",
      columnId: firstWorkColumn,
      priority: "medium",
      labelIds: [labels[0]?.id].filter(Boolean),
      dueDate: todayIso(0),
      estimate: "S",
      assignee: "Alex",
      checklist: ["Drag between columns", "Open the drawer", "Check persistence"],
      order: 1,
      now
    }),
    seedCard({
      title: "Open this card to see checklists",
      description: "The card drawer keeps the detail editor fast: checklist, notes, links, attachments, and status.",
      columnId: activeColumn,
      priority: "urgent",
      labelIds: [labels[2]?.id, labels[7]?.id].filter(Boolean),
      dueDate: todayIso(-1),
      estimate: "L",
      assignee: "Maya",
      blocked: true,
      checklist: ["Create first item", "Mark one complete", "Add a note", "Move to Done"],
      notes: ["Blocked cards are called out on the card face and in Today View."],
      links: [{ id: uid("link"), title: "Project brief", url: "/docs/project-brief" }],
      order: 0,
      now
    }),
    seedCard({
      title: "Set a WIP limit",
      description: "WIP limits warn instead of blocking moves. Keep the workflow helpful, not annoying.",
      columnId: activeColumn,
      priority: "high",
      labelIds: [labels[3]?.id].filter(Boolean),
      dueDate: todayIso(5),
      estimate: "S",
      assignee: "Jordan",
      checklist: ["Turn limit on", "Set max count", "Move cards until warning appears"],
      order: 1,
      now
    }),
    seedCard({
      title: "Customize this board with AI",
      description:
        "Open Customize with AI to copy a prompt that explains this local-first app Claude, Codex, ChatGPT, or Cursor.",
      columnId: reviewColumn,
      priority: "medium",
      labelIds: [labels[4]?.id].filter(Boolean),
      dueDate: todayIso(7),
      estimate: "M",
      assignee: "Charlie",
      checklist: ["Copy prompt", "Open project folder", "Ask for a workflow-specific change"],
      order: 0,
      now
    }),
    seedCard({
      title: "Add your first real task",
      description: "Replace starter cards as soon you know what this board is for.",
      columnId: doneColumn,
      priority: "low",
      labelIds: [labels[6]?.id].filter(Boolean),
      dueDate: todayIso(0),
      estimate: "XS",
      assignee: "You",
      checklist: ["Create a card", "Give it a priority"],
      completedChecklist: 2,
      order: 0,
      now
    })
  ];

  return normalizeBoard({
    id: uid("board"),
    name: `${template.name} Board`,
    columns,
    cards,
    labels,
    settings: {
      groupBy: "none",
      selectedTemplate: template.id,
      activeView: "board"
    },
    createdAt: now,
    updatedAt: now
  });
}

function seedCard({
  title,
  description,
  columnId,
  priority,
  labelIds,
  dueDate,
  estimate,
  assignee,
  blocked = false,
  checklist,
  completedChecklist = 1,
  notes = [],
  links = [],
  order,
  now
}: {
  title: string;
  description: string;
  columnId: string;
  priority: Priority;
  labelIds: string[];
  dueDate: string;
  estimate: Estimate;
  assignee: string;
  blocked?: boolean;
  checklist: string[];
  completedChecklist?: number;
  notes?: string[];
  links?: CardLink[];
  order: number;
  now: string;
}): Card {
  return {
    id: uid("card"),
    title,
    description,
    columnId,
    order,
    priority,
    labelIds,
    dueDate,
    estimate,
    assignee,
    blocked,
    checklist: checklist.map((text, index) => ({
      id: uid("check"),
      text,
      completed: index < completedChecklist
    })),
    notes: notes.map((text) => ({ id: uid("note"), text, createdAt: now })),
    links,
    attachments: [
      {
        id: uid("attachment"),
        title: "Requirements URL",
        url: "/docs/requirements"
      }
    ],
    createdAt: now,
    updatedAt: now
  };
}

export function normalizeBoard(board: Board): Board {
  const now = new Date().toISOString();
  const columns = [...board.columns]
    .map((column, index) => ({
      ...column,
      id: column.id || slugify(column.title) || uid("column"),
      order: Number.isFinite(column.order) ? column.order : index
    }))
    .sort((a, b) => a.order - b.order)
    .map((column, index) => ({ ...column, order: index }));

  const validColumn = new Set(columns.map((column) => column.id));
  const cards = [...board.cards]
    .map((card, index) => ({
      ...card,
      id: card.id || uid("card"),
      title: card.title || "Untitled card",
      columnId: validColumn.has(card.columnId) ? card.columnId : columns[0]?.id ?? "backlog",
      order: Number.isFinite(card.order) ? card.order : index,
      priority: PRIORITIES.includes(card.priority) ? card.priority : "medium",
      labelIds: Array.isArray(card.labelIds) ? card.labelIds : [],
      checklist: Array.isArray(card.checklist) ? card.checklist : [],
      notes: Array.isArray(card.notes) ? card.notes : [],
      links: Array.isArray(card.links) ? card.links : [],
      attachments: Array.isArray(card.attachments) ? card.attachments : [],
      createdAt: card.createdAt || now,
      updatedAt: card.updatedAt || now
    }))
    .sort((a, b) => a.order - b.order);

  return {
    ...board,
    name: board.name || "Kanban Board",
    columns,
    cards: reorderAll(cards),
    labels: Array.isArray(board.labels) ? board.labels : createLabels(DEFAULT_LABELS),
    settings: {
      groupBy: board.settings?.groupBy ?? "none",
      selectedTemplate: board.settings?.selectedTemplate ?? "default",
      activeView: board.settings?.activeView ?? "board"
    },
    createdAt: board.createdAt || now,
    updatedAt: now
  };
}

export function validateImportedBoard(value: unknown): Board {
  if (!value || typeof value !== "object") {
    throw new Error("Import must be a JSON object.");
  }
  const board = value as Partial<Board>;
  if (!Array.isArray(board.columns) || !Array.isArray(board.cards) || !Array.isArray(board.labels)) {
    throw new Error("Import must include columns, cards, and labels arrays.");
  }
  if (!board.columns.length) throw new Error("Import must include at least one column.");
  return normalizeBoard(board as Board);
}

export function reorderAll(cards: Card[]) {
  const grouped = new Map<string, Card[]>();
  for (const card of cards) {
    grouped.set(card.columnId, [...(grouped.get(card.columnId) ?? []), card]);
  }
  return cards.map((card) => {
    const siblings = grouped.get(card.columnId) ?? [];
    const order = siblings
      .sort((a, b) => a.order - b.order)
      .findIndex((item) => item.id === card.id);
    return { ...card, order };
  });
}

export function cardsForColumn(board: Board, columnId: string) {
  return board.cards.filter((card) => card.columnId === columnId).sort((a, b) => a.order - b.order);
}

export function checklistProgress(card: Card) {
  const total = card.checklist.length;
  const done = card.checklist.filter((item) => item.completed).length;
  return { done, total };
}

export function labelNames(card: Card, labels: Label[]) {
  const byId = new Map(labels.map((label) => [label.id, label.name]));
  return card.labelIds.map((id) => byId.get(id)).filter((name): name is string => Boolean(name));
}

export function filterCards(cards: Card[], labels: Label[], filters: Filters) {
  const search = filters.search.trim().toLowerCase();
  return cards.filter((card) => {
    const names = labelNames(card, labels);
    const notes = card.notes.map((note) => note.text).join("");
    const links = card.links.map((link) => `${link.title} ${link.url}`).join("");
    const haystack = [card.title, card.description, names.join(""), notes, links]
      .join("")
      .toLowerCase();

    if (search && !haystack.includes(search)) return false;
    if (filters.labelId !== "all" && !card.labelIds.includes(filters.labelId)) return false;
    if (filters.priority !== "all" && card.priority !== filters.priority) return false;
    if (filters.assignee.trim()) {
      const assignee = card.assignee?.toLowerCase() ?? "";
      if (!assignee.includes(filters.assignee.trim().toLowerCase())) return false;
    }
    if (filters.blockedOnly && !card.blocked) return false;
    if (filters.due !== "all" && !matchesDueFilter(card, filters.due)) return false;

    return true;
  });
}

function matchesDueFilter(card: Card, due: Filters["due"]) {
  if (due === "none") return !card.dueDate;
  if (!card.dueDate) return false;
  const today = todayIso();
  if (due === "overdue") return card.dueDate < today;
  if (due === "today") return card.dueDate === today;
  if (due === "week") {
    const end = todayIso(7);
    return card.dueDate >= today && card.dueDate <= end;
  }
  return true;
}

export function groupCards(cards: Card[], board: Board, groupBy: GroupBy) {
  if (groupBy === "none") return [{ key: "all", title: "All cards", cards }];
  const labels = new Map(board.labels.map((label) => [label.id, label.name]));
  const groups = new Map<string, Card[]>();
  const add = (key: string, card: Card) => groups.set(key, [...(groups.get(key) ?? []), card]);

  for (const card of cards) {
    if (groupBy === "priority") add(`${capitalize(card.priority)} Priority`, card);
    if (groupBy === "assignee") add(card.assignee || "Unassigned", card);
    if (groupBy === "blocked") add(card.blocked ? "Blocked" : "Not blocked", card);
    if (groupBy === "dueDate") add(dueGroup(card), card);
    if (groupBy === "label") {
      if (!card.labelIds.length) add("No label", card);
      card.labelIds.forEach((id) => add(labels.get(id) ?? id, card));
    }
  }

  return [...groups.entries()].map(([key, value]) => ({
    key,
    title: key,
    cards: value.sort((a, b) => a.order - b.order)
  }));
}

export function dueGroup(card: Card) {
  if (!card.dueDate) return "No due date";
  const today = todayIso();
  if (card.dueDate < today) return "Overdue";
  if (card.dueDate === today) return "Due today";
  if (card.dueDate <= todayIso(7)) return "Due this week";
  return "Later";
}

export function todaySections(board: Board) {
  const cards = board.cards;
  return [
    { title: "Overdue", cards: cards.filter((card) => Boolean(card.dueDate && card.dueDate < todayIso())) },
    { title: "Due today", cards: cards.filter((card) => card.dueDate === todayIso()) },
    {
      title: "Due this week",
      cards: cards.filter((card) => Boolean(card.dueDate && card.dueDate > todayIso() && card.dueDate <= todayIso(7)))
    },
    { title: "Blocked", cards: cards.filter((card) => card.blocked) },
    {
      title: "In progress",
      cards: cards.filter((card) => {
        const column = board.columns.find((item) => item.id === card.columnId);
        return Boolean(column && /progress|doing|building|drafting/i.test(column.title));
      })
    }
  ];
}

export function boardDoctor(board: Board): DoctorSuggestion[] {
  const suggestions: DoctorSuggestion[] = [];
  const today = todayIso();
  const overdue = board.cards.filter((card) => card.dueDate && card.dueDate < today);
  const noPriority = board.cards.filter((card) => !card.priority);
  const blocked = board.cards.filter((card) => card.blocked);
  const doneColumn = board.columns.find((column) => /done|shipped|won|published/i.test(column.title));
  const doneCount = doneColumn ? cardsForColumn(board, doneColumn.id).length : 0;

  for (const column of board.columns) {
    const count = cardsForColumn(board, column.id).length;
    if (column.wipEnabled && column.wipLimit && count > column.wipLimit) {
      suggestions.push({
        tone: "warning",
        text: `You have ${count} cards in ${column.title}. Consider moving some back or finishing before starting more.`
      });
    }
  }

  if (overdue.length) suggestions.push({ tone: "warning", text: `${overdue.length} card(s) are overdue.` });
  if (noPriority.length) suggestions.push({ tone: "info", text: `${noPriority.length} card(s) have no priority.` });
  if (blocked.length) suggestions.push({ tone: "warning", text: `${blocked.length} card(s) are blocked.` });
  if (doneCount > 20) {
    suggestions.push({
      tone: "info",
      text: `Your Done column has ${doneCount} cards. Consider archiving completed work.`
    });
  }
  if (!suggestions.length) {
    suggestions.push({ tone: "good", text: "The board is in a workable shape. Keep the active columns small." });
  }
  return suggestions;
}

export function planWork(board: Board, input: PlanningInput): PlanningSuggestion[] {
  const estimateRank: Record<Estimate, number> = { XS: 1, S: 2, M: 3, L: 5, XL: 8 };
  const priorityRank: Record<Priority, number> = { low: 1, medium: 2, high: 4, urgent: 6 };
  const sizeLimit = input.energy === "low" ? 2 : input.energy === "normal" ? 4 : 8;
  const doneColumns = new Set(
    board.columns.filter((column) => /done|shipped|won|published/i.test(column.title)).map((column) => column.id)
  );

  const candidates = board.cards
    .filter((card) => !doneColumns.has(card.columnId))
    .filter((card) => {
      const rank = card.estimate ? estimateRank[card.estimate] : 3;
      return input.mode === "easy" ? rank <= sizeLimit : true;
    })
    .map((card) => {
      const estimateScore = card.estimate ? estimateRank[card.estimate] : 3;
      let score = priorityRank[card.priority] * 10;
      if (card.dueDate && card.dueDate < todayIso()) score += 50;
      if (card.dueDate === todayIso()) score += 35;
      if (card.dueDate && card.dueDate <= todayIso(7)) score += 15;
      if (card.blocked) score += input.mode === "blockers" ? 45 : -25;
      if (input.mode === "easy") score += Math.max(0, 10 - estimateScore);
      if (input.mode === "important") score += priorityRank[card.priority] * 8;
      if (input.mode === "deadline") score += card.dueDate ? 30 : 0;
      return { card, score, estimateScore };
    })
    .sort((a, b) => b.score - a.score);

  const budget = Math.max(30, input.minutes);
  let used = 0;
  const picks: PlanningSuggestion[] = [];
  for (const item of candidates) {
    const minutes = item.estimateScore * 25;
    if (picks.length >= 4) break;
    if (used + minutes > budget && picks.length > 0) continue;
    used += minutes;
    picks.push({
      card: item.card,
      reason: planningReason(item.card, input)
    });
  }
  return picks;
}

function planningReason(card: Card, input: PlanningInput) {
  if (input.mode === "blockers" && card.blocked) return "Blocked work is the fastest way to unblock board.";
  if (card.dueDate && card.dueDate < todayIso()) return "It is overdue and should be rescued before new work starts.";
  if (card.dueDate === todayIso()) return "It is due today and fits the current planning window.";
  if (input.mode === "easy") return "It is a smaller card that can create momentum without adding complexity.";
  if (input.mode === "important") return `Priority is ${card.priority}, so it deserves focus before lower-value work.`;
  return "It balances priority, due date, and estimated effort.";
}

export function customizationPrompt(board: Board) {
  const columns = board.columns.map((column) => column.title).join(",");
  const labels = board.labels.map((label) => label.name).join(",");
  return `You are helping me customize my Foundation Base Kanban app.
This is a local-first open-source Kanban board template. I want to customize it for my workflow.
My current columns are:
${columns}.
My current labels are:
${labels}.
Please help me modify this app so it works as a [describe workflow].
Keep the app simple, mobile-friendly, and easy to use.
Do not remove install/PWA support.
Do not break local data storage.
Update the README if you change how the app works.`;
}

export function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
