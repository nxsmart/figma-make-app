import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type Page = "home" | "calendar" | "study" | "settings";
type Category = "Academics" | "Research" | "Career" | "Activities" | "Personal";
type Priority = "Low" | "Medium" | "High";

type Task = {
  id: number;
  name: string;
  description?: string;
  category: Category;
  priority: Priority;
  workDate?: string;
  dueDate?: string;
  estimate: number;
  completed: boolean;
  inQueue?: boolean;
  actual?: number;
};

type Habit = { id: number; name: string; completed: boolean; days: boolean[] };

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};
const displayDate = (value?: string) =>
  value
    ? new Date(`${value}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "";

const initialTasks: Task[] = [
  { id: 1, name: "Review organic chemistry reactions", category: "Academics", priority: "High", workDate: addDays(0), dueDate: addDays(2), estimate: 45, completed: false, inQueue: true, actual: 20 },
  { id: 2, name: "Analyze research data", description: "Clean survey responses and run initial regressions.", category: "Research", priority: "High", workDate: addDays(0), dueDate: addDays(4), estimate: 60, completed: false },
  { id: 3, name: "Email professor about office hours", category: "Academics", priority: "Medium", workDate: addDays(0), dueDate: addDays(0), estimate: 10, completed: true },
  { id: 4, name: "Finish spatial data science project", category: "Academics", priority: "High", workDate: addDays(2), dueDate: addDays(6), estimate: 90, completed: false },
  { id: 5, name: "Submit internship application", category: "Career", priority: "High", dueDate: addDays(3), estimate: 40, completed: false },
  { id: 6, name: "Prepare for research meeting", category: "Research", priority: "Medium", workDate: addDays(3), dueDate: addDays(5), estimate: 45, completed: false, inQueue: true },
  { id: 7, name: "Grocery shopping", category: "Personal", priority: "Low", estimate: 30, completed: false },
  { id: 8, name: "Plan club spring social", category: "Activities", priority: "Medium", estimate: 25, completed: false },
  { id: 9, name: "Submit lab reflection", category: "Academics", priority: "Medium", dueDate: addDays(-1), estimate: 20, completed: false },
];

const categoryColors: Record<Category, string> = {
  Academics: "#a75f6f",
  Research: "#638371",
  Career: "#b17a43",
  Activities: "#6e789f",
  Personal: "#b77762",
};

const navItems: { id: Page; label: string; icon: string }[] = [
  { id: "home", label: "Home Café", icon: "home" },
  { id: "calendar", label: "Calendar & Tasks", icon: "calendar" },
  { id: "study", label: "Study Zone", icon: "clock" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5M9 21v-7h6v7" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M7 3v4m10-4v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
    heart: <path d="M20.8 8.7c0 5-8.8 10.3-8.8 10.3S3.2 13.7 3.2 8.7A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.8 2.3Z" />,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    menu: <path d="M5 7h14M5 12h14M5 17h14" />,
    play: <path d="m8 5 11 7-11 7Z" />,
    pause: <path d="M9 5v14m6-14v14" />,
    reset: <path d="M4 10a8 8 0 1 1 2 7M4 10V5m0 5h5" />,
    book: <><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H12v18H7.5A3.5 3.5 0 0 0 4 23Z" /><path d="M20 5.5A3.5 3.5 0 0 0 16.5 2H12v18h4.5a3.5 3.5 0 0 1 3.5 3Z" /></>,
    trash: <><path d="M4 7h16M9 3h6l1 4H8l1-4Zm-2 4 1 14h8l1-14M10 11v6m4-6v6" /></>,
    moon: <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M5 20h14" /></>,
  };
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{paths[name]}</svg>;
}

function PixelCat({ mood = "sit", large = false }: { mood?: "sit" | "sleep" | "eat" | "happy"; large?: boolean }) {
  return (
    <svg className={`pixel-cat ${large ? "large" : ""} ${mood}`} viewBox="0 0 160 140" role="img" aria-label={`Mochi the cat is ${mood === "sit" ? "sitting" : mood === "happy" ? "happy" : `${mood}ing`}`}>
      <g shapeRendering="crispEdges">
        <path className="cat-tail" fill="#332e2a" d="M109 83h25V74h13v9h9v35h-9v10h-38v-14h27v-11h-27z" />
        <path fill="#332e2a" d="M24 17h28v10h56V17h28v18h10v68h-13v13h-15v17H92v-12H68v12H42v-17H28v-13H14V35h10z" />
        <path fill="#f2a75f" d="M33 28V23h12v15h70V23h13v15h9v57h-13v12H36V95H23V38h10z" />
        <path fill="#dc7d43" d="M33 28h12v11H33zm82 0h13v11h-13zM23 80h13v15H23zm101 0h13v15h-13z" />
        <path fill="#f5b7b0" d="M36 27h9v10h-9zm79 0h10v10h-10z" />
        <path fill="#e9dcc4" d="M57 59h46v8h12v31h-12v10H54V98H43V67h14z" />
        <path fill="#fffaf0" d="M49 57h17v18H49zm45 0h17v18H94z" />
        <path className="cat-eye" fill="#332e2a" d="M55 62h9v12h-9zm41 0h9v12h-9z" />
        <path fill="#332e2a" d="M76 77h9v8h-9zm-8 10h10v6H68zm15 0h10v6H83zM14 72h29v6H14zm103 0h29v6h-29z" />
        <path fill="#df8a7f" d="M77 76h7v6h-7z" />
        <path fill="#c96e3c" d="M48 40h12v7H48zm52 0h12v7h-12zM42 49h10v7H42zm66 0h10v7h-10z" />
        <path fill="#f2a75f" d="M48 103h65v18H96v-12H65v12H48z" />
        <path fill="#e9dcc4" d="M65 99h31v22H65z" />
        <path fill="#f2a75f" d="M117 91h17V82h9v10h5v18h-10v10h-21v-9h18v-10h-18z" />
        <path fill="#e9dcc4" d="M138 103h10v10h-10z" />
        <path fill="#c96e3c" d="M126 92h9v10h-9zm11 19h10v9h-10z" />
        {mood === "sleep" && <><path fill="#332e2a" d="M52 67h14v5H52zm42 0h14v5H94z" /><text x="118" y="48" className="pixel-z">z</text><text x="137" y="30" className="pixel-z small">z</text></>}
        {mood === "happy" && <><path fill="#332e2a" d="m52 71 7-7 7 7v5l-7-5-7 5zm42 0 7-7 7 7v5l-7-5-7 5z" /><path fill="#fffaf0" d="M72 91h17v8H72z" /></>}
      </g>
    </svg>
  );
}

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <button className={`checkbox ${checked ? "checked" : ""}`} onClick={onChange} aria-label={`${checked ? "Mark incomplete" : "Complete"} ${label}`}><Icon name="check" size={13} /></button>;
}

function CategoryTag({ category }: { category: Category }) {
  return <span className="category-tag" style={{ "--tag": categoryColors[category] } as React.CSSProperties}><i />{category}</span>;
}

function TaskRow({ task, toggle, compact = false, onEdit, draggable = false, onDragStart }: { task: Task; toggle: () => void; compact?: boolean; onEdit?: () => void; draggable?: boolean; onDragStart?: () => void }) {
  const overdue = !!task.dueDate && task.dueDate < iso(new Date()) && !task.completed;
  return (
    <div className={`task-row ${task.completed ? "is-complete" : ""}`} draggable={draggable} onDragStart={onDragStart} onClick={onEdit}>
      <Checkbox checked={task.completed} onChange={() => { toggle(); }} label={task.name} />
      <div className="task-main">
        <strong>{task.name}</strong>
        {!compact && <div className="task-meta"><CategoryTag category={task.category} />{task.dueDate && <span className={overdue ? "overdue" : ""}>{overdue ? "Overdue · " : "Due "}{displayDate(task.dueDate)}</span>}{task.estimate > 0 && <span>{task.estimate} min</span>}</div>}
      </div>
      {task.priority === "High" && <span className="priority-mark" title="High priority">!</span>}
    </div>
  );
}

function Panel({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><header className="panel-header"><h2>{title}</h2>{action}</header>{children}</section>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="empty-state"><span className="tiny-cup" /> <p>{text}</p></div>;
}

function App() {
  const [page, setPage] = useState<Page>("home");
  const [collapsed, setCollapsed] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [habits, setHabits] = useState<Habit[]>([
    { id: 1, name: "Take medication", completed: true, days: [true, true, true, true, true, true, true] },
    { id: 2, name: "Drink 6 glasses of water", completed: false, days: [true, true, false, true, true, true, false] },
    { id: 3, name: "Read for 20 minutes", completed: false, days: [true, false, true, true, false, true, false] },
    { id: 4, name: "Go to bed on time", completed: true, days: [false, true, true, false, true, true, true] },
  ]);
  const [modal, setModal] = useState<"quick" | "detail" | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [toast, setToast] = useState("");
  const [undoTask, setUndoTask] = useState<{ id: number; completed: boolean } | null>(null);
  const [dark, setDark] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [activeTasks, setActiveTasks] = useState<number[]>([1]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast("");
      setUndoTask(null);
    }, undoTask ? 5000 : 2600);
    return () => clearTimeout(timer);
  }, [toast, undoTask]);

  useEffect(() => {
    if (focusMode) setCollapsed(true);
  }, [focusMode]);

  const toggleTask = (id: number) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    setTasks(current => current.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    setUndoTask({ id, completed: task.completed });
    setToast(task?.completed ? "Task moved back to your list" : "Task completed");
  };

  const saveTask = (task: Omit<Task, "id" | "completed"> & { id?: number; completed?: boolean }) => {
    if (task.id) setTasks(current => current.map(t => t.id === task.id ? { ...t, ...task } as Task : t));
    else setTasks(current => [...current, { ...task, id: Date.now(), completed: false }]);
    setModal(null);
    setEditing(null);
    setUndoTask(null);
    setToast(task.id ? "Task updated" : "Task added");
  };

  const undoTaskChange = () => {
    if (!undoTask) return;
    setTasks(current => current.map(task => task.id === undoTask.id ? { ...task, completed: undoTask.completed } : task));
    setUndoTask(null);
    setToast("Task restored to your list");
  };

  const openEdit = (task: Task) => { setEditing(task); setModal("detail"); };
  const today = iso(new Date());
  const todaysTasks = tasks.filter(t => t.workDate === today || t.dueDate === today);
  const upcoming = tasks.filter(t => t.dueDate && t.dueDate >= today && t.dueDate <= addDays(7) && !t.completed).sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));

  return (
    <div className={`${dark ? "dark" : ""} ${reducedMotion ? "reduce-motion" : ""}`}>
      <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""} ${focusMode ? "focus-mode" : ""}`}>
        <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} />
        <main className="main-content">
          {page === "home" && <HomePage tasks={tasks} habits={habits} toggleTask={toggleTask} toggleHabit={(id) => setHabits(h => h.map(x => x.id === id ? { ...x, completed: !x.completed } : x))} upcoming={upcoming} openQuick={() => setModal("quick")} openEdit={openEdit} goStudy={() => setPage("study")} />}
          {page === "calendar" && <CalendarPage tasks={tasks} setTasks={setTasks} toggleTask={toggleTask} openEdit={openEdit} openQuick={() => setModal("quick")} />}
          {page === "study" && <StudyPage tasks={tasks} setTasks={setTasks} toggleTask={toggleTask} openQuick={() => { setEditing(null); setModal("detail"); }} activeTasks={activeTasks} setActiveTasks={setActiveTasks} focusMode={focusMode} setFocusMode={setFocusMode} />}
          {page === "settings" && <SettingsPage dark={dark} setDark={setDark} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />}
        </main>
        {toast && <div className="toast"><span><Icon name="check" size={15} /></span><p>{toast}</p>{undoTask && <button onClick={undoTaskChange}>Undo</button>}</div>}
        {(modal === "quick" || modal === "detail") && <TaskModal quick={modal === "quick"} task={editing} onClose={() => { setModal(null); setEditing(null); }} onSave={saveTask} onDelete={editing ? () => { setTasks(t => t.filter(x => x.id !== editing.id)); setModal(null); setEditing(null); setUndoTask(null); setToast("Task deleted"); } : undefined} />}
      </div>
    </div>
  );
}

