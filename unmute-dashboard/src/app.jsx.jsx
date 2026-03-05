import { useState, useEffect } from "react";

/* ─── PALETTE ─────────────────────────────────────────── */
const C = {
  bg:"#F7F3EE", parchment:"#EFE9DE", card:"#FDFAF6", border:"#E5DDD3",
  sand:"#D6CBBB", clay:"#C4A882", terra:"#B87355", blush:"#DEB8A0",
  sage:"#9AAF8F", moss:"#6E8C63", dusty:"#90A8B4", slate:"#5F7D8A",
  lavender:"#B8A8C8", ink:"#2E2820", charcoal:"#4A3F38", muted:"#9A8E84",
  white:"#FDFCFA", unmute:"#B87355", cambridge:"#6E8C63", estado:"#90A8B4",
};

/* ─── DEFAULT DATA ────────────────────────────────────── */
const DEFAULT_STUDENTS = [
  { id:1, name:"Gabriela",   level:"B2", book:"EF Upper-Int",   unit:"Unit 6A", classes:35, total:48, note:"Excelente producción oral.", color:C.terra,  icon:"🎙️" },
  { id:2, name:"Josué",      level:"B1", book:"EF Intermediate",unit:"Unit 5B", classes:28, total:48, note:"Buena comprensión lectora.", color:C.dusty,  icon:"🎙️" },
  { id:3, name:"Felicitas",  level:"A2", book:"EF Pre-Int",     unit:"Unit 4A", classes:22, total:48, note:"Motivada y constante.",      color:C.sage,   icon:"🎙️" },
  { id:4, name:"María J.",   level:"B1", book:"EF Intermediate",unit:"Unit 5B", classes:29, total:48, note:"Perfil auditivo dominante.", color:C.clay,   icon:"🎙️" },
  { id:5, name:"Melina",     level:"C1", book:"EF Advanced",    unit:"Unit 3A", classes:40, total:48, note:"Enfocar en registro formal.", color:C.moss,   icon:"🎙️" },
];

const DEFAULT_LESSONS = [];

const LEVELS  = ["Starter","A1","A2","B1","B2","C1","C2"];
const BOOKS   = ["EF Beginner","EF Elementary","EF Pre-Int","EF Intermediate","EF Upper-Int","EF Advanced","Prepare A1","Prepare A2","Prepare B1","Prepare B2","Jolly Phonics","Own materials"];
const WORLDS  = ["Unmute","Cambridge","Estado"];
const MODES   = ["Virtual","Presencial"];

