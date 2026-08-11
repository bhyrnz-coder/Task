 "use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell, CalendarDays, Check, CheckCircle2, ChevronDown, Clock3,
  LayoutDashboard, ListTodo, Menu, Plus, Search, Settings, Target,
  Trash2, X
} from "lucide-react";
import {
  addDays, endOfMonth, format, isSameDay, startOfMonth, startOfWeek,
  endOfWeek, eachDayOfInterval
} from "date-fns";
import { supabase } from "../lib/supabase";

type Frequency = "daily" | "weekly" | "monthly" | "quarterly" | "yearly";
type Status = "todo" | "in_progress" | "done";

type Task = {
  id: string;
  title: string;
  description: string;
  frequency: Frequency;
  status: Status;
  due_date: string | null;
  reminder_at?: string | null;
  position: number;
};

const demoTasks: Task[] = [
  { id:"1", title:"Check editor submissions", description:"Review all editor submissions and provide feedback before 6 PM.", frequency:"daily", status:"todo", due_date:format(new Date(),"yyyy-MM-dd"), position:1 },
  { id:"2", title:"Send client revisions", description:"Send the final revisions to the client and confirm receipt.", frequency:"daily", status:"done", due_date:format(new Date(),"yyyy-MM-dd"), position:2 },
  { id:"3", title:"Review payroll", description:"Check this week's payroll calculations and ensure accuracy.", frequency:"weekly", status:"todo", due_date:format(new Date(),"yyyy-MM-dd"), position:3 },
  { id:"4", title:"Plan content for social media", description:"Outline content ideas and schedule posts for this week.", frequency:"weekly", status:"in_progress", due_date:format(addDays(new Date(),1),"yyyy-MM-dd"), position:4 },
  { id:"5", title:"Review business finances", description:"Look over revenue, expenses, and cash flow.", frequency:"monthly", status:"todo", due_date:format(addDays(new Date(),5),"yyyy-MM-dd"), position:5 },
  { id:"6", title:"Set quarterly goals", description:"Review the last quarter and define priorities for the next one.", frequency:"quarterly", status:"todo", due_date:format(addDays(new Date(),12),"yyyy-MM-dd"), position:6 },
];