function Sidebar({ page, setPage, collapsed, setCollapsed }: { page: Page; setPage: (p: Page) => void; collapsed: boolean; setCollapsed: (v: boolean) => void }) {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-cat"><PixelCat /></div>{!collapsed && <div><strong>Mochi & Co.</strong><span>daily café</span></div>}</div>
    <div className="menu-label">{collapsed ? "•••" : "PLANNER"}</div>
    <nav>
      {navItems.map(item => <button key={item.id} className={page === item.id ? "active" : ""} onClick={() => setPage(item.id)} title={collapsed ? item.label : undefined}><Icon name={item.icon} />{!collapsed && <span>{item.label}</span>}</button>)}
    </nav>
    <button className="collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}><Icon name="chevron" /><span>{!collapsed && "Collapse menu"}</span></button>
  </aside>;
}

function PageHeading({ eyebrow, title, detail, action }: { eyebrow: string; title: string; detail: string; action?: ReactNode }) {
  return <header className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{detail}</p></div>{action}</header>;
}

function HomePage({ tasks, habits, toggleTask, toggleHabit, upcoming, openQuick, openEdit, goStudy }: { tasks: Task[]; habits: Habit[]; toggleTask: (id: number) => void; toggleHabit: (id: number) => void; upcoming: Task[]; openQuick: () => void; openEdit: (t: Task) => void; goStudy: () => void }) {
  const now = new Date();
  const today = iso(now);
  const todays = tasks.filter(t => t.workDate === today || t.dueDate === today);
  const focusedMinutes = tasks.reduce((total, task) => total + (task.actual || 0), 0);
  const focusedHours = Math.floor(focusedMinutes / 60);
  const focusTime = `${focusedHours ? `${focusedHours}h ` : ""}${focusedMinutes % 60}m`;
  return <div className="page home-page">
    <PageHeading eyebrow="HOME CAFÉ" title="Good morning, Hana." detail={now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })} action={<button className="primary-button" onClick={openQuick}><Icon name="plus" />Quick add task</button>} />
    <div className="home-grid">
      <section className="cafe-hero">
        <div className="hero-copy"><span className="hero-kicker">AT YOUR TABLE</span><h2>What needs your<br />attention today?</h2><p>{todays.length ? `${todays.filter(t => !t.completed).length} of ${todays.length} tasks still open.` : "Nothing is scheduled yet."}</p><button className="dark-button" onClick={goStudy}><Icon name="play" size={16} />Start a focus session</button></div>
        <CafeScene />
      </section>
      <Panel title="Today’s focus" action={<span className="panel-count">{todays.filter(t => t.completed).length}/{todays.length}</span>} className="today-panel">
        <div className="task-list">{todays.length ? todays.map(t => <TaskRow key={t.id} task={t} toggle={() => toggleTask(t.id)} onEdit={() => openEdit(t)} compact />) : <EmptyState text="No tasks scheduled for today." />}</div>
      </Panel>
      <Panel title="Upcoming deadlines" action={<span className="section-note">next 7 days</span>} className="deadlines-panel quiet-panel">
        <div className="deadline-list">{upcoming.slice(0, 4).map(t => <button key={t.id} className="deadline-item" onClick={() => openEdit(t)}><div className="date-tile"><strong>{new Date(`${t.dueDate}T12:00:00`).getDate()}</strong><span>{new Date(`${t.dueDate}T12:00:00`).toLocaleDateString("en-US", { month: "short" })}</span></div><div><strong>{t.name}</strong><CategoryTag category={t.category} /></div><Icon name="chevron" size={15} /></button>)}</div>
      </Panel>
      <MiniCalendar tasks={tasks} />
      <Panel title="Daily habits" action={<span className="section-note">{habits.filter(h => h.completed).length} of {habits.length}</span>} className="habits-panel quiet-panel">
        <div className="habit-mini-list">{habits.map(h => <label key={h.id} className={h.completed ? "done" : ""}><Checkbox checked={h.completed} onChange={() => toggleHabit(h.id)} label={h.name} /><span>{h.name}</span></label>)}</div>
      </Panel>
      <section className="focus-summary"><div className="cup-icon"><span /></div><div><span>FOCUS LOG</span><strong>{focusTime}</strong><small>{focusedMinutes ? "logged across your current tasks" : "No sessions logged yet"}</small></div><div className="focus-bars" aria-hidden><i /><i /><i /><i /><i /><i /><i /></div></section>
    </div>
  </div>;
}

