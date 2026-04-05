import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "./supabase";

/* ═══════════════════ CONSTANTS ═══════════════════ */
const MONTHS_KR = ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];
const DAYS_KR = ["일","월","화","수","목","금","토"];
const SQRT_5000 = Math.sqrt(5000);
const F = { hand:"'Gamja Flower','Nanum Pen Script',cursive", body:"'Pretendard','Noto Sans KR',sans-serif" };

/* ═══════════════════ THEME ═══════════════════ */
const LIGHT = {
  bg:"#f5f0e8",card:"rgba(255,252,245,0.92)",cardSolid:"#fffcf5",border:"#d8d0c0",borderLight:"#e0d8c8",
  text:"#4a4136",textStrong:"#3d3428",textMuted:"#8b7e6a",textFaint:"#a09888",textFaintest:"#c4b89a",
  accent:"#5a4d3a",accentHover:"#3d3428",surfaceHover:"rgba(139,126,106,0.08)",
  dotLine:"rgba(139,126,106,0.13)",shadow:"rgba(90,77,58,0.06)",shadowStrong:"rgba(0,0,0,0.08)",
  ruledLine:"rgba(180,170,150,0.18)",tagBg:"rgba(139,126,106,0.06)",tagBorder:"rgba(139,126,106,0.18)",
  inputBg:"rgba(255,252,245,0.5)",sunday:"#c0392b",saturday:"#2471a3",
};
const DARK = {
  bg:"#1a1814",card:"rgba(38,34,28,0.95)",cardSolid:"#2a2520",border:"#3d3630",borderLight:"#4a4238",
  text:"#d4cfc5",textStrong:"#ece7dd",textMuted:"#9a9080",textFaint:"#6e645a",textFaintest:"#4a4238",
  accent:"#c4b89a",accentHover:"#ece7dd",surfaceHover:"rgba(200,190,160,0.08)",
  dotLine:"rgba(200,190,160,0.06)",shadow:"rgba(0,0,0,0.2)",shadowStrong:"rgba(0,0,0,0.3)",
  ruledLine:"rgba(200,190,160,0.08)",tagBg:"rgba(200,190,160,0.06)",tagBorder:"rgba(200,190,160,0.12)",
  inputBg:"rgba(50,44,36,0.6)",sunday:"#e57373",saturday:"#64b5f6",
};

/* ═══════════════════ TEMPLATES ═══════════════════ */
const TEMPLATES = {
  ux:{key:"ux",label:"UX",emoji:"🧩",color:"#6C5CE7",bg:"rgba(108,92,231,0.07)",border:"rgba(108,92,231,0.25)",desc:"사용자 경험 인사이트",
    fields:[{id:"problem",label:"사용자 문제",placeholder:"어떤 사용자 문제를 발견했나요?",type:"text"},{id:"method",label:"리서치 방법",placeholder:"인터뷰, 설문, A/B 테스트 등",type:"text"},{id:"insight",label:"핵심 인사이트",placeholder:"발견한 핵심 인사이트를 기록하세요",type:"textarea"},{id:"idea",label:"개선 아이디어",placeholder:"이 인사이트를 바탕으로 한 개선 방향은?",type:"textarea"}]},
  bx:{key:"bx",label:"BX",emoji:"💎",color:"#E17055",bg:"rgba(225,112,85,0.07)",border:"rgba(225,112,85,0.25)",desc:"브랜드 경험 인사이트",
    fields:[{id:"brand",label:"브랜드 / 서비스",placeholder:"관찰한 브랜드나 서비스명",type:"text"},{id:"touchpoint",label:"고객 접점",placeholder:"앱, 매장, 광고, 패키징 등",type:"text"},{id:"experience",label:"경험 포인트",placeholder:"인상 깊었던 경험을 구체적으로 적어보세요",type:"textarea"},{id:"insight",label:"브랜드 인사이트",placeholder:"이 경험에서 배울 수 있는 브랜딩 전략은?",type:"textarea"}]},
  design:{key:"design",label:"디자인",emoji:"🎨",color:"#00B894",bg:"rgba(0,184,148,0.07)",border:"rgba(0,184,148,0.25)",desc:"디자인 영감 노트",
    fields:[{id:"project",label:"프로젝트 / 주제",placeholder:"어떤 프로젝트 또는 주제에 대한 기록인가요?",type:"text"},{id:"inspiration",label:"영감 소스",placeholder:"어디서 영감을 받았나요?",type:"text"},{id:"visual",label:"컬러 / 타이포 / 레이아웃 메모",placeholder:"색상 코드, 폰트, 구도 등 시각적 메모",type:"textarea"},{id:"insight",label:"디자인 인사이트",placeholder:"이 영감을 어떻게 활용할 수 있을까요?",type:"textarea"}]},
  coding:{key:"coding",label:"코딩",emoji:"⌨️",color:"#0984E3",bg:"rgba(9,132,227,0.07)",border:"rgba(9,132,227,0.25)",desc:"개발 학습 기록",
    fields:[{id:"stack",label:"언어 / 프레임워크",placeholder:"React, Python, Swift 등",type:"text"},{id:"problem",label:"문제 상황",placeholder:"어떤 문제를 만났나요?",type:"textarea"},{id:"solution",label:"해결 방법",placeholder:"어떻게 해결했나요?",type:"textarea"},{id:"learned",label:"배운 점",placeholder:"이 경험에서 얻은 교훈은?",type:"textarea"}]},
  ai:{key:"ai",label:"AI",emoji:"🤖",color:"#A29BFE",bg:"rgba(162,155,254,0.07)",border:"rgba(162,155,254,0.25)",desc:"AI 활용 인사이트",
    fields:[{id:"tool",label:"AI 도구 / 모델",placeholder:"ChatGPT, Claude, Midjourney 등",type:"text"},{id:"prompt",label:"프롬프트 / 사용법",placeholder:"어떤 프롬프트나 방법으로 사용했나요?",type:"textarea"},{id:"result",label:"결과 분석",placeholder:"결과물은 어땠나요?",type:"textarea"},{id:"insight",label:"AI 인사이트",placeholder:"AI 활용에서 발견한 팁이나 한계점은?",type:"textarea"}]},
};