export default function Home() {
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const [view, setView] = useState<"list"|"kanban"|"calendar">("list");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const today = new Date();

  async function loadTasks() {
    setLoading(true);
    if (!supabase) {
      setTasks(demoTasks);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from("tasks").select("*").order("position");
    if (error) {
      console.error(error);
      setTasks(demoTasks);
    } else {
      setTasks((data as Task[]) || []);
    }
    setLoading(false);
  }

  useEffect(() => { loadTasks(); }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return tasks
      .filter(t => t.frequency === frequency)
      .filter(t => !q || `${t.title} ${t.description}`.toLowerCase().includes(q))
      .sort((a,b) => a.position - b.position);
  }, [tasks, frequency, search]);

  const completed = filtered.filter(t => t.status === "done").length;
  const progress = filtered.length ? Math.round((completed / filtered.length) * 100) : 0;

  async function updateTask(id: string, patch: Partial<Task>) {
    setTasks(prev => prev.map(t => t.id === id ? {...t, ...patch} : t));
    if (supabase) {
      const { error } = await supabase.from("tasks").update({...patch, updated_at:new Date().toISOString()}).eq("id", id);
      if (error) console.error(error);
    }
  }

  async function deleteTask(id: string) {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (supabase) await supabase.from("tasks").delete().eq("id", id);
  }

  async function addTask(data: Omit<Task, "id"|"position">) {
    const optimistic: Task = {...data, id: crypto.randomUUID(), position: Date.now()};
    if (supabase) {
      const { data: inserted, error } = await supabase.from("tasks").insert(data).select().single();
      if (error) { console.error(error); return; }
      setTasks(prev => [...prev, inserted as Task]);
    } else {
      setTasks(prev => [...prev, optimistic]);
    }
    setShowAdd(false);
  }

  const title = frequency[0].toUpperCase() + frequency.slice(1);

  return (
    <main className="shell">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand"><div className="brandMark"><Check /></div><div><strong>TaskFlow</strong><span>Stay focused. Get things done.</span></div></div>
        <nav>
          {(["daily","weekly","monthly","quarterly","yearly"] as Frequency[]).map(f => (
            <button key={f} className={frequency===f ? "navItem active" : "navItem"} onClick={()=>setFrequency(f)}>
              <CalendarDays size={19}/>{f[0].toUpperCase()+f.slice(1)}
            </button>
          ))}
          <div className="navDivider"/>
          <button className="navItem"><ListTodo size={19}/>All Tasks</button>
          <button className="navItem"><CheckCircle2 size={19}/>Completed</button>
          <button className="navItem"><Bell size={19}/>Reminders</button>
          <button className="navItem"><Settings size={19}/>Settings</button>
        </nav>
        <div className="profile"><div className="avatar">R</div><div><strong>Renz Anthony</strong><span>Personal workspace</span></div><ChevronDown size={16}/></div>
      </aside>

      <section className="content">
        <header className="topbar">
          <button className="mobileMenu" onClick={()=>setMenuOpen(v=>!v)}><Menu/></button>
          <div><div className="eyebrow">WORKSPACE</div><h1>{title}</h1><p>{format(today,"EEEE, MMMM d, yyyy")}</p></div>
          <div className="actions">
            <div className="search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks..." /></div>
            <button className="primary" onClick={()=>setShowAdd(true)}><Plus size={18}/> Add Task</button>
          </div>
        </header>

        <div className="viewBar">
          <div className="tabs">
            {(["list","kanban","calendar"] as const).map(v=><button key={v} className={view===v?"viewActive":""} onClick={()=>setView(v)}>{v==="list"?"List View":v==="kanban"?"Kanban":"Calendar"}</button>)}
          </div>
          <div className="sync">{supabase ? "● Synced with Supabase" : "● Demo mode — add Supabase keys"}</div>
        </div>

        <section className="stats">
          <div className="ring" style={{"--p":`${progress*3.6}deg`} as React.CSSProperties}><span>{completed}<small>/{filtered.length}</small></span></div>
          <div><span className="statLabel">{title} Progress</span><strong>{completed} of {filtered.length} tasks completed</strong></div>
          <div className="statItem"><span className="dot neutral"></span><strong>{filtered.length}</strong><span>Total</span></div>
          <div className="statItem"><span className="dot green"></span><strong>{completed}</strong><span>Completed</span></div>
          <div className="statItem"><span className="dot amber"></span><strong>{filtered.length-completed}</strong><span>Pending</span></div>
        </section>

        {loading ? <div className="empty">Loading tasks…</div> :
          view==="list" ? <ListView tasks={filtered} onToggle={t=>updateTask(t.id,{status:t.status==="done"?"todo":"done"})} onDelete={deleteTask}/> :
          view==="kanban" ? <KanbanView tasks={filtered} onStatus={(t,s)=>updateTask(t.id,{status:s})} onDelete={deleteTask}/> :
          <CalendarView tasks={tasks.filter(t=>t.frequency===frequency)} onToggle={t=>updateTask(t.id,{status:t.status==="done"?"todo":"done"})}/>
        }

        <div className="tip"><Target size={17}/> Your tasks are stored in Supabase when connected. Switch views without changing your data.</div>
      </section>

      {showAdd && <AddModal frequency={frequency} onClose={()=>setShowAdd(false)} onAdd={addTask}/>}
    </main>
  );
}