function CafeScene() {
  return <div className="cafe-scene" aria-label="Mochi sitting in a cozy café by the window">
    <div className="window"><div className="sun" /><div className="cloud one" /><div className="cloud two" /><div className="window-cross" /></div>
    <div className="shelf"><span className="plant" /><i /><i /><i /></div>
    <div className="hanging-lamp" />
    <div className="table"><span className="coffee"><i /></span><span className="book-stack" /></div>
    <div className="hero-cat"><PixelCat /></div>
  </div>;
}

function MiniCalendar({ tasks }: { tasks: Task[] }) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: first.getDay() }, () => 0).concat(Array.from({ length: days }, (_, i) => i + 1));
  return <Panel title={now.toLocaleDateString("en-US", { month: "long", year: "numeric" })} action={<div className="mini-arrows"><button>‹</button><button>›</button></div>} className="mini-calendar">
    <div className="week-row">{["S","M","T","W","T","F","S"].map((d, i) => <span key={i}>{d}</span>)}</div>
    <div className="mini-days">{cells.map((d, i) => <div key={i} className={d === now.getDate() ? "today" : ""}>{d || ""}{d > 0 && tasks.some(t => t.workDate === iso(new Date(now.getFullYear(), now.getMonth(), d))) && <i />}</div>)}</div>
  </Panel>;
}