/* ─── STORAGE ─────────────────────────────────────────── */
function load(key, def) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; }
  catch { return def; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

/* ─── SMALL UI ────────────────────────────────────────── */
function Btn({ children, onClick, color = C.terra, small, outline, danger }) {
  const bg = danger ? "#C0444420" : outline ? "transparent" : color;
  const col = danger ? "#C04444" : outline ? color : C.white;
  const brd = danger ? "#C04444" : color;
  return (
    <button onClick={onClick} style={{
      background:bg, color:col, border:`1.5px solid ${brd}`,
      borderRadius:8, padding: small ? "5px 12px" : "8px 18px",
      fontSize: small ? 11 : 13, fontWeight:600, cursor:"pointer",
      fontFamily:"'Jost',sans-serif", whiteSpace:"nowrap",
    }}>{children}</button>
  );
}

function Input({ label, value, onChange, type="text", options, rows }) {
  const style = { width:"100%", background:C.parchment, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 12px", fontSize:13, color:C.ink, fontFamily:"'Jost',sans-serif", outline:"none" };
  return (
    <div style={{ marginBottom:12 }}>
      {label && <div style={{ fontSize:11, color:C.muted, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:4, fontFamily:"'Jost',sans-serif" }}>{label}</div>}
      {options
        ? <select value={value} onChange={e=>onChange(e.target.value)} style={style}>
            {options.map(o=><option key={o}>{o}</option>)}
          </select>
        : rows
          ? <textarea value={value} onChange={e=>onChange(e.target.value)} rows={rows} style={{...style, resize:"none"}} />
          : <input type={type} value={value} onChange={e=>onChange(e.target.value)} style={style} />
      }
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"#2E282088", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:18, padding:"28px 32px", width:"100%", maxWidth:480, maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <h3 style={{ margin:0, fontFamily:"'Cormorant Garamond',serif", fontSize:22, color:C.ink }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color:C.muted }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ProgressBar({ value, max, color }) {
  const pct = Math.min(100, Math.round((value/max)*100));
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
        <span style={{ fontSize:11, color:C.muted, fontFamily:"'Jost',sans-serif" }}>Progreso del módulo</span>
        <span style={{ fontSize:12, fontWeight:700, color, fontFamily:"'Jost',sans-serif" }}>{value}/{max} · {pct}%</span>
      </div>
      <div style={{ background:C.sand, borderRadius:10, height:7, overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:color, borderRadius:10, transition:"width 0.4s ease" }} />
      </div>
    </div>
  );
}

function SectionHead({ icon, title, sub, action }) {
  return (
    <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:24 }}>
      <div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:20 }}>{icon}</span>
          <h2 style={{ margin:0, fontFamily:"'Cormorant Garamond',Georgia,serif", fontSize:26, fontWeight:700, color:C.ink }}>{title}</h2>
        </div>
        {sub && <p style={{ margin:"3px 0 0 30px", fontSize:12, color:C.muted, fontFamily:"'Jost',sans-serif" }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/* ─── VIEWS ────────────────────────────────────────────── */

/* STUDENTS */
function StudentsView({ students, setStudents }) {
  const [sel, setSel]       = useState(0);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding]   = useState(false);
  const [draft, setDraft]     = useState({});
  const [confirmDel, setConfirmDel] = useState(false);

  const s = students[sel] || students[0];

  function openEdit() { setDraft({...s}); setEditing(true); }
  function saveEdit() {
    setStudents(prev => { const n=[...prev]; n[sel]={...draft}; save("uto_students",n); return n; });
    setEditing(false);
  }
  function openAdd() { setDraft({ id:Date.now(), name:"", level:"B1", book:"EF Intermediate", unit:"", classes:0, total:48, note:"", color:C.clay, icon:"🎙️" }); setAdding(true); }
  function saveAdd() {
    if (!draft.name.trim()) return;
    setStudents(prev => { const n=[...prev, draft]; save("uto_students",n); return n; });
    setAdding(false); setSel(students.length);
  }
  function deleteStudent() {
    setStudents(prev => { const n=prev.filter((_,i)=>i!==sel); save("uto_students",n); return n; });
    setSel(0); setConfirmDel(false);
  }
  function updateField(field, val) {
    const updated = {...s, [field]: field==="classes"||field==="total" ? Number(val) : val };
    setStudents(prev => { const n=[...prev]; n[sel]=updated; save("uto_students",n); return n; });
  }

  if (!s) return <div style={{ color:C.muted, fontFamily:"'Jost',sans-serif", padding:20 }}>No hay alumnos todavía. <Btn small onClick={openAdd}>+ Agregar alumno</Btn></div>;

  return (
    <div>
      <SectionHead icon="✦" title="Students' Profiles"
        sub="Editá el progreso, las notas y el material de cada alumno"
        action={<Btn onClick={openAdd}>+ Nuevo alumno</Btn>}
      />
      <div style={{ display:"grid", gridTemplateColumns:"220px 1fr", gap:20 }}>
        {/* List */}
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {students.map((st,i)=>(
            <button key={st.id} onClick={()=>setSel(i)} style={{
              background:sel===i?C.parchment:C.card, border:`1.5px solid ${sel===i?st.color:C.border}`,
              borderRadius:12, padding:"11px 13px", cursor:"pointer", display:"flex", alignItems:"center", gap:11, textAlign:"left",
            }}>
              <div style={{ width:34,height:34,borderRadius:"50%",background:st.color+"22",border:`2px solid ${st.color}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:st.color,fontFamily:"'Jost',sans-serif",flexShrink:0 }}>
                {st.name.slice(0,2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight:700,color:C.ink,fontSize:13,fontFamily:"'Jost',sans-serif" }}>{st.name}</div>
                <div style={{ fontSize:11,color:C.muted,fontFamily:"'Jost',sans-serif" }}>{st.level} · {Math.round((st.classes/st.total)*100)}%</div>
              </div>
            </button>
          ))}
        </div>

        {/* Card */}
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:18, padding:"26px 28px" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
            <div style={{ display:"flex", gap:14, alignItems:"center" }}>
              <div style={{ width:54,height:54,borderRadius:"50%",background:s.color+"22",border:`2px solid ${s.color}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:700,color:s.color,fontFamily:"'Jost',sans-serif" }}>
                {s.name.slice(0,2).toUpperCase()}
              </div>
              <div>
                <h3 style={{ margin:0,fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:700,color:C.ink }}>{s.name}</h3>
                <div style={{ fontSize:12,color:C.muted,fontFamily:"'Jost',sans-serif" }}>Unmute English · {s.icon} · {s.level}</div>
              </div>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <Btn small outline color={C.terra} onClick={openEdit}>✏️ Editar</Btn>
              <Btn small danger onClick={()=>setConfirmDel(true)}>🗑</Btn>
            </div>
          </div>

          <div style={{ background:C.parchment,borderRadius:12,padding:"16px 18px",marginBottom:16 }}>
            <div style={{ fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.1em",fontFamily:"'Jost',sans-serif",marginBottom:4 }}>📖 Material activo</div>
            <div style={{ fontWeight:700,color:C.ink,fontSize:14,fontFamily:"'Jost',sans-serif" }}>{s.book}</div>
            <div style={{ color:s.color,fontSize:13,marginTop:3,fontFamily:"'Jost',sans-serif" }}>{s.unit}</div>
          </div>

          <div style={{ marginBottom:16 }}>
            <ProgressBar value={s.classes} max={s.total} color={s.color} />
            <div style={{ display:"flex", gap:10, marginTop:10, alignItems:"center" }}>
              <span style={{ fontSize:12,color:C.muted,fontFamily:"'Jost',sans-serif" }}>Clases dadas:</span>
              <input type="number" value={s.classes} min={0} max={s.total}
                onChange={e=>updateField("classes", e.target.value)}
                style={{ width:60,background:C.parchment,border:`1px solid ${C.border}`,borderRadius:8,padding:"4px 8px",fontSize:13,fontWeight:700,color:s.color,fontFamily:"'Jost',sans-serif",outline:"none",textAlign:"center" }} />
              <span style={{ fontSize:12,color:C.muted,fontFamily:"'Jost',sans-serif" }}>de {s.total}</span>
            </div>
          </div>

          <div style={{ background:"#FBF7EE",border:`1px dashed ${C.clay}`,borderRadius:12,padding:"14px 16px" }}>
            <div style={{ fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.1em",fontFamily:"'Jost',sans-serif",marginBottom:6 }}>✉ Nota de seguimiento</div>
            <textarea value={s.note} onChange={e=>updateField("note",e.target.value)} rows={2}
              style={{ width:"100%",background:"transparent",border:"none",fontSize:13,color:C.charcoal,fontFamily:"'Jost',sans-serif",fontStyle:"italic",lineHeight:1.7,resize:"none",outline:"none" }} />
          </div>
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <Modal title={`Editar — ${draft.name}`} onClose={()=>setEditing(false)}>
          <Input label="Nombre" value={draft.name} onChange={v=>setDraft(p=>({...p,name:v}))} />
          <Input label="Nivel" value={draft.level} onChange={v=>setDraft(p=>({...p,level:v}))} options={LEVELS} />
          <Input label="Libro" value={draft.book} onChange={v=>setDraft(p=>({...p,book:v}))} options={BOOKS} />
          <Input label="Unidad actual" value={draft.unit} onChange={v=>setDraft(p=>({...p,unit:v}))} />
          <Input label="Total del módulo" value={draft.total} onChange={v=>setDraft(p=>({...p,total:Number(v)}))} type="number" />
          <div style={{ display:"flex",gap:10,marginTop:8 }}><Btn onClick={saveEdit}>Guardar</Btn><Btn outline color={C.muted} onClick={()=>setEditing(false)}>Cancelar</Btn></div>
        </Modal>
      )}
      {adding && (
        <Modal title="Nuevo alumno" onClose={()=>setAdding(false)}>
          <Input label="Nombre" value={draft.name} onChange={v=>setDraft(p=>({...p,name:v}))} />
          <Input label="Nivel" value={draft.level} onChange={v=>setDraft(p=>({...p,level:v}))} options={LEVELS} />
          <Input label="Libro" value={draft.book} onChange={v=>setDraft(p=>({...p,book:v}))} options={BOOKS} />
          <Input label="Unidad actual" value={draft.unit} onChange={v=>setDraft(p=>({...p,unit:v}))} />
          <Input label="Total del módulo" value={draft.total} onChange={v=>setDraft(p=>({...p,total:Number(v)}))} type="number" />
          <div style={{ display:"flex",gap:10,marginTop:8 }}><Btn onClick={saveAdd}>Agregar</Btn><Btn outline color={C.muted} onClick={()=>setAdding(false)}>Cancelar</Btn></div>
        </Modal>
      )}
      {confirmDel && (
        <Modal title="¿Eliminar alumno?" onClose={()=>setConfirmDel(false)}>
          <p style={{ fontFamily:"'Jost',sans-serif",color:C.charcoal,fontSize:14 }}>¿Segura que querés eliminar a <strong>{s.name}</strong>? Esta acción no se puede deshacer.</p>
          <div style={{ display:"flex",gap:10 }}><Btn danger onClick={deleteStudent}>Sí, eliminar</Btn><Btn outline color={C.muted} onClick={()=>setConfirmDel(false)}>Cancelar</Btn></div>
        </Modal>
      )}
    </div>
  );
}

/* LESSON PLANNER */
function PlannerView({ students, lessons, setLessons }) {
  const [adding, setAdding]   = useState(false);
  const [viewing, setViewing] = useState(null);
  const [filter, setFilter]   = useState("Todos");
  const [draft, setDraft]     = useState({});

  const EMPTY = { id:Date.now(), title:"", date:"", student:"", world:"Unmute", mode:"Virtual", objective:"", warmup:"", task:"", output:"", quickNote:"", done:false };

  function openAdd() { setDraft({...EMPTY, id:Date.now()}); setAdding(true); }
  function saveAdd() {
    if (!draft.title.trim()) return;
    setLessons(prev=>{ const n=[...prev,draft]; save("uto_lessons",n); return n; });
    setAdding(false);
  }
  function toggleDone(id) {
    setLessons(prev=>{ const n=prev.map(l=>l.id===id?{...l,done:!l.done}:l); save("uto_lessons",n); return n; });
  }
  function deleteLesson(id) {
    setLessons(prev=>{ const n=prev.filter(l=>l.id!==id); save("uto_lessons",n); return n; });
    setViewing(null);
  }
  function updateLesson(id, field, val) {
    setLessons(prev=>{ const n=prev.map(l=>l.id===id?{...l,[field]:val}:l); save("uto_lessons",n); return n; });
    setViewing(prev=>prev&&prev.id===id?{...prev,[field]:val}:prev);
  }

  const worldColor = { Unmute:C.terra, Cambridge:C.moss, Estado:C.slate };
  const filtered = filter==="Todos" ? lessons : lessons.filter(l=>l.world===filter);

  return (
    <div>
      <SectionHead icon="📋" title="Lesson Planner"
        sub="Creá, editás y seguís cada clase. Se guarda automáticamente."
        action={<Btn onClick={openAdd}>+ Nueva clase</Btn>}
      />

      {/* Filter tabs */}
      <div style={{ display:"flex",gap:8,marginBottom:20 }}>
        {["Todos","Unmute","Cambridge","Estado"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{
            background:filter===f?C.terra+"22":C.card, border:`1.5px solid ${filter===f?C.terra:C.border}`,
            borderRadius:8,padding:"6px 16px",cursor:"pointer",fontSize:12,fontWeight:600,
            color:filter===f?C.terra:C.muted,fontFamily:"'Jost',sans-serif",
          }}>{f}</button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ background:C.card,border:`1px dashed ${C.border}`,borderRadius:14,padding:"40px",textAlign:"center" }}>
          <div style={{ fontSize:32,marginBottom:10 }}>📋</div>
          <div style={{ color:C.muted,fontFamily:"'Jost',sans-serif",fontSize:14 }}>No hay clases todavía. ¡Creá la primera!</div>
        </div>
      )}

      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {filtered.sort((a,b)=>b.date.localeCompare(a.date)).map(l=>(
          <div key={l.id} style={{
            background:C.card,border:`1px solid ${C.border}`,borderLeft:`4px solid ${worldColor[l.world]||C.terra}`,
            borderRadius:14,padding:"14px 18px",display:"flex",alignItems:"center",gap:14,
            opacity:l.done?0.55:1,
          }}>
            <input type="checkbox" checked={l.done} onChange={()=>toggleDone(l.id)}
              style={{ width:18,height:18,accentColor:worldColor[l.world],cursor:"pointer",flexShrink:0 }} />
            <div style={{ flex:1,cursor:"pointer" }} onClick={()=>setViewing(l)}>
              <div style={{ fontWeight:700,color:C.ink,fontSize:14,fontFamily:"'Jost',sans-serif",textDecoration:l.done?"line-through":"none" }}>{l.title || "Sin título"}</div>
              <div style={{ fontSize:12,color:C.muted,fontFamily:"'Jost',sans-serif",marginTop:2 }}>
                {l.date && <span>📅 {l.date} · </span>}
                {l.student && <span>👤 {l.student} · </span>}
                <span style={{ color:worldColor[l.world],fontWeight:600 }}>{l.world}</span>
                {l.mode && <span> · {l.mode==="Virtual"?"🖥 Virtual":"🏫 Presencial"}</span>}
              </div>
            </div>
            <Btn small outline color={C.terra} onClick={()=>setViewing({...l})}>Ver →</Btn>
          </div>
        ))}
      </div>

      {/* Add modal */}
      {adding && (
        <Modal title="Nueva clase" onClose={()=>setAdding(false)}>
          <Input label="Título" value={draft.title} onChange={v=>setDraft(p=>({...p,title:v}))} />
          <Input label="Fecha" value={draft.date} onChange={v=>setDraft(p=>({...p,date:v}))} type="date" />
          <Input label="Alumno / Grupo" value={draft.student} onChange={v=>setDraft(p=>({...p,student:v}))}
            options={["", ...students.map(s=>s.name), "Adults 2nd Year","Teens 3","Adults 4 Int.","Kinder","Immersion Saturday","2D Estado"]} />
          <Input label="Mundo" value={draft.world} onChange={v=>setDraft(p=>({...p,world:v}))} options={WORLDS} />
          <Input label="Modalidad" value={draft.mode} onChange={v=>setDraft(p=>({...p,mode:v}))} options={MODES} />
          <Input label="Objetivo comunicativo" value={draft.objective} onChange={v=>setDraft(p=>({...p,objective:v}))} rows={2} />
          <div style={{ display:"flex",gap:10,marginTop:8 }}><Btn onClick={saveAdd}>Crear clase</Btn><Btn outline color={C.muted} onClick={()=>setAdding(false)}>Cancelar</Btn></div>
        </Modal>
      )}

      {/* View/edit modal */}
      {viewing && (
        <Modal title={viewing.title||"Clase sin título"} onClose={()=>setViewing(null)}>
          <div style={{ background:C.parchment,borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:12,color:C.charcoal,fontFamily:"'Jost',sans-serif" }}>
            📅 {viewing.date} · 👤 {viewing.student} · <span style={{ color:worldColor[viewing.world],fontWeight:700 }}>{viewing.world}</span>
          </div>
          {[
            { key:"warmup",   icon:"☀️", label:"Warm-up",         sub:"5 min · Activación" },
            { key:"task",     icon:"⚡", label:"The Task",         sub:"30 min · Desarrollo TBA" },
            { key:"output",   icon:"✦", label:"Output / Follow-up",sub:"15 min · Producción final" },
            { key:"quickNote",icon:"✉️", label:"Quick Note → Classroom", sub:"" },
          ].map(ph=>(
            <div key={ph.key} style={{ marginBottom:14 }}>
              <div style={{ fontSize:12,fontWeight:700,color:C.ink,fontFamily:"'Jost',sans-serif",marginBottom:4 }}>{ph.icon} {ph.label} {ph.sub&&<span style={{ fontWeight:400,color:C.muted }}>· {ph.sub}</span>}</div>
              <textarea value={viewing[ph.key]||""} rows={ph.key==="quickNote"?3:2}
                onChange={e=>{ updateLesson(viewing.id,ph.key,e.target.value); }}
                placeholder={`Escribí acá...`}
                style={{ width:"100%",background:C.parchment,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 12px",fontSize:13,color:C.charcoal,fontFamily:"'Jost',sans-serif",lineHeight:1.6,resize:"none",outline:"none" }} />
            </div>
          ))}
          {viewing.quickNote && (
            <Btn small onClick={()=>navigator.clipboard?.writeText(viewing.quickNote)}>📋 Copiar Quick Note</Btn>
          )}
          <div style={{ marginTop:14,paddingTop:14,borderTop:`1px solid ${C.border}`,display:"flex",gap:8 }}>
            <Btn danger small onClick={()=>deleteLesson(viewing.id)}>🗑 Eliminar clase</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* EMERGENCY ZONE */
const ACTIVITIES = [
  { icon:"🗣️", title:"Hot Seat", level:"Todos los niveles", time:"15–30 min", color:C.lavender,
    steps:["Un alumno piensa en un personaje/profesión/lugar (no lo dice).","El resto hace preguntas de Yes/No para adivinar.","Variante B2+: contestar con metáforas.","Rotación: 3–4 rondas de 5 min."],
    tip:"Vos empezás en el asiento. Los desbloquea en 2 minutos." },
  { icon:"📸", title:"Picture This", level:"A2–C1", time:"20–40 min", color:C.blush,
    steps:["Cada alumno elige una foto de su galería.","Describe la foto 60 seg sin decir qué es.","Cuenta la historia detrás. 2 minutos.","Pregunta 3 cosas a un compañero sobre su foto."],
    tip:"Para niveles bajos: solo describir colores, personas y lugar. Ya es una clase completa." },
  { icon:"🎲", title:"Would You Rather?", level:"A2–C1", time:"20–50 min", color:C.sage,
    steps:["Vos proponés el primer dilema.","Cada alumno elige y justifica con 2 razones (obligatorio).","Debate: ¿alguien los convence de cambiar?","Los alumnos proponen sus propios dilemas."],
    tip:"Tené 5 dilemas guardados en el celular. Te dura toda la clase." },
];

function EmergencyView() {
  const [open, setOpen] = useState(null);
  return (
    <div>
      <SectionHead icon="🚨" title="Zona de Emergencia" sub="Sin internet · Sin material · Solo hablar. Abrís, leés, arrancás." />
      <div style={{ background:"#F5F0FA",border:`1.5px solid ${C.lavender}`,borderRadius:14,padding:"14px 18px",marginBottom:22,display:"flex",gap:10,alignItems:"center" }}>
        <span style={{ fontSize:20 }}>🧘</span>
        <span style={{ fontSize:13,color:C.charcoal,fontFamily:"'Jost',sans-serif",lineHeight:1.6 }}>Si el internet se va, el proyector no enciende o no llegaste a preparar — estas 3 actividades te salvan. <strong>100% comunicativas, cero material.</strong></span>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
        {ACTIVITIES.map((a,i)=>(
          <div key={i} style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:16,overflow:"hidden" }}>
            <button onClick={()=>setOpen(open===i?null:i)} style={{ width:"100%",background:"none",border:"none",cursor:"pointer",padding:"18px 22px",display:"flex",alignItems:"center",gap:14,textAlign:"left" }}>
              <div style={{ width:46,height:46,borderRadius:12,background:a.color+"44",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0 }}>{a.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:20,fontWeight:700,color:C.ink }}>{a.title}</div>
                <div style={{ fontSize:12,color:C.muted,fontFamily:"'Jost',sans-serif" }}>{a.level} · ⏱ {a.time}</div>
              </div>
              <span style={{ fontSize:20,color:C.muted,transform:open===i?"rotate(90deg)":"",transition:"transform 0.2s" }}>›</span>
            </button>
            {open===i && (
              <div style={{ padding:"0 22px 20px",borderTop:`1px solid ${C.border}`,paddingTop:16 }}>
                <div style={{ display:"flex",flexDirection:"column",gap:8,marginBottom:14 }}>
                  {a.steps.map((st,j)=>(
                    <div key={j} style={{ display:"flex",gap:10,alignItems:"flex-start" }}>
                      <div style={{ width:22,height:22,borderRadius:6,background:a.color+"44",color:C.charcoal,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,flexShrink:0,fontFamily:"'Jost',sans-serif" }}>{j+1}</div>
                      <div style={{ fontSize:13,color:C.charcoal,fontFamily:"'Jost',sans-serif",lineHeight:1.6 }}>{st}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background:a.color+"33",border:`1px solid ${a.color}88`,borderRadius:10,padding:"12px 14px" }}>
                  <span style={{ fontSize:11,color:C.muted,fontFamily:"'Jost',sans-serif",textTransform:"uppercase",letterSpacing:"0.08em" }}>💡 Pro tip · </span>
                  <span style={{ fontSize:13,color:C.charcoal,fontFamily:"'Jost',sans-serif",fontStyle:"italic" }}>{a.tip}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* HOME */
function HomeView({ students, lessons }) {
  const done = lessons.filter(l=>l.done).length;
  const pending = lessons.filter(l=>!l.done).length;
  const totalProgress = students.length ? Math.round(students.reduce((a,s)=>a+(s.classes/s.total)*100,0)/students.length) : 0;
  const today = new Date().toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"});

  return (
    <div>
      <div style={{ background:`linear-gradient(135deg,${C.parchment} 0%,${C.blush}55 100%)`,borderRadius:20,padding:"30px 34px",marginBottom:22,border:`1px solid ${C.border}`,position:"relative",overflow:"hidden" }}>
        <div style={{ position:"absolute",right:24,top:-8,fontSize:80,opacity:0.07,pointerEvents:"none" }}>🌿</div>
        <div style={{ fontSize:11,color:C.muted,letterSpacing:"0.14em",textTransform:"uppercase",fontFamily:"'Jost',sans-serif",marginBottom:5 }}>{today}</div>
        <h1 style={{ margin:"0 0 6px",fontFamily:"'Cormorant Garamond',serif",fontSize:32,fontWeight:700,color:C.ink,letterSpacing:"-0.02em",lineHeight:1.1 }}>Buenos días, Profe. ✦</h1>
        <p style={{ margin:0,fontSize:13,color:C.charcoal,fontFamily:"'Jost',sans-serif",fontStyle:"italic" }}>"Cada clase preparada es una puerta que abrís para alguien."</p>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20 }}>
        {[
          { icon:"✦", label:"Alumnos Unmute",    val:students.length,           sub:"individuales · 50 min",      color:C.terra },
          { icon:"📋", label:"Clases creadas",    val:lessons.length,            sub:`${done} completadas`,        color:C.moss  },
          { icon:"⏳", label:"Clases pendientes", val:pending,                   sub:"por dar",                    color:C.clay  },
          { icon:"📊", label:"Progreso promedio", val:`${totalProgress}%`,       sub:"módulo Unmute",              color:C.slate },
        ].map((s,i)=>(
          <div key={i} style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:"16px 18px",borderLeft:`3px solid ${s.color}` }}>
            <div style={{ fontSize:18,marginBottom:6 }}>{s.icon}</div>
            <div style={{ fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:"0.08em",fontFamily:"'Jost',sans-serif" }}>{s.label}</div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:700,color:C.ink,marginTop:2 }}>{s.val}</div>
            <div style={{ fontSize:11,color:C.muted,fontFamily:"'Jost',sans-serif" }}>{s.sub}</div>
          </div>
        ))}
      </div>
      {students.length > 0 && (
        <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:"20px 22px" }}>
          <div style={{ fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:"0.1em",fontFamily:"'Jost',sans-serif",marginBottom:14 }}>📊 Progreso módulo — todos los alumnos</div>
          <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
            {students.map(s=>(
              <div key={s.id} style={{ display:"flex",alignItems:"center",gap:12 }}>
                <div style={{ width:90,fontSize:13,fontWeight:600,color:C.ink,fontFamily:"'Jost',sans-serif",flexShrink:0 }}>{s.name}</div>
                <div style={{ flex:1 }}>
                  <div style={{ background:C.sand,borderRadius:10,height:7,overflow:"hidden" }}>
                    <div style={{ width:`${Math.round((s.classes/s.total)*100)}%`,height:"100%",background:s.color,borderRadius:10,transition:"width 0.4s" }} />
                  </div>
                </div>
                <div style={{ width:50,textAlign:"right",fontSize:12,fontWeight:700,color:s.color,fontFamily:"'Jost',sans-serif" }}>{s.classes}/{s.total}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── APP ─────────────────────────────────────────────── */
const NAV = [
  { id:"home",      icon:"🏠", label:"Home"              },
  { id:"students",  icon:"✦",  label:"Mis Alumnos"       },
  { id:"planner",   icon:"📋", label:"Lesson Planner"    },
  { id:"emergency", icon:"🚨", label:"Zona de Emergencia"},
];

export default function App() {
  const [view,     setView]     = useState("home");
  const [students, setStudents] = useState(()=>load("uto_students", DEFAULT_STUDENTS));
  const [lessons,  setLessons]  = useState(()=>load("uto_lessons",  DEFAULT_LESSONS));

  // keep storage in sync on first load
  useEffect(()=>{ save("uto_students", students); }, []);

  const VIEWS = { home:HomeView, students:StudentsView, planner:PlannerView, emergency:EmergencyView };
  const ActiveView = VIEWS[view];

  return (
    <div style={{ background:C.bg, minHeight:"100vh", fontFamily:"'Jost',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Jost:wght@300;400;500;600;700&display=swap');
        * { box-sizing:border-box; }
        input,select,textarea,button { font-family:'Jost',sans-serif; }
        ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-track{background:${C.bg}} ::-webkit-scrollbar-thumb{background:${C.sand};border-radius:3px}
      `}</style>
      <div style={{ display:"grid", gridTemplateColumns:"200px 1fr", minHeight:"100vh" }}>
        {/* Sidebar */}
        <aside style={{ background:C.parchment, borderRight:`1px solid ${C.border}`, padding:"26px 14px", position:"sticky", top:0, height:"100vh", display:"flex", flexDirection:"column" }}>
          <div style={{ marginBottom:28, paddingLeft:4 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:2 }}>
              <div style={{ width:28,height:28,borderRadius:"50%",background:C.terra,display:"flex",alignItems:"center",justifyContent:"center" }}><span style={{ fontSize:12 }}>🎙</span></div>
              <span style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:17, fontWeight:700, color:C.ink }}>Unmute English</span>
            </div>
            <div style={{ fontSize:9,color:C.muted,letterSpacing:"0.14em",textTransform:"uppercase",marginLeft:36,fontFamily:"'Jost',sans-serif" }}>Teacher OS · 2025</div>
          </div>
          <nav style={{ display:"flex", flexDirection:"column", gap:3, flex:1 }}>
            {NAV.map(n=>(
              <button key={n.id} onClick={()=>setView(n.id)} style={{
                background:view===n.id?C.white:"transparent",
                border:view===n.id?`1px solid ${C.border}`:"1px solid transparent",
                borderRadius:10, padding:"9px 12px", cursor:"pointer",
                display:"flex", alignItems:"center", gap:9, textAlign:"left",
                color:n.id==="emergency"?C.lavender:(view===n.id?C.ink:C.muted),
                fontWeight:view===n.id?600:400, fontSize:13,
                boxShadow:view===n.id?"0 2px 8px #3D350510":"none",
              }}>
                <span style={{ fontSize:14 }}>{n.icon}</span>{n.label}
              </button>
            ))}
          </nav>
          <div style={{ background:C.white,borderRadius:12,padding:"12px 14px",border:`1px solid ${C.border}`,marginTop:16 }}>
            <div style={{ fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:6,fontFamily:"'Jost',sans-serif" }}>💾 Guardado automático</div>
            <p style={{ margin:0,fontSize:11,color:C.charcoal,fontFamily:"'Jost',sans-serif",lineHeight:1.5 }}>Todo lo que editás se guarda al instante en este navegador.</p>
          </div>
        </aside>
        {/* Main */}
        <main style={{ padding:"38px 42px", maxWidth:1050 }}>
          <ActiveView students={students} setStudents={setStudents} lessons={lessons} setLessons={setLessons} />
        </main>
      </div>
    </div>
  );
}