/* ═══════════════════ ICONS ═══════════════════ */
const GoogleIcon=()=><svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 019.5 24c0-1.59.28-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 000 24c0 3.77.87 7.35 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>;
const ChevronLeftIcon=()=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>;
const ChevronRightIcon=()=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>;
const PenIcon=()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>;
const LogoutIcon=()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
const CloseIcon=()=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const BackIcon=()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>;
const CalendarIcon=()=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
const LayersIcon=()=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>;
const SearchIcon=()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const MoonIcon=()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>;
const SunIcon=()=><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>;
const TrashIcon=()=><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>;
const SpinnerIcon=()=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{animation:"spin 1s linear infinite"}}><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>;

/* ═══════════════════ HELPERS ═══════════════════ */
const paperBg=d=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='400' height='400' fill='%23${d?"1a1814":"f5f0e8"}'/%3E%3Crect width='400' height='400' filter='url(%23n)' opacity='0.0${d?4:6}'/%3E%3C/svg%3E")`;
function getDaysInMonth(y,m){return new Date(y,m+1,0).getDate();}
function getFirstDayOfMonth(y,m){return new Date(y,m,1).getDay();}
function dkey(y,m,d){return`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;}
function toKR(k){const[y,m,d]=k.split("-").map(Number);return`${y}년 ${m}월 ${d}일 (${DAYS_KR[new Date(y,m-1,d).getDay()]})`;}
function noteText(n){if(!n)return"";const t=n.template&&n.template!=="free"?TEMPLATES[n.template]:null;if(t&&n.fields)return t.fields.map(f=>n.fields[f.id]||"").filter(Boolean).join(" ");return n.free_content||"";}
function searchMatch(n,q){if(!q)return true;return[(n.title||""),noteText(n)].join(" ").toLowerCase().includes(q.toLowerCase());}
const zigzag="polygon(0% 0%,5px 16%,0% 33%,5px 50%,0% 66%,5px 83%,0% 100%,calc(100% - 5px) 100%,100% 83%,calc(100% - 5px) 66%,100% 50%,calc(100% - 5px) 33%,100% 16%,calc(100% - 5px) 0%)";

/* ═══════════════════════════════════════════════════
   ██  SUPABASE DB OPERATIONS  ██
   ═══════════════════════════════════════════════════ */
async function fetchNotes(userId) {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("user_id", userId)
    .order("date_key", { ascending: false });
  if (error) { console.error("fetchNotes error:", error); return {}; }
  const map = {};
  data.forEach(row => {
    map[row.date_key] = {
      id: row.id,
      template: row.template,
      title: row.title,
      fields: row.fields || {},
      free_content: row.free_content || "",
    };
  });
  return map;
}

async function upsertNote(userId, dateKey, noteData) {
  const payload = {
    user_id: userId,
    date_key: dateKey,
    template: noteData.template || "free",
    title: noteData.title || "",
    fields: noteData.fields || {},
    free_content: noteData.free_content || noteData.freeContent || "",
  };
  const { data, error } = await supabase
    .from("notes")
    .upsert(payload, { onConflict: "user_id,date_key" })
    .select()
    .single();
  if (error) { console.error("upsertNote error:", error); return null; }
  return data;
}

async function deleteNoteDB(userId, dateKey) {
  const { error } = await supabase
    .from("notes")
    .delete()
    .eq("user_id", userId)
    .eq("date_key", dateKey);
  if (error) console.error("deleteNote error:", error);
}

/* ═══════════════════ TYPEWRITER ═══════════════════ */
function Typewriter({texts,colors,speed=60,deleteSpeed=35,waitTime=1800,style={}}){
  const[display,setDisplay]=useState("");const[idx,setIdx]=useState(0);const[ci,setCi]=useState(0);const[del,setDel]=useState(false);const[cur,setCur]=useState(true);
  useEffect(()=>{const iv=setInterval(()=>setCur(v=>!v),420);return()=>clearInterval(iv);},[]);
  useEffect(()=>{const t=texts[idx];let to;if(!del){if(ci<t.length){to=setTimeout(()=>{setDisplay(t.slice(0,ci+1));setCi(c=>c+1);},speed);}else{to=setTimeout(()=>setDel(true),waitTime);}}else{if(display.length>0){to=setTimeout(()=>setDisplay(d=>d.slice(0,-1)),deleteSpeed);}else{setDel(false);setIdx(i=>(i+1)%texts.length);setCi(0);}}return()=>clearTimeout(to);},[ci,display,del,idx,texts,speed,deleteSpeed,waitTime]);
  const c=colors?colors[idx%colors.length]:style.color||"inherit";
  return<span style={{...style,color:c,transition:"color 0.3s"}}>{display}<span style={{opacity:cur?1:0,transition:"opacity 0.08s",fontWeight:300,color:c}}>_</span></span>;
}

/* ═══════════════════ SUB-COMPONENTS ═══════════════════ */
function SearchBar({value,onChange,filterTpl,onFilterTpl,T}){
  const[open,setOpen]=useState(false);
  return(<div style={{marginBottom:16}}>
    <div style={{display:"flex",gap:8,alignItems:"center"}}>
      <div style={{flex:1,display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:6,border:`1px solid ${T.borderLight}`,background:T.inputBg}}><SearchIcon/><input value={value} onChange={e=>onChange(e.target.value)} placeholder="노트 검색..." style={{flex:1,border:"none",background:"transparent",outline:"none",fontFamily:F.body,fontSize:13,color:T.text}}/>{value&&<button onClick={()=>onChange("")} style={{background:"none",border:"none",cursor:"pointer",color:T.textFaint,fontSize:16,padding:0}}>×</button>}</div>
      <button onClick={()=>setOpen(!open)} style={{padding:"8px 12px",borderRadius:6,border:`1px solid ${open?T.accent:T.borderLight}`,background:open?T.surfaceHover:"transparent",cursor:"pointer",color:T.textMuted,fontFamily:F.body,fontSize:12,display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}>필터 {open?"▴":"▾"}</button>
    </div>
    {open&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:8}}><Chip label="전체" active={filterTpl==="all"} color={T.textMuted} T={T} onClick={()=>{onFilterTpl("all");setOpen(false);}}/>{Object.values(TEMPLATES).map(t=><Chip key={t.key} label={`${t.emoji} ${t.label}`} active={filterTpl===t.key} color={t.color} T={T} onClick={()=>{onFilterTpl(t.key);setOpen(false);}}/>)}<Chip label="📝 자유" active={filterTpl==="free"} color={T.textMuted} T={T} onClick={()=>{onFilterTpl("free");setOpen(false);}}/></div>}
  </div>);
}
function Chip({label,active,color,T,onClick}){return<button onClick={onClick} style={{padding:"5px 12px",borderRadius:20,border:`1.5px solid ${active?color:T.borderLight}`,background:active?color+"14":"transparent",color:active?color:T.textMuted,fontSize:12,fontFamily:F.body,cursor:"pointer",fontWeight:active?600:400,transition:"all 0.2s"}}>{label}</button>;}

function TemplateSelector({onSelect,T}){
  const[hovered,setHovered]=useState(null);
  return(<div style={{padding:"28px 24px"}}>
    <p style={{fontFamily:F.hand,fontSize:22,color:T.textStrong,marginBottom:4,textAlign:"center"}}>어떤 인사이트를 기록할까요?</p>
    <p style={{fontSize:12,color:T.textFaint,textAlign:"center",marginBottom:24}}>템플릿을 선택하면 맞춤 입력 항목이 준비됩니다</p>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
      {Object.keys(TEMPLATES).map(k=>{const t=TEMPLATES[k];const h=hovered===k;return<button key={k} onMouseEnter={()=>setHovered(k)} onMouseLeave={()=>setHovered(null)} onClick={()=>onSelect(k)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"18px 10px 14px",borderRadius:8,border:`1.5px solid ${h?t.border:T.borderLight}`,background:h?t.bg:T.inputBg,cursor:"pointer",transition:"all 0.2s",transform:h?"translateY(-2px)":"none",fontFamily:F.body}}><span style={{fontSize:26}}>{t.emoji}</span><span style={{fontFamily:F.hand,fontSize:19,color:t.color}}>{t.label}</span><span style={{fontSize:11,color:T.textFaint}}>{t.desc}</span></button>;})}
      <button onMouseEnter={()=>setHovered("free")} onMouseLeave={()=>setHovered(null)} onClick={()=>onSelect("free")} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"18px 10px 14px",borderRadius:8,border:`1.5px solid ${hovered==="free"?T.textFaintest:T.borderLight}`,background:hovered==="free"?T.surfaceHover:T.inputBg,cursor:"pointer",gridColumn:"1/-1",fontFamily:F.body}}><span style={{fontSize:26}}>📝</span><span style={{fontFamily:F.hand,fontSize:19,color:T.textMuted}}>자유 기록</span></button>
    </div>
  </div>);
}

function TemplateForm({templateKey,onSave,onCancel,initial,T,saving}){
  const isFree=templateKey==="free";const tpl=isFree?null:TEMPLATES[templateKey];
  const[title,setTitle]=useState(initial?.title||"");const[fields,setFields]=useState(initial?.fields||{});const[freeContent,setFreeContent]=useState(initial?.free_content||initial?.freeContent||"");
  const up=(id,v)=>setFields(p=>({...p,[id]:v}));
  const save=()=>{if(isFree){if(!title.trim()&&!freeContent.trim())return;onSave({template:"free",title,free_content:freeContent});}else{if(!title.trim()&&!Object.values(fields).some(v=>v&&v.trim()))return;onSave({template:templateKey,title,fields});}};
  const inpS={width:"100%",border:"none",borderBottom:`1.5px dashed ${T.borderLight}`,background:"transparent",padding:"7px 2px",fontFamily:F.body,fontSize:13.5,color:T.text,outline:"none",boxSizing:"border-box"};
  const taS={width:"100%",border:`1px solid ${T.borderLight}`,borderRadius:4,background:T.inputBg,padding:"8px 10px",fontFamily:F.body,fontSize:13.5,color:T.text,outline:"none",resize:"vertical",lineHeight:1.8,boxSizing:"border-box"};
  return(<div style={{padding:"24px 24px 20px",overflowY:"auto",maxHeight:"calc(100vh - 160px)"}}>
    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:18}}>
      <button onClick={onCancel} style={{background:"none",border:"none",cursor:"pointer",color:T.textMuted,display:"flex",padding:0}}><BackIcon/></button>
      {isFree?<span style={{padding:"4px 12px 4px 8px",borderRadius:20,background:T.tagBg,border:`1px solid ${T.tagBorder}`,fontSize:13,color:T.textMuted}}>📝 자유 기록</span>
      :<span style={{padding:"4px 12px 4px 8px",borderRadius:20,background:tpl.bg,border:`1px solid ${tpl.border}`,fontSize:13,color:tpl.color}}>{tpl.emoji} {tpl.label}</span>}
    </div>
    <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="제목을 입력하세요" style={{width:"100%",border:"none",borderBottom:`2px solid ${T.border}`,background:"transparent",padding:"8px 2px",fontFamily:F.hand,fontSize:22,color:T.textStrong,outline:"none",boxSizing:"border-box",marginBottom:20}}/>
    {isFree?<textarea value={freeContent} onChange={e=>setFreeContent(e.target.value)} placeholder="오늘의 인사이트를 자유롭게..." rows={10} style={{width:"100%",border:"none",background:"transparent",padding:"8px 2px",fontFamily:F.body,fontSize:14,color:T.text,outline:"none",resize:"vertical",lineHeight:2.2,boxSizing:"border-box",backgroundImage:`repeating-linear-gradient(transparent,transparent 31px,${T.ruledLine} 31px,${T.ruledLine} 32px)`,backgroundAttachment:"local"}}/>
    :<div style={{display:"flex",flexDirection:"column",gap:16}}>{tpl.fields.map(f=><div key={f.id}><label style={{display:"block",fontSize:12,fontWeight:600,color:tpl.color,marginBottom:6}}>{f.label}</label>{f.type==="text"?<input value={fields[f.id]||""} onChange={e=>up(f.id,e.target.value)} placeholder={f.placeholder} style={inpS}/>:<textarea value={fields[f.id]||""} onChange={e=>up(f.id,e.target.value)} placeholder={f.placeholder} rows={3} style={taS}/>}</div>)}</div>}
    <div style={{display:"flex",justifyContent:"flex-end",gap:10,marginTop:22,paddingTop:14,borderTop:`1px dashed ${T.borderLight}`}}>
      <button onClick={onCancel} style={{padding:"8px 18px",border:`1px solid ${T.border}`,borderRadius:4,background:"transparent",cursor:"pointer",fontFamily:F.body,fontSize:13,color:T.textMuted}}>취소</button>
      <button onClick={save} disabled={saving} style={{padding:"8px 22px",border:"none",borderRadius:4,background:T.accent,color:T.bg,cursor:saving?"wait":"pointer",fontFamily:F.body,fontSize:13,fontWeight:500,opacity:saving?0.6:1,display:"flex",alignItems:"center",gap:6}}>
        {saving&&<SpinnerIcon/>}{saving?"저장 중...":"저장하기"}
      </button>
    </div>
  </div>);
}

function NoteViewer({note,dateStr,onEdit,onClose,onDelete,T}){
  const isFree=!note.template||note.template==="free";const tpl=isFree?null:TEMPLATES[note.template];
  return(<div style={{padding:"28px 24px 24px",overflowY:"auto",maxHeight:"calc(100vh - 120px)"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
      <div><div style={{fontFamily:F.hand,fontSize:19,color:T.textMuted}}>{toKR(dateStr)}</div>
        {tpl&&<span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"3px 10px 3px 7px",borderRadius:14,background:tpl.bg,border:`1px solid ${tpl.border}`,fontSize:11,color:tpl.color,marginTop:6}}>{tpl.emoji} {tpl.label}</span>}
        {isFree&&<span style={{padding:"3px 10px",borderRadius:14,background:T.tagBg,border:`1px solid ${T.tagBorder}`,fontSize:11,color:T.textMuted,marginTop:6,display:"inline-flex"}}>📝 자유</span>}</div>
      <div style={{display:"flex",gap:6}}>
        <button onClick={onEdit} onMouseEnter={e=>e.currentTarget.style.background=T.surfaceHover} onMouseLeave={e=>e.currentTarget.style.background="transparent"} style={{display:"flex",alignItems:"center",padding:"6px 12px",border:`1px solid ${T.borderLight}`,borderRadius:4,background:"transparent",cursor:"pointer",fontSize:12,color:T.textMuted,fontFamily:F.body,gap:4}}><PenIcon/> 편집</button>
        <button onClick={onDelete} style={{display:"flex",alignItems:"center",padding:"6px 8px",border:`1px solid ${T.borderLight}`,borderRadius:4,background:"transparent",cursor:"pointer",color:"#c0392b"}}><TrashIcon/></button>
        <button onClick={onClose} style={{width:32,height:32,borderRadius:"50%",border:"none",background:"transparent",cursor:"pointer",color:T.textFaint,display:"flex",alignItems:"center",justifyContent:"center"}}><CloseIcon/></button>
      </div>
    </div>
    <div style={{height:1,background:`linear-gradient(90deg,${T.textFaintest},transparent)`,margin:"14px 0 20px"}}/>
    {note.title&&<h2 style={{fontFamily:F.hand,fontSize:24,color:T.textStrong,margin:"0 0 18px"}}>{note.title}</h2>}
    {isFree?<div style={{lineHeight:2.2,fontSize:14,color:T.text}}>{(note.free_content||"").split("\n").map((l,i)=><p key={i} style={{margin:0,borderBottom:`1px solid ${T.ruledLine}`,paddingBottom:8,marginBottom:4}}>{l}</p>)}</div>
    :tpl&&<div style={{display:"flex",flexDirection:"column",gap:18}}>{tpl.fields.map(f=>{const v=note.fields?.[f.id];if(!v)return null;return<div key={f.id}><div style={{fontSize:11,fontWeight:700,color:tpl.color,marginBottom:6}}>{f.label}</div><div style={{fontSize:14,color:T.text,lineHeight:1.9,borderLeft:`2.5px solid ${tpl.border}`,paddingLeft:12}}>{v.split("\n").map((l,i)=><p key={i} style={{margin:"0 0 2px"}}>{l}</p>)}</div></div>;})}</div>}
  </div>);
}

/* ═══════════════════════════════════════════════════
   ██████  MAIN APP  ██████
   ═══════════════════════════════════════════════════ */
export default function App() {
  // ── Auth State ──
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // ── App State ──
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("din:dark") === "true"; } catch { return false; }
  });
  const [fadeIn, setFadeIn] = useState(false);
  const [page, setPage] = useState("calendar");
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [notes, setNotes] = useState({});
  const [editMode, setEditMode] = useState(null);
  const [editTemplate, setEditTemplate] = useState(null);
  const [calendarAnim, setCalendarAnim] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [filterTpl, setFilterTpl] = useState("all");
  const [isMobile, setIsMobile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notesLoading, setNotesLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const today = new Date();
  const T = dark ? DARK : LIGHT;

  // ── Auth listener ──
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Load notes when user logs in ──
  useEffect(() => {
    if (session?.user) {
      setNotesLoading(true);
      fetchNotes(session.user.id).then(n => { setNotes(n); setNotesLoading(false); });
    } else {
      setNotes({});
    }
  }, [session]);

  // ── Responsive & fade-in ──
  useEffect(() => {
    setTimeout(() => setFadeIn(true), 100);
    const check = () => setIsMobile(!window.matchMedia("(min-width:768px)").matches);
    check(); window.addEventListener("resize", check); return () => window.removeEventListener("resize", check);
  }, []);

  // ── Persist dark mode ──
  useEffect(() => { try { localStorage.setItem("din:dark", dark); } catch {} }, [dark]);

  // ── Auth actions ──
  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
  };
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null); setSelectedDate(null); setEditMode(null); setNotes({});
  };

  // ── Note CRUD ──
  const handleSave = async (data) => {
    if (!session?.user) return;
    setSaving(true);
    const result = await upsertNote(session.user.id, selectedDate, data);
    if (result) {
      setNotes(prev => ({
        ...prev,
        [selectedDate]: {
          id: result.id, template: result.template, title: result.title,
          fields: result.fields || {}, free_content: result.free_content || "",
        },
      }));
    }
    setSaving(false);
    setEditMode(null);
  };

  const deleteNote = async () => {
    if (!session?.user) return;
    await deleteNoteDB(session.user.id, selectedDate);
    setNotes(prev => { const c = { ...prev }; delete c[selectedDate]; return c; });
    setSelectedDate(null); setShowDeleteConfirm(false);
  };

  // ── Calendar helpers ──
  const animMonth = (dir) => {
    setCalendarAnim(dir === "prev" ? "slide-right" : "slide-left");
    setTimeout(() => {
      if (dir === "prev") { if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); } else setCurrentMonth(m => m - 1); }
      else { if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); } else setCurrentMonth(m => m + 1); }
      setCalendarAnim(dir === "prev" ? "slide-left-in" : "slide-right-in");
      setTimeout(() => setCalendarAnim(""), 300);
    }, 200);
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const currentNote = selectedDate ? notes[selectedDate] : null;
  const calendarNoteKeys = useMemo(() => Object.keys(notes).filter(k => {
    const n = notes[k]; const tm = filterTpl === "all" ? true : n.template === filterTpl; return tm && searchMatch(n, searchQ);
  }), [notes, filterTpl, searchQ]);

  const user = session?.user;
  const userName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "사용자";
  const userAvatar = user?.user_metadata?.avatar_url;

  /* ────── LOADING ────── */
  if (authLoading) {
    return (
      <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.body }}>
        <style>{globalCSS}</style>
        <div style={{ textAlign: "center", color: T.textMuted }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📓</div>
          <SpinnerIcon /><p style={{ marginTop: 12, fontFamily: F.hand, fontSize: 18 }}>로딩 중...</p>
        </div>
      </div>
    );
  }

  /* ────── LOGIN (no session) ────── */
  if (!user) {
    const TW = [{ text: "경험을 디자인", color: "#6C5CE7" }, { text: "브랜드를 만들", color: "#E17055" }, { text: "아름다움을 발견", color: "#00B894" }, { text: "문제를 해결", color: "#0984E3" }, { text: "미래를 상상", color: "#A29BFE" }];
    return (
      <div style={{ minHeight: "100vh", background: T.bg, backgroundImage: paperBg(dark), backgroundSize: "400px", display: "flex", flexDirection: "column", fontFamily: F.body, overflow: "hidden" }}>
        <style>{globalCSS}</style>
        <button onClick={() => setDark(d => !d)} style={{ position: "fixed", top: 16, right: 16, zIndex: 50, width: 38, height: 38, borderRadius: "50%", border: `1px solid ${T.borderLight}`, background: T.cardSolid, cursor: "pointer", color: T.textMuted, display: "flex", alignItems: "center", justifyContent: "center" }}>{dark ? <SunIcon /> : <MoonIcon />}</button>
        {[{ t: 40, l: "6%", w: 120, r: -18 }, { t: 55, r: "10%", w: 90, rot: 22 }, { b: 100, l: "12%", w: 100, rot: -25 }, { b: 180, r: "8%", w: 110, rot: 15 }].map((s, i) => <div key={i} style={{ position: "fixed", top: s.t, bottom: s.b, left: s.l, right: s.r, width: s.w, height: 28, background: `rgba(200,190,160,${dark ? 0.15 : 0.35})`, transform: `rotate(${s.rot || s.r || -18}deg)`, clipPath: zigzag, zIndex: 2 }} />)}
        <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", paddingTop: 28 }}>{[...Array(30)].map((_, i) => <div key={i} style={{ height: 1, background: T.dotLine, marginBottom: 32 }} />)}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", padding: isMobile ? "40px 6%" : "60px 10%", position: "relative", zIndex: 1, maxWidth: 900, opacity: fadeIn ? 1 : 0, transform: fadeIn ? "translateY(0)" : "translateY(40px)", transition: "all 1.2s cubic-bezier(.23,1,.32,1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: isMobile ? 24 : 40 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: T.surfaceHover, display: "flex", alignItems: "center", justifyContent: "center", border: `2px dashed ${T.borderLight}` }}><span style={{ fontSize: 22 }}>📓</span></div>
            <div><span style={{ fontFamily: F.hand, fontSize: 20, color: T.textStrong }}>데일리 인사이트 노트</span><span style={{ display: "block", fontSize: 10, color: T.textFaint, letterSpacing: 2, textTransform: "uppercase" }}>Daily Insight Note</span></div>
          </div>
          <div style={{ marginBottom: isMobile ? 24 : 40 }}>
            <p style={{ fontSize: isMobile ? 14 : 18, color: T.textFaint, marginBottom: 8, fontWeight: 300 }}>우리는 매일</p>
            <h1 style={{ fontFamily: F.hand, fontSize: isMobile ? "32px" : "clamp(36px,7vw,64px)", color: T.textStrong, lineHeight: 1.25, margin: "0 0 8px" }}>
              <Typewriter texts={TW.map(w => w.text)} colors={TW.map(w => w.color)} speed={70} deleteSpeed={40} waitTime={1800} style={{ fontFamily: F.hand }} /><br /><span>하기 위해 기록한다</span>
            </h1>
            <p style={{ fontSize: isMobile ? 12 : 15, color: T.textMuted, marginTop: 16, lineHeight: 1.7, maxWidth: 480 }}>하루 한 줄, 나만의 인사이트를 모아가는 공간.<br />UX · BX · 디자인 · 코딩 · AI — 분야별 맞춤 템플릿으로 기록하세요.</p>
          </div>
          <button onClick={handleLogin} style={{ display: "inline-flex", alignItems: "center", padding: "14px 32px", border: `1px solid ${T.border}`, borderRadius: 6, background: T.cardSolid, cursor: "pointer", fontSize: 15, fontFamily: F.body, color: T.text, fontWeight: 500, transition: "all 0.25s", boxShadow: `0 2px 10px ${T.shadowStrong}`, marginBottom: 24 }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"} onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
            <GoogleIcon /><span style={{ marginLeft: 10 }}>Google 계정으로 시작하기</span>
          </button>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{Object.values(TEMPLATES).map(t => <span key={t.key} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 14px", borderRadius: 20, background: t.bg, border: `1px solid ${t.border}`, fontSize: 12, color: t.color, fontWeight: 500 }}>{t.emoji} {t.label}</span>)}</div>
        </div>
        <div style={{ padding: "16px 10%", borderTop: `1px solid ${T.borderLight}`, display: "flex", justifyContent: "space-between", zIndex: 1, opacity: fadeIn ? 1 : 0, transition: "opacity 1.5s ease 0.5s" }}>
          <span style={{ fontFamily: F.hand, fontSize: 15, color: T.textFaintest }}>✦ 당신의 이야기가 시작됩니다 ✦</span>
          <span style={{ fontSize: 11, color: T.textFaintest }}>© 2026 Daily Insight Note</span>
        </div>
      </div>
    );
  }

  /* ────── DASHBOARD (authenticated) ────── */
  return (
    <div style={{ minHeight: "100vh", background: T.bg, backgroundImage: paperBg(dark), backgroundSize: "400px", fontFamily: F.body, color: T.text, display: "flex", justifyContent: "center", padding: isMobile ? 12 : 20, boxSizing: "border-box", transition: "background 0.3s" }}>
      <style>{globalCSS}</style>
      <div style={{ width: "100%", maxWidth: 1020, margin: "0 auto" }}>
        {/* HEADER */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${T.borderLight}`, marginBottom: isMobile ? 16 : 24, flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: isMobile ? 18 : 22 }}>📓</span>{!isMobile && <span style={{ fontFamily: F.hand, fontSize: 22, color: T.textStrong }}>데일리 인사이트 노트</span>}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ display: "flex", background: T.surfaceHover, borderRadius: 8, padding: 3, gap: 2 }}>
              {[{ id: "calendar", icon: <CalendarIcon />, l: "달력" }, { id: "cards", icon: <LayersIcon />, l: "메모장" }].map(t => <button key={t.id} onClick={() => { setPage(t.id); setSelectedDate(null); setEditMode(null); }} style={{ display: "flex", alignItems: "center", gap: 4, padding: isMobile ? "6px 10px" : "6px 14px", borderRadius: 6, border: "none", background: page === t.id ? T.cardSolid : "transparent", boxShadow: page === t.id ? `0 1px 3px ${T.shadow}` : "none", cursor: "pointer", fontFamily: F.body, fontSize: 12, color: page === t.id ? T.textStrong : T.textFaint, fontWeight: page === t.id ? 600 : 400 }}>{t.icon}{!isMobile && t.l}</button>)}
            </div>
            <div style={{ width: 1, height: 24, background: T.borderLight, margin: "0 4px" }} />
            <button onClick={() => setDark(d => !d)} style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "transparent", cursor: "pointer", color: T.textMuted, display: "flex", alignItems: "center", justifyContent: "center" }}>{dark ? <SunIcon /> : <MoonIcon />}</button>
            {!isMobile && <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 12px 4px 4px", borderRadius: 20, background: T.card, border: `1px solid ${T.borderLight}` }}>
              {userAvatar ? <img src={userAvatar} alt="" style={{ width: 28, height: 28, borderRadius: "50%" }} /> : <div style={{ width: 28, height: 28, borderRadius: "50%", background: T.accent, color: T.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600 }}>{userName[0]}</div>}
              <span style={{ fontSize: 13, color: T.text, fontWeight: 500 }}>{userName}</span>
            </div>}
            <button onClick={handleLogout} style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "transparent", cursor: "pointer", color: T.textMuted, display: "flex", alignItems: "center", justifyContent: "center" }}><LogoutIcon /></button>
          </div>
        </header>

        <SearchBar value={searchQ} onChange={setSearchQ} filterTpl={filterTpl} onFilterTpl={setFilterTpl} T={T} />

        {notesLoading && <div style={{ textAlign: "center", padding: 40, color: T.textFaint }}><SpinnerIcon /><p style={{ marginTop: 8, fontFamily: F.hand, fontSize: 16 }}>노트 불러오는 중...</p></div>}

        {!notesLoading && page === "calendar" && (
          <div style={{ display: "flex", gap: isMobile ? 0 : 24, flexDirection: isMobile ? "column" : "row", alignItems: "flex-start" }}>
            {/* Calendar */}
            <div style={{ flex: isMobile ? "none" : "1 1 380px", width: isMobile ? "100%" : "auto", minWidth: isMobile ? "auto" : 320, background: T.card, borderRadius: 4, border: `1px solid ${T.border}`, padding: isMobile ? "20px 16px 16px" : "32px 28px 24px", position: "relative", boxShadow: `0 3px 16px ${T.shadow}`, marginBottom: isMobile ? 16 : 0 }}>
              <div style={{ position: "absolute", top: -8, left: "40%", width: 64, height: 22, background: dark ? "rgba(200,190,160,0.12)" : "rgba(200,190,160,0.4)", borderRadius: 2, transform: "rotate(-1deg)", clipPath: zigzag }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <button style={{ width: 36, height: 36, borderRadius: "50%", border: `1px solid ${T.borderLight}`, background: "transparent", cursor: "pointer", color: T.textMuted, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => animMonth("prev")}><ChevronLeftIcon /></button>
                <div style={{ textAlign: "center" }}><span style={{ display: "block", fontSize: 12, color: T.textFaint, letterSpacing: 1 }}>{currentYear}년</span><span style={{ fontFamily: F.hand, fontSize: 28, color: T.textStrong }}>{MONTHS_KR[currentMonth]}</span></div>
                <button style={{ width: 36, height: 36, borderRadius: "50%", border: `1px solid ${T.borderLight}`, background: "transparent", cursor: "pointer", color: T.textMuted, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => animMonth("next")}><ChevronRightIcon /></button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", marginBottom: 6 }}>{DAYS_KR.map((d, i) => <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 600, padding: "4px 0", color: i === 0 ? T.sunday : i === 6 ? T.saturday : T.textMuted }}>{d}</div>)}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 1, animation: calendarAnim ? `${calendarAnim} 0.25s ease` : "none" }}>
                {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} style={{ aspectRatio: "1" }} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1, key = dkey(currentYear, currentMonth, day), note = notes[key], hasNote = !!note;
                  const isToday = today.getFullYear() === currentYear && today.getMonth() === currentMonth && today.getDate() === day;
                  const isSel = selectedDate === key, dow = new Date(currentYear, currentMonth, day).getDay();
                  const tpl = hasNote && note.template && note.template !== "free" ? TEMPLATES[note.template] : null;
                  const dotColor = tpl ? tpl.color : hasNote ? T.textMuted : "transparent";
                  const visible = hasNote && calendarNoteKeys.includes(key);
                  return <div key={day} style={{ aspectRatio: "1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: 6, position: "relative", cursor: "pointer", transition: "background 0.15s" }}
                    onClick={() => { setSelectedDate(key); setEditMode(null); setEditTemplate(null); }}
                    onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = T.surfaceHover; }} onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = "transparent"; }}>
                    <div style={{ fontSize: isMobile ? 13 : 14, fontWeight: 500, color: isSel ? T.bg : dow === 0 ? T.sunday : dow === 6 ? T.saturday : T.text, ...(isToday && !isSel ? { width: 28, height: 28, borderRadius: "50%", border: `2px solid ${T.textMuted}`, display: "flex", alignItems: "center", justifyContent: "center" } : {}), ...(isSel ? { width: 28, height: 28, borderRadius: "50%", background: T.accent, display: "flex", alignItems: "center", justifyContent: "center" } : {}) }}>{day}</div>
                    {visible && <div style={{ width: 5, height: 5, borderRadius: "50%", background: dotColor, position: "absolute", bottom: 3, left: "50%", transform: "translateX(-50%)", opacity: 0.85 }} />}
                  </div>;
                })}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", marginTop: 12, paddingTop: 10, borderTop: `1px dashed ${T.borderLight}` }}>
                {Object.values(TEMPLATES).map(t => <div key={t.key} style={{ display: "flex", alignItems: "center", gap: 3 }}><div style={{ width: 5, height: 5, borderRadius: "50%", background: t.color }} /><span style={{ fontSize: 10, color: T.textFaint }}>{t.label}</span></div>)}
              </div>
            </div>

            {/* Note Panel */}
            <div style={{ flex: isMobile ? "none" : "1 1 400px", width: isMobile ? "100%" : "auto", minWidth: isMobile ? "auto" : 340, minHeight: isMobile ? 320 : 480, background: T.card, borderRadius: 4, border: `1px solid ${T.border}`, boxShadow: `0 3px 16px ${T.shadow}`, position: "relative", overflow: "hidden" }}>
              {!selectedDate ? (
                <div style={{ height: "100%", minHeight: isMobile ? 320 : 480, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }}>
                  <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.5 }}>✏️</div>
                  <p style={{ fontFamily: F.hand, fontSize: 20, color: T.textFaint, textAlign: "center", lineHeight: 1.6 }}>날짜를 선택하면<br />그날의 기록을 볼 수 있어요</p>
                </div>
              ) : editMode === "pick" ? <TemplateSelector onSelect={(k) => { setEditTemplate(k); setEditMode("form"); }} T={T} />
                : editMode === "form" ? <TemplateForm templateKey={editTemplate} onSave={handleSave} onCancel={() => { setEditMode(null); setEditTemplate(null); }} initial={currentNote} T={T} saving={saving} />
                  : currentNote ? <>
                    <NoteViewer note={currentNote} dateStr={selectedDate} onEdit={() => { setEditTemplate(currentNote.template || "free"); setEditMode("form"); }} onClose={() => setSelectedDate(null)} onDelete={() => setShowDeleteConfirm(true)} T={T} />
                    {showDeleteConfirm && <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 30 }} onClick={() => setShowDeleteConfirm(false)}>
                      <div style={{ background: T.cardSolid, border: `1px solid ${T.border}`, borderRadius: 8, padding: 28, maxWidth: 300, textAlign: "center" }} onClick={e => e.stopPropagation()}>
                        <p style={{ fontFamily: F.hand, fontSize: 20, color: T.textStrong, marginBottom: 6 }}>이 노트를 삭제할까요?</p>
                        <p style={{ fontSize: 12, color: T.textFaint, marginBottom: 20 }}>삭제하면 되돌릴 수 없습니다</p>
                        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                          <button onClick={() => setShowDeleteConfirm(false)} style={{ padding: "8px 20px", border: `1px solid ${T.border}`, borderRadius: 4, background: "transparent", cursor: "pointer", fontFamily: F.body, fontSize: 13, color: T.textMuted }}>취소</button>
                          <button onClick={deleteNote} style={{ padding: "8px 20px", border: "none", borderRadius: 4, background: "#c0392b", color: "#fff", cursor: "pointer", fontFamily: F.body, fontSize: 13, fontWeight: 500 }}>삭제</button>
                        </div>
                      </div>
                    </div>}
                  </>
                  : (
                    <div style={{ height: "100%", minHeight: isMobile ? 320 : 480, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }}>
                      <div style={{ fontFamily: F.hand, fontSize: 20, color: T.textFaintest, marginBottom: 8 }}>{toKR(selectedDate)}</div>
                      <p style={{ fontFamily: F.hand, fontSize: 19, color: T.textFaintest, marginBottom: 24 }}>아직 기록이 없습니다</p>
                      <button onClick={() => setEditMode("pick")} onMouseEnter={e => e.currentTarget.style.background = T.accentHover} onMouseLeave={e => e.currentTarget.style.background = T.accent}
                        style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "11px 24px", border: "none", borderRadius: 4, background: T.accent, color: T.bg, cursor: "pointer", fontFamily: F.body, fontSize: 13, fontWeight: 500, transition: "background 0.2s" }}><PenIcon /> 기록 시작하기</button>
                    </div>
                  )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Gamja+Flower&family=Nanum+Pen+Script&family=Noto+Sans+KR:wght@300;400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{margin:0;}
  @keyframes slide-left{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(-24px)}}
  @keyframes slide-right{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(24px)}}
  @keyframes slide-left-in{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
  @keyframes slide-right-in{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
  @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
  input:focus,textarea:focus{outline:none!important;}
  ::placeholder{opacity:0.5;}
  ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(139,126,106,0.2);border-radius:3px}
  @media(max-width:767px){html{font-size:14px;}}
`;