function CalendarPage({ tasks, setTasks, toggleTask, openEdit, openQuick }: { tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>>; toggleTask: (id: number) => void; openEdit: (t: Task) => void; openQuick: () => void }) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [view, setView] = useState<"Month" | "Week">("Month");
  const [selected, setSelected] = useState(iso(new Date()));
  const base = new Date();
  const month = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const blanks = month.getDay();
  const cells = Array.from({ length: blanks }, () => null as number | null).concat(Array.from({ length: days }, (_, i) => i + 1));
  const filtered = useMemo(() => ({
    Today: tasks.filter(t => !t.completed && (t.workDate === iso(new Date()) || t.dueDate === iso(new Date()))),
    Upcoming: tasks.filter(t => !t.completed && !!t.workDate && t.workDate > iso(new Date())),
    "Brain dump": tasks.filter(t => !t.completed && !t.workDate),
    Completed: tasks.filter(t => t.completed),
  }), [tasks]);
  const dropTask = (date: string, id: number) => setTasks(current => current.map(t => t.id === id ? { ...t, workDate: date } : t));
  return <div className="page calendar-page">
    <PageHeading eyebrow="PLAN" title="Calendar & Tasks" detail="Schedule work, track deadlines, and keep the rest in your task basket." action={<button className="primary-button" onClick={openQuick}><Icon name="plus" />New task</button>} />
    <div className="calendar-workspace">
      <section className="full-calendar panel">
        <div className="calendar-toolbar">
          <div><button className="icon-button" onClick={() => setMonthOffset(x => x - 1)}>‹</button><button className="icon-button" onClick={() => setMonthOffset(x => x + 1)}>›</button><button className="outline-button" onClick={() => setMonthOffset(0)}>Today</button><h2>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h2></div>
          <div className="segmented"><button className={view === "Month" ? "active" : ""} onClick={() => setView("Month")}>Month</button><button className={view === "Week" ? "active" : ""} onClick={() => setView("Week")}>Week</button></div>
        </div>
        <div className={`calendar-grid ${view.toLowerCase()}`}>
          {["SUN","MON","TUE","WED","THU","FRI","SAT"].map(d => <div className="calendar-weekday" key={d}>{d}</div>)}
          {cells.map((day, index) => {
            if (!day) return <div className="calendar-cell muted-cell" key={`b${index}`} />;
            const date = iso(new Date(month.getFullYear(), month.getMonth(), day));
            const dayTasks = tasks.filter(t => t.workDate === date || (!t.workDate && t.dueDate === date));
            return <div key={date} className={`calendar-cell ${date === iso(new Date()) ? "current" : ""} ${selected === date ? "selected" : ""}`} onClick={() => setSelected(date)} onDragOver={e => e.preventDefault()} onDrop={e => dropTask(date, Number(e.dataTransfer.getData("taskId")))}>
              <span className="day-number">{day}</span>
              <div className="calendar-events">{dayTasks.slice(0, 3).map(t => <button key={t.id} className={`calendar-event ${t.completed ? "complete" : ""} ${t.dueDate === date && t.workDate !== date ? "deadline" : ""}`} style={{ "--event": categoryColors[t.category] } as React.CSSProperties} onClick={(e) => { e.stopPropagation(); openEdit(t); }}><i />{t.name}</button>)}{dayTasks.length > 3 && <span className="more-events">+{dayTasks.length - 3} more</span>}</div>
            </div>;
          })}
        </div>
        <div className="calendar-legend"><span><i className="work-dot" />Scheduled work</span><span><i className="deadline-dot" />Deadline</span><span><i className="complete-dot" />Completed</span></div>
      </section>
      <aside className="task-manager panel">
        <div className="task-manager-head"><div><span className="eyebrow">TASK BASKET</span><h2>My tasks</h2></div><button className="icon-button filled" onClick={openQuick}><Icon name="plus" /></button></div>
        <button className="quick-add-line" onClick={openQuick}><Icon name="plus" size={15} />Add something to your list...</button>
        <div className="task-sections">
          {Object.entries(filtered).map(([section, list]) => <div className="task-section" key={section}><div className="task-section-title"><strong>{section}</strong><span>{list.length}</span></div>{list.slice(0, section === "Completed" ? 3 : 5).map(t => <TaskRow key={t.id} task={t} toggle={() => toggleTask(t.id)} compact onEdit={() => openEdit(t)} draggable onDragStart={() => { (window.event as DragEvent)?.dataTransfer?.setData("taskId", String(t.id)); }} />)}</div>)}
        </div>
      </aside>
    </div>
  </div>;
}