function ListView({tasks,onToggle,onDelete}:{tasks:Task[],onToggle:(t:Task)=>void,onDelete:(id:string)=>void}) {
  if (!tasks.length) return <div className="empty">No tasks here yet. Add your first task.</div>;
  return <section className="taskPanel">{tasks.map(t=>
    <div className="taskRow" key={t.id}>
      <button className={`check ${t.status==="done"?"checked":""}`} onClick={()=>onToggle(t)}>{t.status==="done"&&<Check size={16}/>}</button>
      <div className="taskInfo"><h3 className={t.status==="done"?"strike":""}>{t.title}</h3><p>{t.description}</p></div>
      <div className="taskMeta">{t.due_date&&<span><Clock3 size={14}/>{format(new Date(t.due_date+"T12:00:00"),"MMM d")}</span>}<button className="iconBtn" onClick={()=>onDelete(t.id)}><Trash2 size={15}/></button></div>
    </div>
  )}</section>;
}

function KanbanView({tasks,onStatus,onDelete}:{tasks:Task[],onStatus:(t:Task,s:Status)=>void,onDelete:(id:string)=>void}) {
  const cols: {key:Status,label:string}[]=[{key:"todo",label:"To Do"},{key:"in_progress",label:"In Progress"},{key:"done",label:"Done"}];
  return <div className="kanban">{cols.map(c=><div className="column" key={c.key}><div className="columnHead"><span>{c.label}</span><b>{tasks.filter(t=>t.status===c.key).length}</b></div>{tasks.filter(t=>t.status===c.key).map(t=><div className="card" key={t.id}><div className="cardTop"><span className={`pill ${c.key}`}>{c.label}</span><button className="iconBtn" onClick={()=>onDelete(t.id)}><Trash2 size={14}/></button></div><h3>{t.title}</h3><p>{t.description}</p><select value={t.status} onChange={e=>onStatus(t,e.target.value as Status)}><option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option></select></div>)}</div>)}</div>;
}

function CalendarView({tasks,onToggle}:{tasks:Task[],onToggle:(t:Task)=>void}) {
  const [month,setMonth]=useState(new Date());
  const days=eachDayOfInterval({start:startOfWeek(startOfMonth(month)),end:endOfWeek(endOfMonth(month))});
  return <section className="calendar"><div className="calendarHead"><button onClick={()=>setMonth(addDays(startOfMonth(month),-1))}>←</button><h2>{format(month,"MMMM yyyy")}</h2><button onClick={()=>setMonth(addDays(endOfMonth(month),1))}>→</button></div><div className="weekdays">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><b key={d}>{d}</b>)}</div><div className="calendarGrid">{days.map(day=>{const dayTasks=tasks.filter(t=>t.due_date&&isSameDay(new Date(t.due_date+"T12:00:00"),day));return <div className={`day ${isSameDay(day,new Date())?"today":""}`} key={day.toISOString()}><span>{format(day,"d")}</span>{dayTasks.map(t=><button key={t.id} className={t.status==="done"?"calTask done":"calTask"} onClick={()=>onToggle(t)}>{t.title}</button>)}</div>})}</div></section>;
}

function AddModal({frequency,onClose,onAdd}:{frequency:Frequency,onClose:()=>void,onAdd:(d:Omit<Task,"id"|"position">)=>void}) {
  const [title,setTitle]=useState(""); const [description,setDescription]=useState(""); const [date,setDate]=useState(format(new Date(),"yyyy-MM-dd")); const [status,setStatus]=useState<Status>("todo");
  return <div className="overlay"><div className="modal"><div className="modalHead"><div><span className="eyebrow">NEW TASK</span><h2>Add a {frequency} task</h2></div><button className="iconBtn" onClick={onClose}><X/></button></div><label>Title<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs to be done?"/></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Add some details…"/></label><label>Due date<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value as Status)}><option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option></select></label><div className="modalActions"><button className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={!title.trim()} onClick={()=>onAdd({title:title.trim(),description,frequency,status,due_date:date,position:Date.now()})}><Plus size={17}/> Create Task</button></div></div></div>;
}