function StudyPage({ tasks, setTasks, toggleTask, openQuick, activeTasks, setActiveTasks, focusMode, setFocusMode }: { tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>>; toggleTask: (id: number) => void; openQuick: () => void; activeTasks: number[]; setActiveTasks: React.Dispatch<React.SetStateAction<number[]>>; focusMode: boolean; setFocusMode: (v: boolean) => void }) {
  const [duration, setDuration] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [dailyGoal, setDailyGoal] = useState<number | null>(null);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSeconds(s => s > 0 ? s - 1 : 0), 1000);
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => { if (seconds === 0) setRunning(false); }, [seconds]);
  const setPreset = (min: number) => { setDuration(min); setSeconds(min * 60); setRunning(false); setIsBreak(false); };
  const queue = tasks.filter(t => t.inQueue && !t.completed);
  const selectedTasks = tasks.filter(t => activeTasks.includes(t.id) && !t.completed);
  const focusedMinutes = tasks.reduce((total, task) => total + (task.actual || 0), 0);
  const toggleFocusTask = (id: number) => setActiveTasks(ids => ids.includes(id) ? ids.filter(taskId => taskId !== id) : [...ids, id]);
  const finishSession = () => {
    setRunning(false);
    if (!selectedTasks.length) return;
    const elapsed = Math.max(1, duration - Math.floor(seconds / 60));
    const minutesPerTask = Math.max(1, Math.round(elapsed / selectedTasks.length));
    setTasks(ts => ts.map(t => activeTasks.includes(t.id) ? { ...t, actual: (t.actual || 0) + minutesPerTask } : t));
  };
  const chooseDailyGoal = () => {
    const value = prompt("Optional focus goal in minutes", dailyGoal ? String(dailyGoal) : "120");
    if (value === null) return;
    const minutes = Number(value);
    setDailyGoal(Number.isFinite(minutes) && minutes > 0 ? minutes : null);
  };
  const addToQueue = (id: number) => setTasks(ts => ts.map(t => t.id === id ? { ...t, inQueue: true } : t));
  return <div className={`page study-page ${focusMode ? "distraction-free" : ""}`}>
    {!focusMode && <PageHeading eyebrow="STUDY ZONE" title="Settle in & focus" detail="Choose the work for this session, then start the timer." action={<button className="outline-button" onClick={() => setFocusMode(true)}><Icon name="moon" />Enter focus mode</button>} />}
    {focusMode && <button className="exit-focus outline-button" onClick={() => setFocusMode(false)}><Icon name="chevron" size={15} />Exit focus mode</button>}
    <div className="study-layout">
      <section className="timer-room panel">
        <div className="rain-window" aria-hidden><i /><i /><i /><i /><i /><i /></div>
        <div className="timer-content">
          <span className="timer-label">{isBreak ? "REST & REFILL" : "FOCUS SESSION"}</span>
          <div className="timer-time">{pad(Math.floor(seconds / 60))}<b>:</b>{pad(seconds % 60)}</div>
          <div className="preset-row">{[25,45,60].map(m => <button key={m} className={duration === m && !isBreak ? "active" : ""} onClick={() => setPreset(m)}>{m} min</button>)}<button onClick={() => { const value = Number(prompt("Custom minutes", "30")); if (value > 0) setPreset(value); }}>Custom</button></div>
          <div className="timer-task"><span>FOCUSING ON {selectedTasks.length > 1 ? `· ${selectedTasks.length} TASKS` : ""}</span>
            {selectedTasks.length ? <div className="focus-task-chips">{selectedTasks.map(task => <span key={task.id}>{task.name}</span>)}</div> : <strong>Choose one or more tasks from your queue</strong>}
          </div>
          <div className="timer-controls"><button className="round-control small" onClick={() => { setSeconds(duration * 60); setRunning(false); }} aria-label="Reset timer"><Icon name="reset" /></button><button className="round-control play-control" onClick={() => { if (!running) setFocusMode(true); setRunning(!running); }} aria-label={running ? "Pause timer" : "Start timer"}><Icon name={running ? "pause" : "play"} size={26} /></button><button className="round-control small" onClick={() => { setIsBreak(true); setRunning(false); setSeconds(5 * 60); }} aria-label="Start break"><Icon name="clock" /></button></div>
          <button className="finish-button" onClick={finishSession}>Finish session early</button>
        </div>
        <div className="study-cat"><PixelCat mood={running ? "sleep" : "sit"} /><div className="coffee-steam">~<br />~</div><div className="pixel-mug" /></div>
        <div className={`study-total ${dailyGoal ? "has-goal" : "no-goal"}`}><span>FOCUS LOG</span><strong>{Math.floor(focusedMinutes / 60) ? `${Math.floor(focusedMinutes / 60)}h ` : ""}{focusedMinutes % 60}m</strong>{dailyGoal ? <><div><i style={{ width: `${Math.min(100, (focusedMinutes / dailyGoal) * 100)}%` }} /></div><button className="goal-button" onClick={chooseDailyGoal}>Goal: {Math.floor(dailyGoal / 60) ? `${Math.floor(dailyGoal / 60)}h ` : ""}{dailyGoal % 60 ? `${dailyGoal % 60}m` : ""}</button><button className="clear-goal" onClick={() => setDailyGoal(null)} aria-label="Remove daily focus goal">×</button></> : <button className="goal-button set-goal" onClick={chooseDailyGoal}><Icon name="plus" size={13} />Set an optional goal</button>}</div>
      </section>
      {!focusMode && <section className="queue-panel panel">
        <div className="queue-head"><div><span className="eyebrow">YOUR TABLE</span><h2>Study queue</h2></div><button className="icon-button filled" onClick={openQuick}><Icon name="plus" /></button></div>
        <p className="queue-hint">Select one task or bundle several together for this session.</p>
        <div className="queue-list">
          {queue.map((t, index) => {
            const selected = activeTasks.includes(t.id);
            return <div className={`queue-card ${selected ? "active" : ""}`} key={t.id} draggable>
              <span className="drag-handle">⠿</span><div className="queue-index">{pad(index + 1)}</div><div className="queue-info"><strong>{t.name}</strong><div><CategoryTag category={t.category} /><span>{t.actual || 0}/{t.estimate} min</span></div></div>
              <button className={`session-select ${selected ? "selected" : ""}`} onClick={() => toggleFocusTask(t.id)} aria-label={`${selected ? "Remove" : "Add"} ${t.name} ${selected ? "from" : "to"} focus session`}>{selected ? <Icon name="check" size={13} /> : <Icon name="plus" size={13} />}<span>{selected ? "Selected" : "Focus"}</span></button>
              <Checkbox checked={t.completed} onChange={() => { toggleTask(t.id); setActiveTasks(ids => ids.filter(id => id !== t.id)); }} label={t.name} />
            </div>;
          })}
          {!queue.length && <EmptyState text="No tasks in the study queue." />}
        </div>
        <div className="available-tasks"><span>ADD FROM TASK BASKET</span>{tasks.filter(t => !t.completed && !t.inQueue).slice(0, 3).map(t => <button key={t.id} onClick={() => addToQueue(t.id)}><Icon name="plus" size={14} />{t.name}</button>)}</div>
      </section>}
    </div>
  </div>;
}

function SettingsPage({ dark, setDark, reducedMotion, setReducedMotion }: { dark: boolean; setDark: (v: boolean) => void; reducedMotion: boolean; setReducedMotion: (v: boolean) => void }) {
  return <div className="page settings-page">
    <PageHeading eyebrow="PREFERENCES" title="Settings" detail="Adjust the planner, timer, and appearance." />
    <div className="settings-grid">
      <Panel title="Task categories" action={<button className="text-button"><Icon name="plus" size={14} />Add category</button>}>
        <div className="category-settings">{(Object.keys(categoryColors) as Category[]).map(c => <div key={c}><i style={{ background: categoryColors[c] }} /><span>{c}</span><button>•••</button></div>)}</div>
      </Panel>
      <Panel title="Focus timer">
        <div className="setting-row"><div><strong>Focus duration</strong><span>Default length of a study session</span></div><select defaultValue="25"><option>25 minutes</option><option>45 minutes</option><option>60 minutes</option></select></div>
        <div className="setting-row"><div><strong>Break duration</strong><span>A gentle pause between sessions</span></div><select defaultValue="5"><option>5 minutes</option><option>10 minutes</option><option>15 minutes</option></select></div>
        <Toggle label="Timer sounds" detail="Soft chime when a session ends" checked={true} />
      </Panel>
      <Panel title="Appearance">
        <Toggle label="Dark café theme" detail="Dim the lights for late-night study" checked={dark} onChange={() => setDark(!dark)} />
        <Toggle label="Reduced motion" detail="Pause decorative animations" checked={reducedMotion} onChange={() => setReducedMotion(!reducedMotion)} />
        <div className="setting-row"><div><strong>Week starts on</strong><span>Choose your calendar layout</span></div><select><option>Sunday</option><option>Monday</option></select></div>
      </Panel>
      <Panel title="Mochi’s corner">
        <div className="cat-setting"><PixelCat /><div><strong>Cat appearance</strong><span>Warm caramel tabby</span><button className="outline-button">Customize</button></div></div>
      </Panel>
      <Panel title="Your data" className="data-panel">
        <p>Your planner stays on this device. Save a backup anytime for peace of mind.</p>
        <div><button className="outline-button"><Icon name="download" />Export backup</button><button className="outline-button">Import data</button></div>
      </Panel>
    </div>
  </div>;
}

function Toggle({ label, detail, checked, onChange }: { label: string; detail: string; checked: boolean; onChange?: () => void }) {
  return <div className="setting-row"><div><strong>{label}</strong><span>{detail}</span></div><button className={`toggle ${checked ? "on" : ""}`} onClick={onChange}><i /></button></div>;
}

function TaskModal({ quick, task, onClose, onSave, onDelete }: { quick: boolean; task: Task | null; onClose: () => void; onSave: (task: Omit<Task, "id" | "completed"> & { id?: number; completed?: boolean }) => void; onDelete?: () => void }) {
  const [name, setName] = useState(task?.name || "");
  const [description, setDescription] = useState(task?.description || "");
  const [category, setCategory] = useState<Category>(task?.category || "Academics");
  const [priority, setPriority] = useState<Priority>(task?.priority || "Medium");
  const [workDate, setWorkDate] = useState(task?.workDate || "");
  const [dueDate, setDueDate] = useState(task?.dueDate || "");
  const [estimate, setEstimate] = useState(task?.estimate || 25);
  const submit = (e: FormEvent) => { e.preventDefault(); if (!name.trim()) return; onSave({ id: task?.id, completed: task?.completed, inQueue: task?.inQueue, actual: task?.actual, name: name.trim(), description, category, priority, workDate: workDate || undefined, dueDate: dueDate || undefined, estimate }); };
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><form className={`modal ${quick ? "quick-modal" : ""}`} onSubmit={submit}>
    <div className="modal-top"><div><span className="eyebrow">{quick ? "QUICK ADD" : task ? "EDIT TASK" : "NEW TASK"}</span><h2>{quick ? "What’s on your mind?" : task ? "Task details" : "Add to your planner"}</h2></div><button type="button" className="modal-close" onClick={onClose}>×</button></div>
    <label className="field"><span>Task name</span><input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Review lecture notes" /></label>
    {!quick && <><label className="field"><span>Notes <small>optional</small></span><textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Add any helpful details..." /></label>
      <div className="field-row"><label className="field"><span>Scheduled work date</span><input type="date" value={workDate} onChange={e => setWorkDate(e.target.value)} /></label><label className="field"><span>Deadline</span><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></label></div>
      <div className="field-row thirds"><label className="field"><span>Category</span><select value={category} onChange={e => setCategory(e.target.value as Category)}>{Object.keys(categoryColors).map(c => <option key={c}>{c}</option>)}</select></label><label className="field"><span>Priority</span><select value={priority} onChange={e => setPriority(e.target.value as Priority)}><option>Low</option><option>Medium</option><option>High</option></select></label><label className="field"><span>Estimate</span><input type="number" min="0" value={estimate} onChange={e => setEstimate(Number(e.target.value))} /></label></div>
    </>}
    <div className="modal-actions">{onDelete && <button type="button" className="delete-button" onClick={onDelete}><Icon name="trash" size={15} />Delete</button>}<span /><button type="button" className="outline-button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit">{task ? "Save changes" : "Add task"}</button></div>
  </form></div>;
}

export default App;
