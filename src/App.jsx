// src/App.jsx — Finca Miramar v1.1.0
import { useState, useEffect, useCallback } from "react";
import { db, collection, doc, setDoc, getDoc, getDocs, deleteDoc, onSnapshot, query } from "./firebase";

// ─── Version ───
const APP_VERSION = "1.2.0";
const CHANGELOG = [
  { v:"1.2.0", date:"2026-06-14", changes:[
    "Navegación de meses con flechas en Ventas, Gastos y Resumen",
    "Resumen: nueva vista Año completo con desglose mes a mes",
    "Ventas al crédito con días de plazo y fecha de vencimiento",
    "Nuevo módulo Cuentas por Cobrar con alertas de vencimiento al entrar",
    "Precios Mercado: mi precio + precio súper + costo cliente, tendencias y precio sugerido para maximizar margen",
  ]},
  { v:"1.1.1", date:"2026-06-01", changes:[
    "CORRECCIÓN: Totales mensuales (gastos, ventas, resumen) ahora se calculan correctamente en zona horaria local",
    "Fix de fechas en todos los módulos: recolección, ventas, gastos, dashboard, tareas recurrentes",
  ]},
  { v:"1.1.0", date:"2026-05-23", changes:[
    "CORRECCIÓN CRÍTICA: Guardado de datos ahora funciona correctamente con manejo de errores visible",
    "Configuración de finca personalizable: nombre, ubicación GPS, extensión, descripción",
    "Historial de actividades con trazabilidad: tabla filtrable + línea de tiempo",
    "Exportar historial a PDF para agrónomos y clientes",
    "Todos los formularios ahora muestran errores si algo falla",
  ]},
  { v:"1.0.2", date:"2026-03-16", changes:["Catálogo inteligente de cultivos con 45+ especies","Sugerencia automática de estacionalidad"] },
  { v:"1.0.1", date:"2026-03-16", changes:["Maestro configurable de cultivos, zonas y tareas","Módulo de tareas con asignación y recurrencia","Estacionalidad mejorada con pronóstico"] },
  { v:"1.0.0", date:"2026-03-16", changes:["Lanzamiento inicial con 9 módulos","Login por PIN, roles admin/trabajador"] },
];

// ─── Default Data ───
const DEFAULT_CROPS = [
  {name:"Limón Pérsico",icon:"🍋",cat:"fruta",season:[2,2,3,3,3,2,1,1,1,2,2,2]},
  {name:"Limón Indio",icon:"🍋",cat:"fruta",season:[2,2,3,3,3,2,1,1,1,2,2,2]},
  {name:"Cacao",icon:"🫘",cat:"fruta",season:[1,1,2,3,3,3,2,2,1,1,2,2]},
  {name:"Mango",icon:"🥭",cat:"fruta",season:[0,1,3,3,3,2,1,0,0,0,0,0]},
  {name:"Plátano",icon:"🍌",cat:"fruta",season:[2,2,2,2,3,3,3,3,2,2,2,2]},
  {name:"Aguacate",icon:"🥑",cat:"fruta",season:[0,0,1,2,3,3,3,2,1,0,0,0]},
  {name:"Coco",icon:"🥥",cat:"fruta",season:[2,2,2,2,2,2,2,2,2,2,2,2]},
  {name:"Funera",icon:"🪵",cat:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Caoba",icon:"🪵",cat:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Naranja",icon:"🍊",cat:"fruta",season:[1,1,0,0,0,0,1,2,3,3,3,2]},
  {name:"Mandarina",icon:"🍊",cat:"fruta",season:[1,1,0,0,0,0,1,2,3,3,2,1]},
  {name:"Níspero",icon:"🍑",cat:"fruta",season:[3,3,3,2,1,0,0,0,0,0,1,2]},
  {name:"Arrayán",icon:"🫐",cat:"fruta",season:[0,0,0,1,2,3,3,2,1,0,0,0]},
  {name:"Guineo",icon:"🍌",cat:"fruta",season:[2,2,2,3,3,3,3,3,2,2,2,2]},
  {name:"Tamarindo",icon:"🌰",cat:"fruta",season:[0,1,2,3,3,2,1,0,0,0,0,0]},
];
const CATALOG = [
  ...DEFAULT_CROPS,
  {name:"Papaya",icon:"🍈",cat:"fruta",season:[2,2,2,3,3,3,3,3,2,2,2,2]},
  {name:"Piña",icon:"🍍",cat:"fruta",season:[1,2,3,3,3,2,2,1,1,1,1,1]},
  {name:"Guayaba",icon:"🍐",cat:"fruta",season:[0,0,0,0,1,2,3,3,3,2,1,0]},
  {name:"Jocote",icon:"🍑",cat:"fruta",season:[0,0,0,0,0,1,2,3,3,2,1,0]},
  {name:"Marañón",icon:"🍎",cat:"fruta",season:[0,1,2,3,3,2,0,0,0,0,0,0]},
  {name:"Nance",icon:"🍑",cat:"fruta",season:[0,0,0,0,1,2,3,3,2,1,0,0]},
  {name:"Zapote",icon:"🍑",cat:"fruta",season:[0,0,0,1,2,3,3,2,1,0,0,0]},
  {name:"Anona",icon:"🍈",cat:"fruta",season:[0,0,0,0,1,2,3,3,2,1,0,0]},
  {name:"Guanábana",icon:"🍈",cat:"fruta",season:[0,0,0,1,2,3,3,3,2,1,0,0]},
  {name:"Maracuyá",icon:"🍇",cat:"fruta",season:[1,1,2,2,3,3,3,2,2,1,1,1]},
  {name:"Sandía",icon:"🍉",cat:"fruta",season:[0,1,2,3,3,2,1,0,0,0,0,0]},
  {name:"Melón",icon:"🍈",cat:"fruta",season:[0,1,2,3,3,2,1,0,0,0,0,0]},
  {name:"Café",icon:"🫘",cat:"grano",season:[0,0,0,0,0,0,0,0,1,2,3,3]},
  {name:"Maíz",icon:"🌽",cat:"grano",season:[0,0,0,0,1,2,3,3,3,2,1,0]},
  {name:"Frijol",icon:"🫘",cat:"grano",season:[0,0,0,0,0,0,0,1,2,3,3,1]},
  {name:"Tomate",icon:"🍅",cat:"vegetal",season:[1,1,2,2,3,3,3,2,2,1,1,1]},
  {name:"Chile",icon:"🫑",cat:"vegetal",season:[1,1,2,2,3,3,3,2,2,1,1,1]},
  {name:"Loroco",icon:"🌱",cat:"vegetal",season:[0,0,0,0,1,2,3,3,3,2,1,0]},
  {name:"Yuca",icon:"🥬",cat:"vegetal",season:[2,2,2,2,2,2,2,2,2,2,2,2]},
  {name:"Cedro",icon:"🪵",cat:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Teca",icon:"🪵",cat:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Moringa",icon:"🌱",cat:"otro",season:[2,2,2,2,3,3,3,3,2,2,2,2]},
];
const DEF_ZONES = ["Planada 1","Planada 2","CocoLimon","Trapiche","Funera","Limon"];
const DEF_TTYPES = ["Recolección","Fumigación","Fertilización","Limpieza","Poda","Mantenimiento","Riego","Otro"];
const DEF_FARM = { name:"Mi Finca", location:"", lat:"", lng:"", manzanas:"", description:"" };

const MO = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const MOF = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const UNITS = ["unidades","docenas","cientos","libras","quintales","racimos","sacos"];
const ECATS = ["Mano de obra","Insumos agrícolas","Transporte","Herramientas","Riego","Combustible","Mantenimiento","Otro"];
const SL=["—","Baja","Media","Alta"];const SC=["#2E4A2E","#FF8F00","#FFB300","#4CAF50"];const SB=["#1a2b1a","#3E2800","#3E3000","#1B3D1B"];
const ICONS = ["🍋","🥭","🍌","🥑","🥥","🫘","🍊","🪵","🍑","🫐","🌰","🍇","🍈","🍉","🍎","🍐","🌳","🌴","🌱","🥜","🫑","🌽","🍅","🥒","🍍","🥬"];
const CATS = ["fruta","vegetal","maderable","grano","otro"];

const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmt=(n)=>typeof n==="number"?n.toLocaleString("es-SV",{maximumFractionDigits:2}):"0";
const f$=(n)=>"$"+(typeof n==="number"?n.toLocaleString("es-SV",{minimumFractionDigits:2,maximumFractionDigits:2}):"0.00");
const td=()=>{const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`;};
const gm=(ds)=>ds?parseInt(ds.split("-")[1],10)-1:-1; // safe getMonth from "YYYY-MM-DD"
const gy=(ds)=>ds?parseInt(ds.split("-")[0],10):-1; // safe getYear from "YYYY-MM-DD"
const curM=()=>new Date().getMonth();const curY=()=>new Date().getFullYear();
const P={bg:"#0F1A0F",cd:"#1A2B1A",al:"#81C784",tx:"#E8F5E9",mt:"#7DA87D",bd:"#2E4A2E",ib:"#142014"};

// ─── FIREBASE HELPERS (with error handling) ───
const COLS=["trees","emptySpots","collections","sales","nutrition","pests","expenses","marketPrices","tasks"];

async function fbSet(col,id,data){
  try{await setDoc(doc(db,col,id),{...data,updatedAt:new Date().toISOString()});return true;}
  catch(e){console.error("Firebase save error:",e);return false;}
}
async function fbDel(col,id){
  try{await deleteDoc(doc(db,col,id));return true;}
  catch(e){console.error("Firebase delete error:",e);return false;}
}

// ═══════════════════════ MAIN APP ═══════════════════════
export default function App(){
  const [user,setUser]=useState(null);
  const [scr,setScr]=useState("home");
  const [toast,setToast]=useState("");
  const [data,setData]=useState({trees:[],emptySpots:[],collections:[],sales:[],nutrition:[],pests:[],expenses:[],marketPrices:[],tasks:[]});
  const [cfg,setCfg]=useState({crops:DEFAULT_CROPS,zones:DEF_ZONES,taskTypes:DEF_TTYPES,farm:DEF_FARM});
  const [loading,setLoading]=useState(true);

  const notify=(m)=>{setToast(m);setTimeout(()=>setToast(""),2500);};
  const go=(s)=>{setScr(s);window.scrollTo(0,0);};

  useEffect(()=>{try{const s=localStorage.getItem("fm-user");if(s)setUser(JSON.parse(s));}catch(e){}setLoading(false);},[]);

  // Config sync
  useEffect(()=>{
    if(!user)return;
    const unsub=onSnapshot(doc(db,"config","master"),(snap)=>{
      if(snap.exists()){const d=snap.data();setCfg({crops:d.crops||DEFAULT_CROPS,zones:d.zones||DEF_ZONES,taskTypes:d.taskTypes||DEF_TTYPES,farm:d.farm||DEF_FARM});}
    });
    return ()=>unsub();
  },[user]);

  // Data sync
  useEffect(()=>{
    if(!user)return;
    const unsubs=COLS.map(col=>{
      try{return onSnapshot(query(collection(db,col)),(snap)=>{
        const items=[];snap.forEach(d=>items.push({id:d.id,...d.data()}));
        setData(prev=>({...prev,[col]:items}));
      });}catch(e){console.error("Sync error",col,e);return ()=>{};}
    });
    return ()=>unsubs.forEach(u=>{try{u();}catch(e){}});
  },[user]);

  // Init config
  useEffect(()=>{
    if(!user)return;
    (async()=>{try{const snap=await getDoc(doc(db,"config","master"));if(!snap.exists()){await setDoc(doc(db,"config","master"),{crops:DEFAULT_CROPS,zones:DEF_ZONES,taskTypes:DEF_TTYPES,farm:DEF_FARM});}}catch(e){console.error("Init config error",e);}})();
  },[user]);

  const logout=()=>{localStorage.removeItem("fm-user");setUser(null);setScr("home");};

  if(loading)return<div style={S.loadWrap}><div style={S.loader}/><p style={{color:P.al,marginTop:16}}>Cargando...</p></div>;
  if(!user)return<Login onLogin={(u)=>{setUser(u);localStorage.setItem("fm-user",JSON.stringify(u));}} notify={notify}/>;

  const isA=user.role==="admin";
  const crops=cfg.crops||[];const zones=cfg.zones||[];const ttypes=cfg.taskTypes||[];const farm=cfg.farm||DEF_FARM;
  const cNames=crops.map(c=>c.name);
  const ic=(t)=>{const c=crops.find(x=>x.name===t);return c?c.icon:"🌳";};

  const saveCfg=async(nc)=>{try{await setDoc(doc(db,"config","master"),nc);setCfg(nc);return true;}catch(e){notify("❌ Error guardando config");return false;}};

  // ADD with error handling and feedback
  const add=async(col,item)=>{
    const id=uid();
    const fullItem={...item,id,createdBy:user.name,createdAt:new Date().toISOString()};
    const ok=await fbSet(col,id,fullItem);
    if(ok){notify("✅ Guardado");return true;}
    else{notify("❌ Error al guardar. Verificá tu conexión.");return false;}
  };
  const rem=async(col,id)=>{
    const ok=await fbDel(col,id);
    if(ok)notify("🗑️ Eliminado");
    else notify("❌ Error al eliminar");
    return ok;
  };

  const myTasks=data.tasks.filter(t=>(t.assignedTo===user.name||t.assignedTo==="Todos")&&t.status!=="done"&&t.date<=td());

  const pages={
    home:<Home d={data} go={go} user={user} isA={isA} crops={crops} zones={zones} ic={ic} farm={farm} pending={myTasks.length}/>,
    inventory:<Inventory d={data} add={add} rem={rem} isA={isA} cNames={cNames} zones={zones} ic={ic}/>,
    emptySpots:<EmptySpots d={data} add={add} rem={rem} cNames={cNames} zones={zones} ic={ic}/>,
    collections:<Collections d={data} add={add} rem={rem} user={user} cNames={cNames} zones={zones} ic={ic}/>,
    sales:<Sales d={data} add={add} rem={rem} isA={isA} cNames={cNames} ic={ic}/>,
    receivables:<Receivables d={data} notify={notify} ic={ic}/>,
    shrinkage:<Shrinkage d={data} ic={ic}/>,
    nutrition:<NutrPest d={data} add={add} rem={rem} tp="nutrition" user={user} zones={zones}/>,
    pests:<NutrPest d={data} add={add} rem={rem} tp="pests" user={user} zones={zones}/>,
    expenses:<Expenses d={data} add={add} rem={rem} isA={isA} zones={zones}/>,
    marketPrices:<MktPrices d={data} add={add} rem={rem} isA={isA} cNames={cNames} ic={ic}/>,
    productivity:<Productivity d={data} zones={zones} ic={ic}/>,
    seasonality:<Season d={data} crops={crops} ic={ic}/>,
    dashboard:<Dash d={data} crops={crops} ic={ic}/>,
    tasks:<TasksMod d={data} add={add} rem={rem} user={user} isA={isA} zones={zones} ttypes={ttypes} cNames={cNames} ic={ic}/>,
    history:<History d={data} ic={ic} zones={zones} farm={farm}/>,
    users:<Users notify={notify}/>,
    cfgCrops:<CfgCrops cfg={cfg} save={saveCfg} notify={notify}/>,
    cfgZones:<CfgZones cfg={cfg} save={saveCfg} notify={notify}/>,
    cfgTasks:<CfgTasks cfg={cfg} save={saveCfg} notify={notify}/>,
    cfgFarm:<CfgFarm cfg={cfg} save={saveCfg} notify={notify}/>,
    changelog:<CLog/>,
  };

  return(<div style={S.app}>
    {toast&&<div style={S.toast}>{toast}</div>}
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0 0"}}>
      {scr!=="home"?<button style={S.backBtn} onClick={()=>go("home")}>← Inicio</button>:<div/>}
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:11,color:P.mt}}>👤 {user.name}{isA?" ★":""}</span>
        <button style={{...S.miniBtn,background:"#3a1a1a",color:"#E53935"}} onClick={logout}>Salir</button>
      </div>
    </div>
    {scr==="home"&&myTasks.length>0&&<div style={{...S.card,borderLeft:"3px solid #FF8F00",marginTop:8,cursor:"pointer"}} onClick={()=>go("tasks")}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:24}}>📋</span>
        <div><div style={{fontWeight:700,color:"#FF8F00"}}>{myTasks.length} tarea{myTasks.length>1?"s":""} pendiente{myTasks.length>1?"s":""}</div></div>
      </div>
    </div>}
    {pages[scr]||<Home d={data} go={go} user={user} isA={isA} crops={crops} zones={zones} ic={ic} farm={farm} pending={myTasks.length}/>}
    <div style={{height:80}}/>
  </div>);
}

// ═══════════════════════ LOGIN ═══════════════════════
function Login({onLogin,notify}){
  const [pin,setPin]=useState("");const [ld,setLd]=useState(false);const [setup,setSetup]=useState(false);const [sn,setSn]=useState("");const [sp,setSp]=useState("");const [chk,setChk]=useState(true);
  useEffect(()=>{(async()=>{try{const d=await getDoc(doc(db,"users","admin"));setSetup(!d.exists());}catch(e){console.error(e);notify("❌ Error conectando a Firebase");}setChk(false);})();},[]);
  const doSetup=async()=>{if(sp.length!==4||!sn.trim()){notify("⚠️ PIN 4 dígitos y nombre");return;}setLd(true);try{await setDoc(doc(db,"users","admin"),{name:sn.trim(),pin:sp,role:"admin",createdAt:new Date().toISOString()});onLogin({name:sn.trim(),pin:sp,role:"admin"});}catch(e){notify("❌ "+e.message);}setLd(false);};
  const doLogin=async()=>{if(pin.length!==4){notify("⚠️ PIN 4 dígitos");return;}setLd(true);try{const snap=await getDocs(collection(db,"users"));let found=null;snap.forEach(d=>{if(d.data().pin===pin)found={id:d.id,...d.data()};});if(found)onLogin({name:found.name,pin:found.pin,role:found.role});else notify("❌ PIN incorrecto");}catch(e){notify("❌ Error: "+e.message);}setLd(false);};
  if(chk)return<div style={S.loadWrap}><div style={S.loader}/></div>;
  return(<div style={{...S.app,display:"flex",flexDirection:"column",justifyContent:"center",minHeight:"100vh",padding:"0 24px"}}>
    <div style={{textAlign:"center",marginBottom:32}}><div style={{fontSize:64}}>🌿</div><h1 style={{fontSize:28,fontWeight:800,margin:"8px 0 4px"}}>Gestión Agrícola</h1><p style={{fontSize:13,color:P.mt}}>Sistema de Administración de Finca</p><p style={{fontSize:10,color:"#4a6a4a",marginTop:4}}>v{APP_VERSION}</p></div>
    {setup?<div style={S.formCard}><h3 style={{fontSize:16,fontWeight:700,margin:"0 0 12px",textAlign:"center"}}>🔐 Configuración Inicial</h3><Fl l="Nombre"><input style={S.input} value={sn} onChange={e=>setSn(e.target.value)} placeholder="Tu nombre"/></Fl><Fl l="PIN 4 dígitos"><input style={{...S.input,fontSize:24,textAlign:"center",letterSpacing:12}} type="tel" maxLength={4} value={sp} onChange={e=>setSp(e.target.value.replace(/\D/g,""))} placeholder="• • • •"/></Fl><button style={{...S.saveBtn,width:"100%",marginTop:12,padding:14}} onClick={doSetup} disabled={ld}>{ld?"Creando...":"🔐 Crear Admin"}</button></div>
    :<div style={S.formCard}><h3 style={{fontSize:16,fontWeight:700,margin:"0 0 16px",textAlign:"center"}}>Ingresá tu PIN</h3><input style={{...S.input,fontSize:32,textAlign:"center",letterSpacing:16,padding:16}} type="tel" maxLength={4} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,""))} placeholder="• • • •" autoFocus/><button style={{...S.saveBtn,width:"100%",marginTop:16,padding:14}} onClick={doLogin} disabled={ld}>{ld?"Verificando...":"Entrar"}</button></div>}
  </div>);
}

// ═══════════════════════ HOME ═══════════════════════
function Home({d,go,user,isA,crops,zones,ic,farm,pending}){
  const tc=d.trees.reduce((s,t)=>s+(t.count||1),0);const ec=d.emptySpots.filter(e=>!e.filled).reduce((s,e)=>s+(e.count||1),0);
  const cm=curM();const mr=d.sales.filter(s=>gm(s.date)===cm).reduce((s,x)=>s+(x.total||0),0);const me=d.expenses.filter(e=>gm(e.date)===cm).reduce((s,x)=>s+(x.amount||0),0);
  const prod=crops.filter(c=>c.season&&c.season[cm]>=2);
  const t=td();
  const cxc=d.sales.filter(s=>s.isCredit&&!s.paid);
  const cxcTotal=cxc.reduce((s,x)=>s+(x.total||0),0);
  const cxcAlert=cxc.filter(s=>s.dueDate&&s.dueDate<=t);
  const wMods=[
    {id:"tasks",i:"📋",l:"Mis Tareas",d:pending>0?`${pending} pendientes`:"Al día ✅",c:"#FF8F00"},
    {id:"collections",i:"🧺",l:"Recolección",d:"Registrar",c:"#29B6F6"},
    {id:"inventory",i:"🌳",l:"Inventario",d:`${tc} árboles`,c:"#4CAF50"},
    {id:"emptySpots",i:"🕳️",l:"Espacios Vacíos",d:`${ec}`,c:"#FF8F00"},
    {id:"nutrition",i:"🧪",l:"Nutrición",d:"Registrar",c:"#AB47BC"},
    {id:"pests",i:"🐛",l:"Plagas",d:"Registrar",c:"#FF7043"},
    {id:"seasonality",i:"📅",l:"Estacionalidad",d:"Calendario",c:"#7E57C2"},
  ];
  const aMods=[
    {id:"tasks",i:"📋",l:"Tareas",d:pending>0?`${pending} pendientes`:"Al día",c:"#FF8F00"},
    {id:"collections",i:"🧺",l:"Recolección",d:`${d.collections.filter(c=>gm(c.date)===cm).length} este mes`,c:"#29B6F6"},
    {id:"inventory",i:"🌳",l:"Inventario",d:`${tc} árboles`,c:"#4CAF50"},
    {id:"emptySpots",i:"🕳️",l:"Espacios Vacíos",d:`${ec}`,c:"#FF8F00"},
    {id:"seasonality",i:"📅",l:"Estacionalidad",d:`${prod.length} en temporada`,c:"#7E57C2"},
    {id:"sales",i:"💰",l:"Ventas",d:f$(mr),c:"#FFB300"},
    {id:"receivables",i:"💳",l:"Cuentas por Cobrar",d:cxc.length>0?`${f$(cxcTotal)} pendiente`:"Al día ✅",c:"#FF8F00"},
    {id:"shrinkage",i:"📉",l:"Merma",d:"Rec vs Ventas",c:"#E53935"},
    {id:"nutrition",i:"🧪",l:"Nutrición",d:"Historial",c:"#AB47BC"},
    {id:"pests",i:"🐛",l:"Plagas",d:"Historial",c:"#FF7043"},
    {id:"expenses",i:"📊",l:"Gastos",d:f$(me),c:"#78909C"},
    {id:"marketPrices",i:"📈",l:"Precios Mercado",d:"Comparar",c:"#26A69A"},
    {id:"productivity",i:"🎯",l:"Productividad",d:"Por zona",c:"#5C6BC0"},
    {id:"history",i:"📜",l:"Historial",d:"Trazabilidad",c:"#8D6E63"},
    {id:"dashboard",i:"📋",l:"Resumen",d:"Consolidado",c:"#607D8B"},
    {id:"users",i:"👥",l:"Usuarios",d:"Gestión",c:"#546E7A"},
    {id:"cfgFarm",i:"🏡",l:"Config. Finca",d:farm.name||"Configurar",c:"#66BB6A"},
    {id:"cfgCrops",i:"🌱",l:"Config. Cultivos",d:`${crops.length} tipos`,c:"#43A047"},
    {id:"cfgZones",i:"📍",l:"Config. Zonas",d:`${zones.length}`,c:"#42A5F5"},
    {id:"cfgTasks",i:"📝",l:"Config. Tareas",d:"Tipos",c:"#AB47BC"},
    {id:"changelog",i:"📄",l:"v"+APP_VERSION,d:"Cambios",c:"#78909C"},
  ];
  return(<div style={S.screen}>
    <div style={S.heroWrap}><div style={{fontSize:48}}>🌿</div><h1 style={S.heroTitle}>{farm.name||"Mi Finca"}</h1><p style={S.heroSub}>{farm.location||"Configurar ubicación"}{farm.manzanas?` · ${farm.manzanas} Mz`:""} · {zones.length} zonas</p></div>
    {isA&&<div style={S.statsRow}><Stat i="🌳" v={fmt(tc)} l="Árboles"/><Stat i="🕳️" v={fmt(ec)} l="Vacíos"/><Stat i="💵" v={f$(mr)} l="Ingresos"/><Stat i="📊" v={f$(me)} l="Gastos"/></div>}
    {isA&&cxcAlert.length>0&&<div style={{...S.card,borderLeft:"3px solid #E53935",marginBottom:10,cursor:"pointer"}} onClick={()=>go("receivables")}><div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:24}}>💳</span><div><div style={{fontWeight:700,color:"#E53935"}}>{cxcAlert.length} cobro{cxcAlert.length>1?"s":""} vencido{cxcAlert.length>1?"s":""} o por vencer HOY</div><div style={{fontSize:11,color:P.mt}}>{cxcAlert.map(s=>`${s.buyer||"?"} ${f$(s.total)}`).join(" · ")}</div></div></div></div>}
    {prod.length>0&&<div style={{...S.card,borderLeft:"3px solid #7E57C2",marginBottom:10}}><div style={{fontSize:12,fontWeight:700,color:"#7E57C2",marginBottom:4}}>📅 En temporada — {MOF[cm]}</div><div style={{display:"flex",flexWrap:"wrap",gap:4}}>{prod.map(c=><span key={c.name} style={{background:"#2E4A2E",borderRadius:6,padding:"3px 8px",fontSize:12}}>{c.icon} {c.name}</span>)}</div></div>}
    <div style={S.moduleGrid}>{(isA?aMods:wMods).map(m=><button key={m.id} style={{...S.moduleCard,borderLeft:`3px solid ${m.c}`}} onClick={()=>go(m.id)}><span style={{fontSize:26}}>{m.i}</span><div style={{flex:1,minWidth:0}}><div style={{fontSize:14,fontWeight:700}}>{m.l}</div><div style={{fontSize:11,color:P.mt}}>{m.d}</div></div><span style={{color:"#5a7a5a",fontSize:18}}>›</span></button>)}</div>
  </div>);
}
function Stat({i,v,l}){return<div style={S.statCard}><span style={{fontSize:17}}>{i}</span><div style={{fontSize:14,fontWeight:700}}>{v}</div><div style={{fontSize:10,color:P.mt}}>{l}</div></div>;}

// ═══════════════════════ CONFIG: FARM ═══════════════════════
function CfgFarm({cfg,save,notify}){
  const [f,setF]=useState(cfg.farm||DEF_FARM);
  const [saving,setSaving]=useState(false);
  const doSave=async()=>{setSaving(true);const ok=await save({...cfg,farm:f});if(ok)notify("✅ Finca actualizada");setSaving(false);};
  const getGPS=()=>{if(navigator.geolocation){navigator.geolocation.getCurrentPosition((p)=>{setF({...f,lat:p.coords.latitude.toFixed(6),lng:p.coords.longitude.toFixed(6)});notify("📍 Ubicación obtenida");},()=>notify("⚠️ No se pudo obtener ubicación"));}else notify("⚠️ GPS no disponible");};
  return(<div style={S.screen}>
    <h2 style={S.screenTitle}>🏡 Configuración de Finca</h2>
    <div style={S.formCard}>
      <Fl l="Nombre de la finca"><input style={S.input} value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="Ej: Finca Miramar"/></Fl>
      <Fl l="Ubicación (municipio, departamento)"><input style={S.input} value={f.location} onChange={e=>setF({...f,location:e.target.value})} placeholder="Ej: Zacatecoluca, La Paz"/></Fl>
      <div style={{display:"flex",gap:8}}>
        <Fl l="Latitud"><input style={S.input} value={f.lat} onChange={e=>setF({...f,lat:e.target.value})} placeholder="13.5000"/></Fl>
        <Fl l="Longitud"><input style={S.input} value={f.lng} onChange={e=>setF({...f,lng:e.target.value})} placeholder="-88.8600"/></Fl>
      </div>
      <button style={{...S.miniBtn,background:"#1565C0",color:"#fff",padding:"8px 12px",marginTop:4,marginBottom:8}} onClick={getGPS}>📍 Usar mi ubicación actual</button>
      {f.lat&&f.lng&&<a href={`https://www.google.com/maps?q=${f.lat},${f.lng}`} target="_blank" rel="noopener" style={{fontSize:12,color:"#42A5F5",display:"block",marginBottom:8}}>🗺️ Ver en Google Maps →</a>}
      <Fl l="Extensión (manzanas)"><input style={S.input} type="number" value={f.manzanas} onChange={e=>setF({...f,manzanas:e.target.value})} placeholder="25"/></Fl>
      <Fl l="Descripción"><textarea style={{...S.input,minHeight:60}} value={f.description} onChange={e=>setF({...f,description:e.target.value})} placeholder="Cultivos principales, tipo de suelo, acceso..."/></Fl>
      <button style={{...S.saveBtn,width:"100%",marginTop:12,padding:14}} onClick={doSave} disabled={saving}>{saving?"Guardando...":"💾 Guardar"}</button>
    </div>
  </div>);
}

// ═══════════════════════ CONFIG: CROPS ═══════════════════════
function CfgCrops({cfg,save,notify}){
  const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({name:"",icon:"🌳",cat:"fruta",season:[0,0,0,0,0,0,0,0,0,0,0,0]});
  const [editIdx,setEditIdx]=useState(-1);const [sugs,setSugs]=useState([]);const [showCat,setShowCat]=useState(false);const [catF,setCatF]=useState("");
  const handleName=(v)=>{setForm({...form,name:v});if(editIdx<0&&v.length>=2){const m=CATALOG.filter(c=>c.name.toLowerCase().includes(v.toLowerCase())&&!cfg.crops.find(x=>x.name===c.name));setSugs(m.slice(0,5));}else setSugs([]);};
  const applySug=(c)=>{setForm({name:c.name,icon:c.icon,cat:c.cat,season:[...c.season]});setSugs([]);notify("💡 Datos sugeridos, podés editarlos");};
  const doSave=async()=>{if(!form.name.trim()){notify("⚠️ Nombre requerido");return;}let nc=[...cfg.crops];if(editIdx>=0)nc[editIdx]=form;else{if(nc.find(c=>c.name===form.name)){notify("⚠️ Ya existe");return;}nc.push(form);}const ok=await save({...cfg,crops:nc});if(ok){setShowAdd(false);setEditIdx(-1);setForm({name:"",icon:"🌳",cat:"fruta",season:[0,0,0,0,0,0,0,0,0,0,0,0]});}};
  const del=async(i)=>{const nc=cfg.crops.filter((_,idx)=>idx!==i);await save({...cfg,crops:nc});notify("🗑️ Eliminado");};
  const toggleM=(mi)=>{const s=[...form.season];s[mi]=(s[mi]+1)%4;setForm({...form,season:s});};
  const avail=CATALOG.filter(c=>!cfg.crops.find(x=>x.name===c.name));const filtered=catF?avail.filter(c=>c.cat===catF):avail;
  return(<div style={S.screen}><h2 style={S.screenTitle}>🌱 Cultivos</h2>
    <div style={{display:"flex",gap:6,marginBottom:12}}><button style={S.addBtn} onClick={()=>{setShowAdd(true);setEditIdx(-1);setForm({name:"",icon:"🌳",cat:"fruta",season:[0,0,0,0,0,0,0,0,0,0,0,0]});}}>+ Nuevo</button><button style={{...S.addBtn,background:"linear-gradient(135deg,#1565C0,#42A5F5)"}} onClick={()=>setShowCat(!showCat)}>📚 Catálogo</button></div>
    {showCat&&<div style={{...S.card,borderLeft:"3px solid #42A5F5",marginBottom:12}}><div style={{fontSize:13,fontWeight:700,color:"#42A5F5",marginBottom:8}}>📚 Catálogo ({avail.length} disponibles)</div><div style={{display:"flex",gap:4,marginBottom:8,flexWrap:"wrap"}}><button style={{...S.pill,fontSize:11,padding:"4px 10px",background:catF===""?"#42A5F5":"#2E4A2E"}} onClick={()=>setCatF("")}>Todos</button>{CATS.map(cat=>{const n=avail.filter(c=>c.cat===cat).length;return n>0?<button key={cat} style={{...S.pill,fontSize:11,padding:"4px 10px",background:catF===cat?"#42A5F5":"#2E4A2E"}} onClick={()=>setCatF(cat)}>{cat} ({n})</button>:null;})}</div>
      {filtered.map(c=><div key={c.name} style={{...S.listItem,cursor:"pointer"}} onClick={async()=>{const nc=[...cfg.crops,c];const ok=await save({...cfg,crops:nc});if(ok)notify(`${c.icon} ${c.name} agregado ✅`);}}><span style={{fontSize:20}}>{c.icon}</span><div style={{flex:1}}><div style={{fontWeight:600}}>{c.name}</div><div style={{display:"flex",gap:1,marginTop:2}}>{c.season.map((v,mi)=><div key={mi} style={{width:8,height:8,borderRadius:2,background:SC[v]}}/>)}</div></div><span style={{color:"#42A5F5",fontSize:12}}>+ Agregar</span></div>)}
    </div>}
    {showAdd&&<FormC title={editIdx>=0?"Editar":"Nuevo"} onX={()=>{setShowAdd(false);setEditIdx(-1);setSugs([]);}} onS={doSave}>
      <Fl l="Nombre"><input style={S.input} value={form.name} onChange={e=>handleName(e.target.value)} placeholder="Escribí para buscar..."/></Fl>
      {sugs.length>0&&<div style={{background:"#1a2b1a",border:`1px solid ${P.bd}`,borderRadius:8,marginBottom:8}}>{sugs.map(s=><div key={s.name} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",cursor:"pointer",borderBottom:`1px solid ${P.bd}`}} onClick={()=>applySug(s)}><span style={{fontSize:18}}>{s.icon}</span><div style={{flex:1}}><div style={{fontWeight:600,fontSize:13}}>{s.name}</div></div><span style={{fontSize:11,color:"#4CAF50"}}>Aplicar →</span></div>)}</div>}
      <Fl l="Ícono"><div style={{display:"flex",flexWrap:"wrap",gap:4}}>{ICONS.map(i=><button key={i} style={{fontSize:22,background:form.icon===i?"#4CAF50":"#2E4A2E",border:"none",borderRadius:6,padding:"4px 8px",cursor:"pointer"}} onClick={()=>setForm({...form,icon:i})}>{i}</button>)}</div></Fl>
      <Fl l="Categoría"><select style={S.input} value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</select></Fl>
      <Fl l="Estacionalidad (tocá mes: 0→1→2→3→0)"><div style={{display:"flex",gap:2,flexWrap:"wrap"}}>{MO.map((m,i)=><button key={i} onClick={()=>toggleM(i)} style={{flex:"1 0 auto",minWidth:38,padding:"6px 2px",borderRadius:6,border:"none",background:SC[form.season[i]],color:form.season[i]===0?"#5a7a5a":"#fff",fontSize:10,fontWeight:700,cursor:"pointer",textAlign:"center"}}>{m}<br/>{form.season[i]}</button>)}</div></Fl>
    </FormC>}
    {cfg.crops.map((c,i)=><div key={i} style={S.listItem}><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:20}}>{c.icon}</span><span style={{fontWeight:600}}>{c.name}</span><span style={S.badge}>{c.cat}</span></div><div style={{display:"flex",gap:1,marginTop:4}}>{(c.season||[]).map((v,mi)=><div key={mi} style={{width:8,height:8,borderRadius:2,background:SC[v]}}/>)}</div></div><button style={S.iconBtn} onClick={()=>{setForm(c);setEditIdx(i);setShowAdd(true);}}>✏️</button><button style={S.iconBtn} onClick={()=>del(i)}>🗑️</button></div>)}
  </div>);
}

// ═══════════════════════ CONFIG: ZONES ═══════════════════════
function CfgZones({cfg,save,notify}){const [nz,setNz]=useState("");
  const add=async()=>{if(!nz.trim())return;if(cfg.zones.includes(nz.trim())){notify("⚠️ Ya existe");return;}const ok=await save({...cfg,zones:[...cfg.zones,nz.trim()]});if(ok){notify("✅ Agregada");setNz("");}};
  const del=async(z)=>{await save({...cfg,zones:cfg.zones.filter(x=>x!==z)});notify("🗑️");};
  return(<div style={S.screen}><h2 style={S.screenTitle}>📍 Zonas</h2><div style={{display:"flex",gap:8,marginBottom:12}}><input style={{...S.input,flex:1}} value={nz} onChange={e=>setNz(e.target.value)} placeholder="Nueva zona..." onKeyDown={e=>e.key==="Enter"&&add()}/><button style={S.addBtn} onClick={add}>+</button></div>{cfg.zones.map(z=><div key={z} style={S.listItem}><span style={{flex:1,fontWeight:600}}>📍 {z}</span><button style={S.iconBtn} onClick={()=>del(z)}>🗑️</button></div>)}</div>);
}

// ═══════════════════════ CONFIG: TASK TYPES ═══════════════════════
function CfgTasks({cfg,save,notify}){const [nt,setNt]=useState("");
  const add=async()=>{if(!nt.trim())return;if(cfg.taskTypes.includes(nt.trim())){notify("⚠️ Ya existe");return;}const ok=await save({...cfg,taskTypes:[...cfg.taskTypes,nt.trim()]});if(ok){notify("✅");setNt("");}};
  const del=async(t)=>{await save({...cfg,taskTypes:cfg.taskTypes.filter(x=>x!==t)});notify("🗑️");};
  return(<div style={S.screen}><h2 style={S.screenTitle}>📝 Tipos de Tarea</h2><div style={{display:"flex",gap:8,marginBottom:12}}><input style={{...S.input,flex:1}} value={nt} onChange={e=>setNt(e.target.value)} placeholder="Nuevo tipo..." onKeyDown={e=>e.key==="Enter"&&add()}/><button style={S.addBtn} onClick={add}>+</button></div>{cfg.taskTypes.map(t=><div key={t} style={S.listItem}><span style={{flex:1,fontWeight:600}}>📝 {t}</span><button style={S.iconBtn} onClick={()=>del(t)}>🗑️</button></div>)}</div>);
}

// ═══════════════════════ INVENTORY ═══════════════════════
function Inventory({d,add,rem,isA,cNames,zones,ic}){
  const [z,setZ]=useState("");const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);
  const [f,setF]=useState({zone:zones[0]||"",type:cNames[0]||"",count:1,health:"Bueno",notes:""});
  const filtered=z?d.trees.filter(t=>t.zone===z):d.trees;const sum={};filtered.forEach(t=>{sum[t.type]=(sum[t.type]||0)+(t.count||1);});
  const doSave=async()=>{setSaving(true);const ok=await add("trees",{...f,count:+f.count});if(ok){setShow(false);setF({zone:zones[0]||"",type:cNames[0]||"",count:1,health:"Bueno",notes:""});}setSaving(false);};
  return(<div style={S.screen}><h2 style={S.screenTitle}>🌳 Inventario</h2>
    <div style={S.filterRow}><select style={S.select} value={z} onChange={e=>setZ(e.target.value)}><option value="">Todas</option>{zones.map(z2=><option key={z2}>{z2}</option>)}</select><button style={S.addBtn} onClick={()=>setShow(true)}>+ Agregar</button></div>
    {Object.keys(sum).length>0&&<div style={S.card}>{Object.entries(sum).sort((a,b)=>b[1]-a[1]).map(([t,c])=><div key={t} style={S.sRow}><span>{ic(t)} {t}</span><span style={{fontWeight:700}}>{fmt(c)}</span></div>)}<div style={{...S.sRow,borderTop:`1px solid ${P.bd}`,marginTop:6,paddingTop:6,fontWeight:700}}><span>Total</span><span>{fmt(Object.values(sum).reduce((a,b)=>a+b,0))}</span></div></div>}
    {show&&<FormC title="Agregar árboles" onX={()=>setShow(false)} onS={doSave} saving={saving}>
      <Fl l="Zona"><select style={S.input} value={f.zone} onChange={e=>setF({...f,zone:e.target.value})}>{zones.map(z2=><option key={z2}>{z2}</option>)}</select></Fl>
      <Fl l="Tipo"><select style={S.input} value={f.type} onChange={e=>setF({...f,type:e.target.value})}>{cNames.map(t=><option key={t}>{t}</option>)}</select></Fl>
      <Fl l="Cantidad"><input style={S.input} type="number" min="1" value={f.count} onChange={e=>setF({...f,count:e.target.value})}/></Fl>
      <Fl l="Salud"><select style={S.input} value={f.health} onChange={e=>setF({...f,health:e.target.value})}>{["Excelente","Bueno","Regular","Malo"].map(h=><option key={h}>{h}</option>)}</select></Fl>
      <Fl l="Notas"><input style={S.input} value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></Fl>
    </FormC>}
    {filtered.map(t=><div key={t.id} style={S.listItem}><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:20}}>{ic(t.type)}</span><span style={{fontWeight:600}}>{t.type}</span><span style={S.badge}>{t.count||1}</span></div><div style={{fontSize:11,color:P.mt}}>📍 {t.zone} · {t.health}{t.createdBy?` · 👤 ${t.createdBy}`:""}</div></div>{isA&&<button style={S.iconBtn} onClick={()=>rem("trees",t.id)}>🗑️</button>}</div>)}
    {filtered.length===0&&!show&&<p style={S.empty}>No hay árboles registrados.</p>}
  </div>);
}

// ═══════════════════════ EMPTY SPOTS ═══════════════════════
function EmptySpots({d,add,rem,cNames,zones,ic}){
  const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);
  const [f,setF]=useState({zone:zones[0]||"",count:1,plannedType:cNames[0]||"",priority:"Media",notes:""});
  const doAdd=async()=>{setSaving(true);const ok=await add("emptySpots",{...f,count:+f.count});if(ok)setShow(false);setSaving(false);};
  const fill=async(id)=>{const item=d.emptySpots.find(e=>e.id===id);if(item){const ok=await fbSet("emptySpots",id,{...item,filled:true,filledDate:td()});if(ok);}};
  const byZ={};zones.forEach(z=>byZ[z]=d.emptySpots.filter(e=>e.zone===z&&!e.filled));
  return(<div style={S.screen}><h2 style={S.screenTitle}>🕳️ Espacios Vacíos</h2><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShow(true)}>+ Registrar</button>
    {show&&<FormC title="Espacio vacío" onX={()=>setShow(false)} onS={doAdd} saving={saving}><Fl l="Zona"><select style={S.input} value={f.zone} onChange={e=>setF({...f,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></Fl><Fl l="Cantidad"><input style={S.input} type="number" min="1" value={f.count} onChange={e=>setF({...f,count:e.target.value})}/></Fl><Fl l="Plantar"><select style={S.input} value={f.plannedType} onChange={e=>setF({...f,plannedType:e.target.value})}>{cNames.map(t=><option key={t}>{t}</option>)}</select></Fl><Fl l="Prioridad"><select style={S.input} value={f.priority} onChange={e=>setF({...f,priority:e.target.value})}>{["Alta","Media","Baja"].map(p=><option key={p}>{p}</option>)}</select></Fl><Fl l="Notas"><input style={S.input} value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></Fl></FormC>}
    {zones.map(z=>{const sp=byZ[z];if(!sp||!sp.length)return null;return<div key={z} style={{marginBottom:12}}><div style={S.zoneH}>📍 {z} <span style={S.badge}>{sp.reduce((s,e)=>s+(e.count||1),0)}</span></div>{sp.map(s=><div key={s.id} style={S.listItem}><div style={{flex:1}}><div>{ic(s.plannedType)} {s.count} → {s.plannedType}</div><div style={{fontSize:11,color:P.mt}}>{s.priority}{s.notes?` · ${s.notes}`:""}</div></div><button style={{...S.miniBtn,background:"#2E7D32"}} onClick={()=>fill(s.id)}>✅</button><button style={S.iconBtn} onClick={()=>rem("emptySpots",s.id)}>🗑️</button></div>)}</div>;})}
  </div>);
}

// ═══════════════════════ COLLECTIONS ═══════════════════════
function Collections({d,add,rem,user,cNames,zones,ic}){
  const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);
  const [f,setF]=useState({date:td(),zone:zones[0]||"",type:cNames[0]||"",qty:"",unit:UNITS[0],notes:""});
  const [fz,setFz]=useState("");const [fd,setFd]=useState("");
  const doAdd=async()=>{const q=parseFloat(f.qty);if(!q||q<=0){return;}setSaving(true);const ok=await add("collections",{...f,qty:q,collector:user.name});if(ok){setShow(false);setF({...f,qty:"",notes:""});}setSaving(false);};
  let filtered=[...d.collections].sort((a,b)=>(b.date||"").localeCompare(a.date||""));if(fz)filtered=filtered.filter(c=>c.zone===fz);if(fd)filtered=filtered.filter(c=>c.date===fd);
  const todayC=d.collections.filter(c=>c.date===td());const byT={};todayC.forEach(c=>{byT[c.type]=(byT[c.type]||0)+(c.qty||0);});
  return(<div style={S.screen}><h2 style={S.screenTitle}>🧺 Recolección</h2>
    {Object.keys(byT).length>0&&<div style={{...S.card,borderLeft:"3px solid #29B6F6"}}><div style={{fontSize:13,fontWeight:600,color:"#29B6F6",marginBottom:6}}>Hoy</div>{Object.entries(byT).map(([t,q])=><div key={t} style={S.sRow}><span>{ic(t)} {t}</span><span style={{fontWeight:700}}>{fmt(q)}</span></div>)}</div>}
    <button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShow(true)}>+ Registrar recolección</button>
    {show&&<FormC title="Recolección" onX={()=>setShow(false)} onS={doAdd} saving={saving}>
      <Fl l="Fecha"><input style={S.input} type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/></Fl>
      <Fl l="Zona"><select style={S.input} value={f.zone} onChange={e=>setF({...f,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></Fl>
      <Fl l="Fruta"><select style={S.input} value={f.type} onChange={e=>setF({...f,type:e.target.value})}>{cNames.map(t=><option key={t}>{t}</option>)}</select></Fl>
      <div style={{display:"flex",gap:8}}><Fl l="Cantidad"><input style={S.input} type="number" min="1" value={f.qty} onChange={e=>setF({...f,qty:e.target.value})} placeholder="0"/></Fl><Fl l="Unidad"><select style={S.input} value={f.unit} onChange={e=>setF({...f,unit:e.target.value})}>{UNITS.map(u=><option key={u}>{u}</option>)}</select></Fl></div>
      <Fl l="Notas"><input style={S.input} value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></Fl>
    </FormC>}
    <div style={S.filterRow}><select style={S.select} value={fz} onChange={e=>setFz(e.target.value)}><option value="">Todas</option>{zones.map(z=><option key={z}>{z}</option>)}</select><input style={{...S.select,flex:1}} type="date" value={fd} onChange={e=>setFd(e.target.value)}/></div>
    {filtered.slice(0,50).map(c=><div key={c.id} style={S.listItem}><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:18}}>{ic(c.type)}</span><span style={{fontWeight:600}}>{fmt(c.qty)} {c.unit} {c.type}</span></div><div style={{fontSize:11,color:P.mt}}>📍 {c.zone} · 📅 {c.date} · 👤 {c.collector||c.createdBy||""}</div></div><button style={S.iconBtn} onClick={()=>rem("collections",c.id)}>🗑️</button></div>)}
    {filtered.length===0&&<p style={S.empty}>No hay recolecciones.</p>}
  </div>);
}

// ═══════════════════════ SALES ═══════════════════════
function Sales({d,add,rem,isA,cNames,ic}){
  const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);
  const [selM,setSelM]=useState(curM());const [selY,setSelY]=useState(curY());
  const [f,setF]=useState({date:td(),type:cNames[0]||"",qty:"",unit:UNITS[0],pricePerUnit:"",buyer:"",notes:"",isCredit:false,creditDays:"30"});
  const doAdd=async()=>{const q=parseFloat(f.qty),p=parseFloat(f.pricePerUnit);if(!q||q<=0)return;setSaving(true);
    let extra={isCredit:false};
    if(f.isCredit){const [yy,mm,dd]=f.date.split("-").map(Number);const due=new Date(yy,mm-1,dd);due.setDate(due.getDate()+(parseInt(f.creditDays)||30));extra={isCredit:true,creditDays:parseInt(f.creditDays)||30,dueDate:`${due.getFullYear()}-${String(due.getMonth()+1).padStart(2,"0")}-${String(due.getDate()).padStart(2,"0")}`,paid:false};}
    const ok=await add("sales",{...f,qty:q,pricePerUnit:p||0,total:q*(p||0),...extra});
    if(ok){setShow(false);setF({date:td(),type:cNames[0]||"",qty:"",unit:UNITS[0],pricePerUnit:"",buyer:"",notes:"",isCredit:false,creditDays:"30"});}setSaving(false);};
  const monthSales=d.sales.filter(s=>gm(s.date)===selM&&gy(s.date)===selY).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const mr=monthSales.reduce((s,x)=>s+(x.total||0),0);
  const credPend=monthSales.filter(s=>s.isCredit&&!s.paid).reduce((s,x)=>s+(x.total||0),0);
  return(<div style={S.screen}><h2 style={S.screenTitle}>💰 Ventas</h2>
    <MonthNav m={selM} y={selY} setM={setSelM} setY={setSelY}/>
    <div style={{display:"flex",gap:8}}>
      <div style={{...S.card,flex:1,borderLeft:"3px solid #FFB300"}}><div style={{fontSize:12,color:"#FFB300",fontWeight:600}}>Total {MO[selM]}</div><div style={{fontSize:22,fontWeight:700}}>{f$(mr)}</div></div>
      {credPend>0&&<div style={{...S.card,flex:1,borderLeft:"3px solid #FF8F00"}}><div style={{fontSize:12,color:"#FF8F00",fontWeight:600}}>💳 Por cobrar</div><div style={{fontSize:22,fontWeight:700,color:"#FF8F00"}}>{f$(credPend)}</div></div>}
    </div>
    <button style={{...S.addBtn,margin:"12px 0"}} onClick={()=>setShow(true)}>+ Venta</button>
    {show&&<FormC title="Venta" onX={()=>setShow(false)} onS={doAdd} saving={saving}><Fl l="Fecha"><input style={S.input} type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/></Fl><Fl l="Producto"><select style={S.input} value={f.type} onChange={e=>setF({...f,type:e.target.value})}>{cNames.map(t=><option key={t}>{t}</option>)}</select></Fl><div style={{display:"flex",gap:8}}><Fl l="Cantidad"><input style={S.input} type="number" value={f.qty} onChange={e=>setF({...f,qty:e.target.value})}/></Fl><Fl l="Unidad"><select style={S.input} value={f.unit} onChange={e=>setF({...f,unit:e.target.value})}>{UNITS.map(u=><option key={u}>{u}</option>)}</select></Fl></div><Fl l="Precio/unidad ($)"><input style={S.input} type="number" step="0.01" value={f.pricePerUnit} onChange={e=>setF({...f,pricePerUnit:e.target.value})}/></Fl>{f.qty>0&&f.pricePerUnit>0&&<div style={{fontSize:14,color:"#FFB300",fontWeight:600}}>Total: {f$(parseFloat(f.qty)*parseFloat(f.pricePerUnit))}</div>}<Fl l="Comprador"><input style={S.input} value={f.buyer} onChange={e=>setF({...f,buyer:e.target.value})}/></Fl>
      <div style={{display:"flex",alignItems:"center",gap:8,margin:"10px 0 4px",padding:"10px",background:"#142014",borderRadius:8,border:`1px solid ${P.bd}`}} onClick={()=>setF({...f,isCredit:!f.isCredit})}><div style={{width:22,height:22,borderRadius:5,border:`2px solid ${f.isCredit?"#FF8F00":P.bd}`,background:f.isCredit?"#FF8F00":"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,cursor:"pointer"}}>{f.isCredit?"✓":""}</div><span style={{fontSize:13,fontWeight:600,cursor:"pointer"}}>💳 Venta al crédito</span></div>
      {f.isCredit&&<Fl l="Días de crédito"><select style={S.input} value={f.creditDays} onChange={e=>setF({...f,creditDays:e.target.value})}>{["8","15","30","45","60","90"].map(dd=><option key={dd} value={dd}>{dd} días</option>)}</select></Fl>}
    </FormC>}
    {monthSales.map(s=><div key={s.id} style={{...S.listItem,...(s.isCredit&&!s.paid?{borderLeft:"3px solid #FF8F00"}:{})}}><div style={{flex:1}}><div>{ic(s.type)} {fmt(s.qty)} {s.unit} {s.type}{s.isCredit&&<span style={{fontSize:10,fontWeight:700,marginLeft:6,color:s.paid?"#4CAF50":"#FF8F00"}}>{s.paid?"✅ Cobrada":"💳 Crédito"}</span>}</div><div style={{fontSize:11,color:P.mt}}>📅 {s.date} · {f$(s.pricePerUnit)}/{s.unit}{s.buyer?` · ${s.buyer}`:""}{s.isCredit&&!s.paid&&s.dueDate?` · Vence ${s.dueDate}`:""}</div></div><div style={{fontWeight:700,color:"#FFB300",minWidth:65,textAlign:"right"}}>{f$(s.total)}</div>{isA&&<button style={S.iconBtn} onClick={()=>rem("sales",s.id)}>🗑️</button>}</div>)}
    {monthSales.length===0&&<p style={S.empty}>Sin ventas en {MOF[selM]} {selY}.</p>}</div>);
}

// ═══════════════════════ RECEIVABLES (Cuentas por Cobrar) ═══════════════════════
function Receivables({d,notify,ic}){
  const t=td();
  const pend=d.sales.filter(s=>s.isCredit&&!s.paid).sort((a,b)=>(a.dueDate||"").localeCompare(b.dueDate||""));
  const hist=d.sales.filter(s=>s.isCredit&&s.paid).sort((a,b)=>(b.paidDate||"").localeCompare(a.paidDate||"")).slice(0,20);
  const total=pend.reduce((s,x)=>s+(x.total||0),0);
  const overdue=pend.filter(s=>s.dueDate&&s.dueDate<t);
  const markPaid=async(s)=>{const ok=await fbSet("sales",s.id,{...s,paid:true,paidDate:td()});if(ok)notify("💵 Cobrado ✅");else notify("❌ Error");};
  const stat=(s)=>{if(!s.dueDate)return{c:"#78909C",l:"Sin fecha"};if(s.dueDate<t)return{c:"#E53935",l:"⚠️ VENCIDA"};if(s.dueDate===t)return{c:"#FF8F00",l:"⏰ Vence HOY"};return{c:"#4CAF50",l:`Vence ${s.dueDate}`};};
  return(<div style={S.screen}><h2 style={S.screenTitle}>💳 Cuentas por Cobrar</h2>
    <div style={{display:"flex",gap:8,marginBottom:12}}>
      <div style={{...S.card,flex:1,borderLeft:"3px solid #FF8F00"}}><div style={{fontSize:11,color:P.mt}}>Pendiente</div><div style={{fontSize:20,fontWeight:700,color:"#FF8F00"}}>{f$(total)}</div></div>
      <div style={{...S.card,flex:1,borderLeft:`3px solid ${overdue.length>0?"#E53935":"#4CAF50"}`}}><div style={{fontSize:11,color:P.mt}}>Vencidas</div><div style={{fontSize:20,fontWeight:700,color:overdue.length>0?"#E53935":"#4CAF50"}}>{overdue.length}</div></div>
    </div>
    {pend.map(s=>{const st=stat(s);return<div key={s.id} style={{...S.listItem,borderLeft:`3px solid ${st.c}`,flexDirection:"column",gap:6}}>
      <div style={{display:"flex",justifyContent:"space-between",width:"100%",alignItems:"center"}}><div><span style={{fontWeight:700}}>{s.buyer||"Sin nombre"}</span><span style={{fontSize:12,color:P.mt,marginLeft:6}}>{ic(s.type)} {fmt(s.qty)} {s.unit}</span></div><span style={{fontWeight:700,color:"#FFB300"}}>{f$(s.total)}</span></div>
      <div style={{display:"flex",justifyContent:"space-between",width:"100%",alignItems:"center"}}><span style={{fontSize:11,color:st.c,fontWeight:700}}>{st.l}</span><span style={{fontSize:11,color:P.mt}}>Venta: {s.date} · {s.creditDays} días</span></div>
      <button style={{...S.saveBtn,width:"100%",padding:10}} onClick={()=>markPaid(s)}>💵 Marcar como cobrada</button>
    </div>;})}
    {pend.length===0&&<p style={S.empty}>No hay cuentas pendientes de cobro 🎉</p>}
    {hist.length>0&&<><div style={{...S.zoneH,marginTop:16}}>✅ Cobradas recientemente</div>{hist.map(s=><div key={s.id} style={S.listItem}><div style={{flex:1}}><div style={{fontSize:13}}>{s.buyer||"—"} · {ic(s.type)} {s.type}</div><div style={{fontSize:11,color:P.mt}}>Cobrada: {s.paidDate}</div></div><span style={{fontWeight:700,color:"#4CAF50"}}>{f$(s.total)}</span></div>)}</>}
  </div>);
}

// ═══════════════════════ SHRINKAGE ═══════════════════════
function Shrinkage({d,ic}){const bt={};d.collections.forEach(c=>{if(!bt[c.type])bt[c.type]={c:0,s:0};bt[c.type].c+=c.qty;});d.sales.forEach(s=>{if(!bt[s.type])bt[s.type]={c:0,s:0};bt[s.type].s+=s.qty;});const rows=Object.entries(bt).map(([t,v])=>{const sh=v.c-v.s;const pct=v.c>0?(sh/v.c*100):0;return{t,...v,sh,pct};}).sort((a,b)=>b.pct-a.pct);const tc=rows.reduce((s,r)=>s+r.c,0);const ts=rows.reduce((s,r)=>s+r.s,0);const tp=tc>0?((tc-ts)/tc*100):0;
  return(<div style={S.screen}><h2 style={S.screenTitle}>📉 Merma</h2><div style={{...S.card,borderLeft:`3px solid ${tp>15?"#E53935":tp>5?"#FF8F00":"#4CAF50"}`}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontSize:12,color:P.mt}}>Merma</div><div style={{fontSize:28,fontWeight:700,color:tp>15?"#E53935":tp>5?"#FF8F00":"#4CAF50"}}>{tp.toFixed(1)}%</div></div><div style={{textAlign:"right",fontSize:12,color:P.mt}}><div>Rec: {fmt(tc)}</div><div>Vend: {fmt(ts)}</div></div></div></div>{rows.map(r=><div key={r.t} style={S.listItem}><div style={{flex:1}}><div>{ic(r.t)} {r.t}</div><div style={{fontSize:11,color:P.mt}}>R:{fmt(r.c)} V:{fmt(r.s)}</div><div style={{marginTop:4,height:6,borderRadius:3,background:"#1a2b1a",overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(100,r.c>0?(r.s/r.c*100):0)}%`,background:r.pct>15?"#E53935":r.pct>5?"#FF8F00":"#4CAF50",borderRadius:3}}/></div></div><div style={{fontWeight:700,color:r.pct>15?"#E53935":r.pct>5?"#FF8F00":"#4CAF50",minWidth:55,textAlign:"right"}}>{r.pct.toFixed(1)}%</div></div>)}{rows.length===0&&<p style={S.empty}>Sin datos.</p>}</div>);
}

// ═══════════════════════ NUTRITION/PESTS ═══════════════════════
function NutrPest({d,add,rem,tp,user,zones}){
  const isN=tp==="nutrition";const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);
  const [f,setF]=useState({date:td(),zone:zones[0]||"",product:"",method:"",cost:"",notes:""});
  const doAdd=async()=>{setSaving(true);const ok=await add(tp,{...f,cost:parseFloat(f.cost)||0});if(ok){setShow(false);setF({date:td(),zone:zones[0]||"",product:"",method:"",cost:"",notes:""});}setSaving(false);};
  const sorted=[...d[tp]].sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  return(<div style={S.screen}><h2 style={S.screenTitle}>{isN?"🧪 Nutrición":"🐛 Plagas"}</h2><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShow(true)}>+ Registrar</button>
    {show&&<FormC title={isN?"Aplicación":"Tratamiento"} onX={()=>setShow(false)} onS={doAdd} saving={saving}><Fl l="Fecha"><input style={S.input} type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/></Fl><Fl l="Zona"><select style={S.input} value={f.zone} onChange={e=>setF({...f,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></Fl><Fl l={isN?"Fertilizante":"Plaguicida"}><input style={S.input} value={f.product} onChange={e=>setF({...f,product:e.target.value})}/></Fl><Fl l="Método"><input style={S.input} value={f.method} onChange={e=>setF({...f,method:e.target.value})}/></Fl><Fl l="Costo ($)"><input style={S.input} type="number" step="0.01" value={f.cost} onChange={e=>setF({...f,cost:e.target.value})}/></Fl><Fl l="Notas"><input style={S.input} value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></Fl></FormC>}
    {sorted.slice(0,50).map(x=><div key={x.id} style={S.listItem}><div style={{flex:1}}><div style={{fontWeight:600}}>{x.product||"—"}</div><div style={{fontSize:11,color:P.mt}}>📍 {x.zone} · 📅 {x.date}{x.cost?` · ${f$(x.cost)}`:""} · 👤 {x.createdBy||""}</div></div><button style={S.iconBtn} onClick={()=>rem(tp,x.id)}>🗑️</button></div>)}{sorted.length===0&&<p style={S.empty}>Sin registros.</p>}</div>);
}

// ═══════════════════════ EXPENSES ═══════════════════════
function Expenses({d,add,rem,isA,zones}){
  const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);
  const [f,setF]=useState({date:td(),category:ECATS[0],description:"",amount:"",zone:""});
  const doAdd=async()=>{const a=parseFloat(f.amount);if(!a||a<=0)return;setSaving(true);const ok=await add("expenses",{...f,amount:a});if(ok){setShow(false);setF({...f,description:"",amount:""});}setSaving(false);};
  const [selM,setSelM]=useState(curM());const [selY,setSelY]=useState(curY());
  const monthExp=d.expenses.filter(e=>gm(e.date)===selM&&gy(e.date)===selY).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const mt=monthExp.reduce((s,x)=>s+(x.amount||0),0);const mr=d.sales.filter(s=>gm(s.date)===selM&&gy(s.date)===selY).reduce((s,x)=>s+(x.total||0),0);
  return(<div style={S.screen}><h2 style={S.screenTitle}>📊 Gastos</h2>
    <MonthNav m={selM} y={selY} setM={setSelM} setY={setSelY}/>
    <div style={{display:"flex",gap:8,marginBottom:12}}><div style={{...S.card,flex:1,borderLeft:"3px solid #78909C"}}><div style={{fontSize:11,color:P.mt}}>Gastos {MO[selM]}</div><div style={{fontSize:20,fontWeight:700,color:"#E53935"}}>{f$(mt)}</div></div><div style={{...S.card,flex:1,borderLeft:`3px solid ${mr-mt>=0?"#4CAF50":"#E53935"}`}}><div style={{fontSize:11,color:P.mt}}>Utilidad {MO[selM]}</div><div style={{fontSize:20,fontWeight:700,color:mr-mt>=0?"#4CAF50":"#E53935"}}>{f$(mr-mt)}</div></div></div>
    {isA&&<><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShow(true)}>+ Gasto</button>{show&&<FormC title="Gasto" onX={()=>setShow(false)} onS={doAdd} saving={saving}><Fl l="Fecha"><input style={S.input} type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/></Fl><Fl l="Categoría"><select style={S.input} value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{ECATS.map(c=><option key={c}>{c}</option>)}</select></Fl><Fl l="Zona"><select style={S.input} value={f.zone} onChange={e=>setF({...f,zone:e.target.value})}><option value="">Toda la finca</option>{zones.map(z=><option key={z}>{z}</option>)}</select></Fl><Fl l="Descripción"><input style={S.input} value={f.description} onChange={e=>setF({...f,description:e.target.value})}/></Fl><Fl l="Monto ($)"><input style={S.input} type="number" step="0.01" value={f.amount} onChange={e=>setF({...f,amount:e.target.value})}/></Fl></FormC>}</>}
    {monthExp.map(e=><div key={e.id} style={S.listItem}><div style={{flex:1}}><div style={{fontWeight:600}}>{e.description||e.category}</div><div style={{fontSize:11,color:P.mt}}>📅 {e.date} · {e.category}</div></div><div style={{fontWeight:700,color:"#E53935",minWidth:60,textAlign:"right"}}>{f$(e.amount)}</div>{isA&&<button style={S.iconBtn} onClick={()=>rem("expenses",e.id)}>🗑️</button>}</div>)}
    {monthExp.length===0&&<p style={S.empty}>Sin gastos en {MOF[selM]} {selY}.</p>}</div>);
}

// ═══════════════════════ MARKET PRICES ═══════════════════════
function MktPrices({d,add,rem,isA,cNames,ic}){
  const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);const [tab,setTab]=useState("analysis");
  const [f,setF]=useState({date:td(),type:cNames[0]||"",myPrice:"",superPrice:"",clientCost:"",unit:UNITS[0],source:""});
  const doAdd=async()=>{const sp=parseFloat(f.superPrice);if(!sp||sp<=0)return;setSaving(true);const ok=await add("marketPrices",{...f,myPrice:parseFloat(f.myPrice)||0,superPrice:sp,clientCost:parseFloat(f.clientCost)||0});if(ok){setShow(false);setF({...f,myPrice:"",superPrice:"",clientCost:""});}setSaving(false);};
  // normalize old entries (marketPrice → superPrice)
  const norm=d.marketPrices.map(p=>({...p,superPrice:p.superPrice??p.marketPrice??0,myPrice:p.myPrice??0,clientCost:p.clientCost??0}));
  const sorted=[...norm].sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  // group by product, chronological
  const byProd={};[...norm].sort((a,b)=>(a.date||"").localeCompare(b.date||"")).forEach(p=>{if(!byProd[p.type])byProd[p.type]=[];byProd[p.type].push(p);});
  // avg sale price from actual sales (last 90 days approx: last 20 sales per product)
  const avgS={};[...d.sales].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).forEach(s=>{if(!avgS[s.type])avgS[s.type]={t:0,q:0,n:0};if(avgS[s.type].n<20){avgS[s.type].t+=s.total||0;avgS[s.type].q+=s.qty||0;avgS[s.type].n++;}});
  const trend=(arr,field)=>{const vals=arr.filter(p=>p[field]>0);if(vals.length<2)return{s:"→",c:P.mt};const last=vals[vals.length-1][field];const prev=vals[vals.length-2][field];if(last>prev)return{s:"↑",c:"#4CAF50",pct:((last-prev)/prev*100)};if(last<prev)return{s:"↓",c:"#E53935",pct:((last-prev)/prev*100)};return{s:"→",c:P.mt,pct:0};};
  const analysis=Object.keys(byProd).map(type=>{
    const hist=byProd[type];const last=hist[hist.length-1];
    const sup=last.superPrice||0;const cc=[...hist].reverse().find(p=>p.clientCost>0)?.clientCost||0;
    const myAvg=avgS[type]&&avgS[type].q>0?avgS[type].t/avgS[type].q:(last.myPrice||0);
    const tSup=trend(hist,"superPrice");const tCC=trend(hist,"clientCost");
    // suggested price: floor = client cost (what they already pay), ceiling = 90% of supermarket
    let sugMin=0,sugMax=0,sug=0;
    if(sup>0){sugMax=sup*0.9;sugMin=cc>0?cc:sup*0.6;if(sugMin>sugMax)sugMin=sugMax*0.85;sug=(sugMin+sugMax)/2;}
    const room=myAvg>0&&sug>0?((sug-myAvg)/myAvg*100):0;
    return{type,unit:last.unit,sup,cc,myAvg,tSup,tCC,sugMin,sugMax,sug,room,vsSuper:sup>0&&myAvg>0?((myAvg-sup)/sup*100):0};
  });
  return(<div style={S.screen}><h2 style={S.screenTitle}>📈 Precios Mercado</h2>
    <div style={{display:"flex",gap:6,marginBottom:12}}><button style={{...S.pill,background:tab==="analysis"?"#26A69A":"#2E4A2E"}} onClick={()=>setTab("analysis")}>🎯 Análisis</button><button style={{...S.pill,background:tab==="list"?"#26A69A":"#2E4A2E"}} onClick={()=>setTab("list")}>📋 Registros</button></div>
    {isA&&<><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShow(true)}>+ Registro semanal</button>
    {show&&<FormC title="Registro de precios" onX={()=>setShow(false)} onS={doAdd} saving={saving}>
      <Fl l="Fecha"><input style={S.input} type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/></Fl>
      <Fl l="Producto"><select style={S.input} value={f.type} onChange={e=>setF({...f,type:e.target.value})}>{cNames.map(t=><option key={t}>{t}</option>)}</select></Fl>
      <div style={{display:"flex",gap:8}}><Fl l="Mi precio ($)"><input style={S.input} type="number" step="0.01" value={f.myPrice} onChange={e=>setF({...f,myPrice:e.target.value})}/></Fl><Fl l="Unidad"><select style={S.input} value={f.unit} onChange={e=>setF({...f,unit:e.target.value})}>{UNITS.map(u=><option key={u}>{u}</option>)}</select></Fl></div>
      <Fl l="Precio supermercado ($)"><input style={S.input} type="number" step="0.01" value={f.superPrice} onChange={e=>setF({...f,superPrice:e.target.value})}/></Fl>
      <Fl l="Costo unitario cliente ($) — opcional"><input style={S.input} type="number" step="0.01" value={f.clientCost} onChange={e=>setF({...f,clientCost:e.target.value})} placeholder="De su orden de compra"/></Fl>
      {f.myPrice>0&&f.superPrice>0&&<div style={{fontSize:13,color:"#26A69A",fontWeight:600}}>Variación vs súper: {(((parseFloat(f.myPrice)-parseFloat(f.superPrice))/parseFloat(f.superPrice))*100).toFixed(1)}%</div>}
      <Fl l="Fuente"><input style={S.input} value={f.source} onChange={e=>setF({...f,source:e.target.value})} placeholder="Súper Selectos, PriceSmart..."/></Fl>
    </FormC>}</>}
    {tab==="analysis"&&<>
      {analysis.length===0&&<p style={S.empty}>Registrá precios semanales para ver el análisis.</p>}
      {analysis.map(a=><div key={a.type} style={{...S.card,borderLeft:"3px solid #26A69A",marginBottom:10}}>
        <div style={{fontWeight:700,fontSize:15,marginBottom:8}}>{ic(a.type)} {a.type}</div>
        <div style={S.sRow}><span style={{color:P.mt}}>🏪 Súper {a.tSup.s&&<span style={{color:a.tSup.c,fontWeight:700}}>{a.tSup.s}{a.tSup.pct?` ${Math.abs(a.tSup.pct).toFixed(1)}%`:""}</span>}</span><span style={{fontWeight:700}}>{f$(a.sup)}/{a.unit}</span></div>
        {a.cc>0&&<div style={S.sRow}><span style={{color:P.mt}}>🤝 Costo cliente {a.tCC.s&&<span style={{color:a.tCC.c,fontWeight:700}}>{a.tCC.s}</span>}</span><span style={{fontWeight:700}}>{f$(a.cc)}/{a.unit}</span></div>}
        <div style={S.sRow}><span style={{color:P.mt}}>💰 Tu precio prom. (ventas)</span><span style={{fontWeight:700}}>{f$(a.myAvg)}/{a.unit}</span></div>
        <div style={S.sRow}><span style={{color:P.mt}}>vs Súper</span><span style={{fontWeight:700,color:a.vsSuper<=0?"#4CAF50":"#FF8F00"}}>{a.vsSuper>=0?"+":""}{a.vsSuper.toFixed(1)}%</span></div>
        {a.sug>0&&<div style={{marginTop:8,padding:10,background:"#142014",borderRadius:8,border:"1px solid #26A69A"}}>
          <div style={{fontSize:11,color:"#26A69A",fontWeight:700,marginBottom:2}}>🎯 PRECIO SUGERIDO</div>
          <div style={{fontSize:20,fontWeight:800}}>{f$(a.sug)}<span style={{fontSize:12,fontWeight:400,color:P.mt}}>/{a.unit}</span></div>
          <div style={{fontSize:11,color:P.mt}}>Rango: {f$(a.sugMin)} – {f$(a.sugMax)}</div>
          {Math.abs(a.room)>2&&<div style={{fontSize:12,fontWeight:600,marginTop:4,color:a.room>0?"#4CAF50":"#FF8F00"}}>{a.room>0?`⬆️ Podrías subir ~${a.room.toFixed(0)}% tu precio`:`⬇️ Tu precio está ${Math.abs(a.room).toFixed(0)}% sobre el sugerido`}</div>}
        </div>}
      </div>)}
      <div style={{...S.card,borderLeft:"3px solid #78909C"}}><div style={{fontSize:11,color:P.mt}}>💡 El precio sugerido usa el costo promedio de tu cliente como piso (lo que ya paga) y el 90% del precio de súper como techo (para seguir siendo competitivo). El punto medio maximiza margen sin perder competitividad.</div></div>
    </>}
    {tab==="list"&&<>
      {sorted.map(p=><div key={p.id} style={S.listItem}><div style={{flex:1}}><div>{ic(p.type)} {p.type}</div><div style={{fontSize:11,color:P.mt}}>{p.date} · Mío:{f$(p.myPrice)} · Súper:{f$(p.superPrice)}{p.clientCost>0?` · Cliente:${f$(p.clientCost)}`:""}{p.source?` · ${p.source}`:""}</div></div>{p.myPrice>0&&p.superPrice>0&&<span style={{fontWeight:700,fontSize:12,color:p.myPrice<=p.superPrice?"#4CAF50":"#FF8F00"}}>{(((p.myPrice-p.superPrice)/p.superPrice)*100).toFixed(1)}%</span>}{isA&&<button style={S.iconBtn} onClick={()=>rem("marketPrices",p.id)}>🗑️</button>}</div>)}
      {sorted.length===0&&<p style={S.empty}>Sin registros.</p>}
    </>}
  </div>);
}

// ═══════════════════════ PRODUCTIVITY ═══════════════════════
function Productivity({d,zones,ic}){const tz={};zones.forEach(z=>{tz[z]={};d.trees.filter(t=>t.zone===z).forEach(t=>{tz[z][t.type]=(tz[z][t.type]||0)+(t.count||1);});});const cz={};d.collections.forEach(c=>{const k=`${c.zone}|${c.type}`;cz[k]=(cz[k]||0)+c.qty;});
  return(<div style={S.screen}><h2 style={S.screenTitle}>🎯 Productividad</h2>{zones.map(z=>{const types=Object.keys(tz[z]);if(!types.length)return<div key={z} style={{marginBottom:12}}><div style={S.zoneH}>📍 {z}</div><p style={{fontSize:12,color:P.mt}}>Sin árboles</p></div>;return<div key={z} style={{marginBottom:12}}><div style={S.zoneH}>📍 {z}</div>{types.sort().map(type=>{const trees=tz[z][type];const col=cz[`${z}|${type}`]||0;return<div key={type} style={{...S.listItem,flexDirection:"column",gap:4}}><div style={{display:"flex",justifyContent:"space-between",width:"100%"}}><span>{ic(type)} {type}</span><span style={S.badge}>{trees}</span></div><div style={{display:"flex",justifyContent:"space-between",width:"100%",fontSize:12,color:P.mt}}><span>Rec: {fmt(col)}</span><span style={{color:P.al,fontWeight:600}}>~{(trees>0?col/trees:0).toFixed(1)}/árbol</span></div></div>;})}</div>})}</div>);
}

// ═══════════════════════ SEASONALITY ═══════════════════════
function Season({d,crops,ic}){
  const [view,setView]=useState("calendar");const cm=curM();
  const tc={};d.trees.forEach(t=>{tc[t.type]=(tc[t.type]||0)+(t.count||1);});
  const ft=crops.filter(c=>c.season&&c.season.some(v=>v>0));
  return(<div style={S.screen}><h2 style={S.screenTitle}>📅 Estacionalidad</h2>
    <div style={{display:"flex",gap:6,marginBottom:12}}><button style={{...S.pill,background:view==="calendar"?"#4CAF50":"#2E4A2E"}} onClick={()=>setView("calendar")}>📅 Calendario</button><button style={{...S.pill,background:view==="forecast"?"#4CAF50":"#2E4A2E"}} onClick={()=>setView("forecast")}>📊 Pronóstico</button></div>
    {view==="calendar"&&<>
      <div style={{display:"flex",gap:10,marginBottom:10,flexWrap:"wrap"}}>{[0,1,2,3].map(l=><div key={l} style={{display:"flex",alignItems:"center",gap:4,fontSize:11}}><div style={{width:14,height:14,borderRadius:3,background:SC[l]}}/><span style={{color:P.mt}}>{l===0?"—":SL[l]}</span></div>)}</div>
      <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",marginBottom:16}}>
        <table style={{borderCollapse:"collapse",width:"100%",minWidth:520,fontSize:11}}>
          <thead><tr><th style={{...S.th,minWidth:110,textAlign:"left",position:"sticky",left:0,background:P.bg,zIndex:2}}>Cultivo</th>{MO.map((m,i)=><th key={m} style={{...S.th,background:i===cm?"#2E7D32":"transparent",color:i===cm?"#fff":P.mt}}>{m}</th>)}</tr></thead>
          <tbody>{ft.map(c=><tr key={c.name}><td style={{...S.td,fontWeight:600,position:"sticky",left:0,background:P.cd,zIndex:1,whiteSpace:"nowrap"}}>{c.icon} {c.name}{tc[c.name]?<span style={{fontSize:9,color:P.mt,marginLeft:3}}>({tc[c.name]})</span>:null}</td>{c.season.map((v,i)=><td key={i} style={{...S.td,textAlign:"center",background:i===cm?SB[v]:"transparent"}}><div style={{width:24,height:24,borderRadius:4,background:SC[v],display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:v===0?"#5a7a5a":"#fff"}}>{v===0?"—":v}</div></td>)}</tr>)}</tbody>
        </table>
      </div>
      <div style={{...S.card,borderLeft:"3px solid #7E57C2"}}><div style={{fontSize:14,fontWeight:700,color:"#7E57C2",marginBottom:10}}>🗓️ Próximos 4 meses</div>{[0,1,2,3].map(off=>{const mi=(cm+off)%12;const high=ft.filter(c=>c.season[mi]>=2);return<div key={off} style={{marginBottom:10,paddingBottom:8,borderBottom:off<3?`1px solid ${P.bd}`:"none"}}><div style={{fontSize:13,fontWeight:700,color:off===0?"#4CAF50":"#E8F5E9",marginBottom:4}}>{MOF[mi]}{off===0?" (actual)":""}</div>{high.length>0?<div style={{display:"flex",flexWrap:"wrap",gap:4}}>{high.map(c=><span key={c.name} style={{background:SB[c.season[mi]],border:`1px solid ${P.bd}`,borderRadius:6,padding:"2px 8px",fontSize:11}}>{c.icon} {c.name} <span style={{color:SC[c.season[mi]]}}>{SL[c.season[mi]]}</span>{tc[c.name]?` (${tc[c.name]})`:""}</span>)}</div>:<span style={{fontSize:11,color:P.mt}}>Sin producción media/alta</span>}</div>})}</div>
    </>}
    {view==="forecast"&&<>
      <div style={{...S.card,borderLeft:"3px solid #FFB300",marginBottom:10}}><div style={{fontSize:13,fontWeight:700,color:"#FFB300"}}>📊 Pronóstico</div><p style={{fontSize:11,color:P.mt,margin:"4px 0 0"}}>Producción esperada por cultivo según estacionalidad × árboles registrados.</p></div>
      {ft.filter(c=>tc[c.name]>0).map(c=>{const maxV=Math.max(...c.season);return<div key={c.name} style={{...S.card,marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontWeight:700}}>{c.icon} {c.name}</span><span style={{fontSize:12,color:P.mt}}>{tc[c.name]} árboles</span></div><div style={{display:"flex",gap:2,alignItems:"end",height:50}}>{c.season.map((v,i)=>{const h=maxV>0?(v/maxV*100):0;return<div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}><div style={{width:"100%",height:Math.max(h*0.4,2),background:SC[v],borderRadius:"3px 3px 0 0",border:i===cm?"2px solid #fff":"none"}}/><span style={{fontSize:8,color:i===cm?"#fff":P.mt,fontWeight:i===cm?700:400}}>{MO[i]}</span></div>;})}</div></div>;})}
    </>}
  </div>);
}

// ═══════════════════════ TASKS ═══════════════════════
function TasksMod({d,add,rem,user,isA,zones,ttypes,cNames,ic}){
  const [show,setShow]=useState(false);const [tab,setTab]=useState("pending");const [saving,setSaving]=useState(false);
  const [users,setUsers]=useState([]);
  const [f,setF]=useState({type:ttypes[0]||"",zone:zones[0]||"",assignedTo:user.name,date:td(),recurrence:"none",crop:"",notes:"",priority:"Normal"});
  useEffect(()=>{const u=onSnapshot(collection(db,"users"),(snap)=>{const i=[];snap.forEach(d=>i.push(d.data()));setUsers(i);});return u;},[]);
  const doAdd=async()=>{if(!f.type||!f.assignedTo)return;setSaving(true);const ok=await add("tasks",{...f,status:"pending"});if(ok){if(f.recurrence!=="none"){const [yy,mm,dd]=f.date.split("-").map(Number);const next=new Date(yy,mm-1,dd);if(f.recurrence==="weekly")next.setDate(next.getDate()+7);else if(f.recurrence==="biweekly")next.setDate(next.getDate()+14);else if(f.recurrence==="monthly")next.setMonth(next.getMonth()+1);const nd=`${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,"0")}-${String(next.getDate()).padStart(2,"0")}`;await add("tasks",{...f,status:"pending",date:nd});}setShow(false);}setSaving(false);};
  const markDone=async(t)=>{await fbSet("tasks",t.id,{...t,status:"done",doneBy:user.name,doneAt:td()});};
  const resch=async(t,nd)=>{await fbSet("tasks",t.id,{...t,date:nd,rescheduledBy:user.name});};
  const all=[...d.tasks].sort((a,b)=>(a.date||"").localeCompare(b.date||""));
  const pending=all.filter(t=>t.status!=="done");const done=all.filter(t=>t.status==="done");
  const mine=pending.filter(t=>t.assignedTo===user.name||t.assignedTo==="Todos");
  const shown=tab==="pending"?(isA?pending:mine):done;
  return(<div style={S.screen}><h2 style={S.screenTitle}>📋 Tareas</h2>
    <div style={{display:"flex",gap:6,marginBottom:12}}><button style={{...S.pill,background:tab==="pending"?"#4CAF50":"#2E4A2E"}} onClick={()=>setTab("pending")}>Pendientes ({isA?pending.length:mine.length})</button><button style={{...S.pill,background:tab==="done"?"#4CAF50":"#2E4A2E"}} onClick={()=>setTab("done")}>Hechas ({done.length})</button></div>
    <button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShow(true)}>+ Nueva tarea</button>
    {show&&<FormC title="Tarea" onX={()=>setShow(false)} onS={doAdd} saving={saving}>
      <Fl l="Tipo"><select style={S.input} value={f.type} onChange={e=>setF({...f,type:e.target.value})}>{ttypes.map(t=><option key={t}>{t}</option>)}</select></Fl>
      <Fl l="Zona"><select style={S.input} value={f.zone} onChange={e=>setF({...f,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></Fl>
      {f.type==="Recolección"&&<Fl l="Cultivo"><select style={S.input} value={f.crop} onChange={e=>setF({...f,crop:e.target.value})}><option value="">—</option>{cNames.map(c=><option key={c}>{c}</option>)}</select></Fl>}
      <Fl l="Asignar a"><select style={S.input} value={f.assignedTo} onChange={e=>setF({...f,assignedTo:e.target.value})}><option value="Todos">Todos</option>{users.map(u=><option key={u.name} value={u.name}>{u.name}</option>)}</select></Fl>
      <Fl l="Fecha"><input style={S.input} type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})}/></Fl>
      <Fl l="Recurrencia"><select style={S.input} value={f.recurrence} onChange={e=>setF({...f,recurrence:e.target.value})}><option value="none">Una vez</option><option value="weekly">Semanal</option><option value="biweekly">Quincenal</option><option value="monthly">Mensual</option></select></Fl>
      <Fl l="Prioridad"><select style={S.input} value={f.priority} onChange={e=>setF({...f,priority:e.target.value})}>{["Alta","Normal","Baja"].map(p=><option key={p}>{p}</option>)}</select></Fl>
      <Fl l="Notas"><input style={S.input} value={f.notes} onChange={e=>setF({...f,notes:e.target.value})}/></Fl>
    </FormC>}
    {shown.map(t=><TCard key={t.id} t={t} ic={ic} onDone={()=>markDone(t)} onResch={(d2)=>resch(t,d2)} onDel={()=>rem("tasks",t.id)} isA={isA} user={user} isDone={tab==="done"}/>)}
    {shown.length===0&&<p style={S.empty}>{tab==="pending"?"Sin pendientes 🎉":"Sin completadas"}</p>}
  </div>);
}
function TCard({t,ic,onDone,onResch,onDel,isA,user,isDone}){
  const [sr,setSr]=useState(false);const [nd,setNd]=useState(t.date);
  const over=!isDone&&t.date<td();const today2=t.date===td();
  const can=t.assignedTo===user.name||t.assignedTo==="Todos"||isA;
  return(<div style={{...S.listItem,flexDirection:"column",gap:6,borderLeft:`3px solid ${isDone?"#4CAF50":over?"#E53935":today2?"#FFB300":"#2E4A2E"}`}}>
    <div style={{display:"flex",justifyContent:"space-between",width:"100%",alignItems:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:11,fontWeight:700,color:t.priority==="Alta"?"#E53935":t.priority==="Baja"?"#29B6F6":"#FFB300"}}>{t.priority==="Alta"?"🔴":t.priority==="Baja"?"🔵":"🟡"}</span><span style={{fontWeight:700}}>{t.type}</span>{t.crop&&<span style={{fontSize:12,color:P.mt}}>{ic(t.crop)}</span>}</div>
      {isA&&<button style={S.iconBtn} onClick={onDel}>🗑️</button>}
    </div>
    <div style={{fontSize:12,color:P.mt,width:"100%"}}>📍 {t.zone} · 👤 {t.assignedTo} · 📅 {t.date}{t.recurrence&&t.recurrence!=="none"?` · 🔄 ${t.recurrence}`:""}{t.notes?` · ${t.notes}`:""}</div>
    {isDone&&<div style={{fontSize:11,color:"#4CAF50",width:"100%"}}>✅ {t.doneBy} — {t.doneAt}</div>}
    {!isDone&&can&&<div style={{display:"flex",gap:6,width:"100%"}}><button style={{...S.saveBtn,flex:1,padding:8,fontSize:12}} onClick={onDone}>✅ Completar</button><button style={{...S.cancelBtn,flex:1,padding:8,fontSize:12}} onClick={()=>setSr(!sr)}>📅 Reprogramar</button></div>}
    {sr&&<div style={{display:"flex",gap:6,width:"100%"}}><input style={{...S.input,flex:1}} type="date" value={nd} onChange={e=>setNd(e.target.value)}/><button style={{...S.saveBtn,padding:"8px 12px",fontSize:12}} onClick={()=>{onResch(nd);setSr(false);}}>OK</button></div>}
  </div>);
}

// ═══════════════════════ HISTORY & TRACEABILITY ═══════════════════════
function History({d,ic,zones,farm}){
  const [view,setView]=useState("table");const [fZone,setFZone]=useState("");const [fType,setFType]=useState("");const [fFrom,setFFrom]=useState("");const [fTo,setFTo]=useState("");
  // Consolidate all activities
  const all=[];
  d.collections.forEach(c=>all.push({...c,module:"Recolección",icon:"🧺",detail:`${fmt(c.qty)} ${c.unit} ${c.type}`}));
  d.sales.forEach(s=>all.push({...s,module:"Venta",icon:"💰",detail:`${fmt(s.qty)} ${s.unit} ${s.type} — ${f$(s.total)}`}));
  d.nutrition.forEach(n=>all.push({...n,module:"Nutrición",icon:"🧪",detail:`${n.product} — ${n.method}`}));
  d.pests.forEach(p=>all.push({...p,module:"Plagas",icon:"🐛",detail:`${p.product} — ${p.method}`}));
  d.expenses.forEach(e=>all.push({...e,module:"Gasto",icon:"📊",detail:`${e.description||e.category} — ${f$(e.amount)}`}));
  d.tasks.filter(t=>t.status==="done").forEach(t=>all.push({...t,module:"Tarea",icon:"📋",detail:`${t.type} — ${t.zone}`,date:t.doneAt||t.date}));

  let filtered=all.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  if(fZone)filtered=filtered.filter(r=>r.zone===fZone);
  if(fType)filtered=filtered.filter(r=>r.module===fType);
  if(fFrom)filtered=filtered.filter(r=>r.date>=fFrom);
  if(fTo)filtered=filtered.filter(r=>r.date<=fTo);

  const exportPDF=()=>{
    const w=window.open("","_blank");
    const rows=filtered.slice(0,200).map(r=>`<tr><td>${r.date||""}</td><td>${r.module}</td><td>${r.zone||""}</td><td>${r.detail||""}</td><td>${r.createdBy||""}</td></tr>`).join("");
    w.document.write(`<!DOCTYPE html><html><head><title>Historial - ${farm.name||"Finca"}</title><style>body{font-family:Arial;padding:20px}h1{color:#2E7D32}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #ccc;padding:8px;text-align:left;font-size:12px}th{background:#2E7D32;color:#fff}.info{color:#666;font-size:12px;margin:4px 0}</style></head><body><h1>📜 ${farm.name||"Finca"} — Historial de Actividades</h1><p class="info">${farm.location||""} ${farm.manzanas?`· ${farm.manzanas} Mz`:""}</p><p class="info">Generado: ${new Date().toLocaleDateString("es-SV")} · Registros: ${filtered.length}${fFrom?` · Desde: ${fFrom}`:""}${fTo?` · Hasta: ${fTo}`:""}</p><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Zona</th><th>Detalle</th><th>Registró</th></tr></thead><tbody>${rows}</tbody></table><script>setTimeout(()=>window.print(),500)</script></body></html>`);
    w.document.close();
  };

  const modules=["Recolección","Venta","Nutrición","Plagas","Gasto","Tarea"];

  return(<div style={S.screen}><h2 style={S.screenTitle}>📜 Historial y Trazabilidad</h2>
    <div style={{display:"flex",gap:6,marginBottom:8}}>
      <button style={{...S.pill,background:view==="table"?"#4CAF50":"#2E4A2E"}} onClick={()=>setView("table")}>📋 Tabla</button>
      <button style={{...S.pill,background:view==="timeline"?"#4CAF50":"#2E4A2E"}} onClick={()=>setView("timeline")}>📅 Timeline</button>
      <button style={{...S.pill,background:"#1565C0"}} onClick={exportPDF}>📄 PDF</button>
    </div>
    <div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap"}}>
      <select style={{...S.select,flex:"1 0 45%"}} value={fZone} onChange={e=>setFZone(e.target.value)}><option value="">Todas zonas</option>{zones.map(z=><option key={z}>{z}</option>)}</select>
      <select style={{...S.select,flex:"1 0 45%"}} value={fType} onChange={e=>setFType(e.target.value)}><option value="">Todos tipos</option>{modules.map(m=><option key={m}>{m}</option>)}</select>
      <input style={{...S.select,flex:"1 0 45%"}} type="date" value={fFrom} onChange={e=>setFFrom(e.target.value)} placeholder="Desde"/>
      <input style={{...S.select,flex:"1 0 45%"}} type="date" value={fTo} onChange={e=>setFTo(e.target.value)} placeholder="Hasta"/>
    </div>
    <div style={{fontSize:12,color:P.mt,marginBottom:8}}>{filtered.length} registros</div>

    {view==="table"&&filtered.slice(0,100).map((r,i)=><div key={i} style={S.listItem}><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:6}}><span>{r.icon}</span><span style={{fontWeight:600,fontSize:12}}>{r.module}</span>{r.zone&&<span style={{fontSize:10,color:P.mt}}>📍{r.zone}</span>}</div><div style={{fontSize:11,color:P.mt}}>{r.detail}</div><div style={{fontSize:10,color:P.mt}}>📅 {r.date} · 👤 {r.createdBy||""}</div></div></div>)}

    {view==="timeline"&&<div style={{borderLeft:`2px solid ${P.bd}`,marginLeft:12,paddingLeft:16}}>
      {filtered.slice(0,100).map((r,i)=>{const prevDate=i>0?filtered[i-1].date:"";const showDate=r.date!==prevDate;return<div key={i} style={{marginBottom:8,position:"relative"}}>
        <div style={{position:"absolute",left:-22,top:4,width:12,height:12,borderRadius:"50%",background:r.module==="Recolección"?"#29B6F6":r.module==="Venta"?"#FFB300":r.module==="Nutrición"?"#AB47BC":r.module==="Plagas"?"#FF7043":"#78909C"}}/>
        {showDate&&<div style={{fontSize:12,fontWeight:700,color:P.al,marginBottom:4}}>{r.date}</div>}
        <div style={{fontSize:12}}><span>{r.icon}</span> <span style={{fontWeight:600}}>{r.module}</span>{r.zone?` · 📍 ${r.zone}`:""}</div>
        <div style={{fontSize:11,color:P.mt}}>{r.detail} · 👤 {r.createdBy||""}</div>
      </div>;})}
    </div>}
    {filtered.length===0&&<p style={S.empty}>Sin actividades registradas.</p>}
  </div>);
}

// ═══════════════════════ DASHBOARD ═══════════════════════
function Dash({d,crops,ic}){
  const [tab,setTab]=useState("month");
  const [selM,setSelM]=useState(curM());const [selY,setSelY]=useState(curY());
  const calcM=(m,y)=>{
    const isM=(dt)=>gm(dt)===m&&gy(dt)===y;
    const mS=d.sales.filter(s=>isM(s.date));const rev=mS.reduce((s,x)=>s+(x.total||0),0);
    const exp=d.expenses.filter(e=>isM(e.date)).reduce((s,x)=>s+(x.amount||0),0);
    const nc=d.nutrition.filter(v=>isM(v.date)).reduce((s,x)=>s+(x.cost||0),0);
    const pc=d.pests.filter(v=>isM(v.date)).reduce((s,x)=>s+(x.cost||0),0);
    const colT=d.collections.filter(c=>isM(c.date)).reduce((s,c)=>s+(c.qty||0),0);
    const soldT=mS.reduce((s,x)=>s+(x.qty||0),0);
    return{rev,exp,nc,pc,profit:rev-(exp+nc+pc),colT,soldT,sp:colT>0?((colT-soldT)/colT*100):0};
  };
  const m=calcM(selM,selY);
  const yearRows=MO.map((_,mi)=>({mi,...calcM(mi,selY)}));
  const yT=yearRows.reduce((acc,r)=>({rev:acc.rev+r.rev,exp:acc.exp+r.exp+r.nc+r.pc,profit:acc.profit+r.profit}),{rev:0,exp:0,profit:0});
  return(<div style={S.screen}><h2 style={S.screenTitle}>📋 Resumen</h2>
    <div style={{display:"flex",gap:6,marginBottom:12}}><button style={{...S.pill,background:tab==="month"?"#4CAF50":"#2E4A2E"}} onClick={()=>setTab("month")}>📅 Mes</button><button style={{...S.pill,background:tab==="year"?"#4CAF50":"#2E4A2E"}} onClick={()=>setTab("year")}>📆 Año {selY}</button></div>
    {tab==="month"&&<>
      <MonthNav m={selM} y={selY} setM={setSelM} setY={setSelY}/>
      <div style={{...S.card,borderLeft:"3px solid #4CAF50",marginBottom:8}}><div style={{fontSize:13,fontWeight:600,color:P.al,marginBottom:8}}>Financiero — {MOF[selM]} {selY}</div><div style={S.sRow}><span>💰 Ingresos</span><span style={{color:"#4CAF50",fontWeight:700}}>{f$(m.rev)}</span></div><div style={S.sRow}><span>📊 Gastos</span><span style={{color:"#E53935"}}>{f$(m.exp)}</span></div><div style={S.sRow}><span>🧪+🐛 Insumos</span><span style={{color:"#E53935"}}>{f$(m.nc+m.pc)}</span></div><div style={{...S.sRow,borderTop:`1px solid ${P.bd}`,paddingTop:6,marginTop:4}}><span style={{fontWeight:700}}>Utilidad</span><span style={{fontWeight:700,fontSize:18,color:m.profit>=0?"#4CAF50":"#E53935"}}>{f$(m.profit)}</span></div></div>
      <div style={{...S.card,borderLeft:`3px solid ${m.sp>15?"#E53935":"#4CAF50"}`}}><div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:12,color:P.mt}}>Rec:{fmt(m.colT)} Vend:{fmt(m.soldT)}</span><span style={{fontWeight:700,color:m.sp>15?"#E53935":"#4CAF50"}}>{m.sp.toFixed(1)}% merma</span></div></div>
    </>}
    {tab==="year"&&<>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:10}}><button style={S.navBtn} onClick={()=>setSelY(selY-1)}>←</button><span style={{fontWeight:700,fontSize:15,minWidth:60,textAlign:"center"}}>{selY}</span><button style={S.navBtn} onClick={()=>setSelY(selY+1)}>→</button></div>
      <div style={{...S.card,borderLeft:"3px solid #4CAF50",marginBottom:8}}><div style={{fontSize:13,fontWeight:600,color:P.al,marginBottom:8}}>Acumulado {selY}</div><div style={S.sRow}><span>💰 Ingresos</span><span style={{color:"#4CAF50",fontWeight:700}}>{f$(yT.rev)}</span></div><div style={S.sRow}><span>📊 Gastos totales</span><span style={{color:"#E53935"}}>{f$(yT.exp)}</span></div><div style={{...S.sRow,borderTop:`1px solid ${P.bd}`,paddingTop:6,marginTop:4}}><span style={{fontWeight:700}}>Utilidad</span><span style={{fontWeight:700,fontSize:18,color:yT.profit>=0?"#4CAF50":"#E53935"}}>{f$(yT.profit)}</span></div></div>
      <div style={S.card}><div style={{fontSize:13,fontWeight:600,color:P.al,marginBottom:8}}>Mes a mes</div>
        {yearRows.map(r=>{const has=r.rev>0||r.exp>0||r.nc>0||r.pc>0;return<div key={r.mi} style={{...S.sRow,opacity:has?1:0.4}}><span style={{minWidth:36,fontWeight:r.mi===curM()&&selY===curY()?700:400,color:r.mi===curM()&&selY===curY()?P.al:P.tx}}>{MO[r.mi]}</span><span style={{fontSize:12,color:"#4CAF50",flex:1,textAlign:"right"}}>{f$(r.rev)}</span><span style={{fontSize:12,color:"#E53935",flex:1,textAlign:"right"}}>{f$(r.exp+r.nc+r.pc)}</span><span style={{fontSize:12,fontWeight:700,flex:1,textAlign:"right",color:r.profit>=0?"#4CAF50":"#E53935"}}>{f$(r.profit)}</span></div>;})}
        <div style={{...S.sRow,fontSize:10,color:P.mt,marginTop:4}}><span style={{minWidth:36}}></span><span style={{flex:1,textAlign:"right"}}>Ingresos</span><span style={{flex:1,textAlign:"right"}}>Gastos</span><span style={{flex:1,textAlign:"right"}}>Utilidad</span></div>
      </div>
    </>}
  </div>);
}

// ═══════════════════════ USERS ═══════════════════════
function Users({notify}){
  const [users,setUsers]=useState([]);const [show,setShow]=useState(false);const [saving,setSaving]=useState(false);
  const [f,setF]=useState({name:"",pin:"",role:"worker"});
  useEffect(()=>{const u=onSnapshot(collection(db,"users"),(snap)=>{const i=[];snap.forEach(d=>i.push({id:d.id,...d.data()}));setUsers(i);});return u;},[]);
  const doAdd=async()=>{if(!f.name.trim()||f.pin.length!==4){notify("⚠️ Nombre y PIN 4 dígitos");return;}if(users.find(u=>u.pin===f.pin)){notify("⚠️ PIN en uso");return;}setSaving(true);try{await setDoc(doc(db,"users","user_"+uid()),{name:f.name.trim(),pin:f.pin,role:f.role,createdAt:new Date().toISOString()});notify("✅ Creado");setShow(false);setF({name:"",pin:"",role:"worker"});}catch(e){notify("❌ Error");}setSaving(false);};
  const del=async(id)=>{if(id==="admin"){notify("⚠️ No");return;}try{await deleteDoc(doc(db,"users",id));notify("🗑️");}catch(e){notify("❌");}};
  return(<div style={S.screen}><h2 style={S.screenTitle}>👥 Usuarios</h2><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShow(true)}>+ Nuevo</button>
    {show&&<FormC title="Usuario" onX={()=>setShow(false)} onS={doAdd} saving={saving}><Fl l="Nombre"><input style={S.input} value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></Fl><Fl l="PIN"><input style={{...S.input,fontSize:20,textAlign:"center",letterSpacing:10}} type="tel" maxLength={4} value={f.pin} onChange={e=>setF({...f,pin:e.target.value.replace(/\D/g,"")})}/></Fl><Fl l="Rol"><select style={S.input} value={f.role} onChange={e=>setF({...f,role:e.target.value})}><option value="worker">Trabajador</option><option value="admin">Admin</option></select></Fl></FormC>}
    {users.map(u=><div key={u.id} style={S.listItem}><div style={{flex:1}}><div style={{fontWeight:600}}>👤 {u.name}</div><div style={{fontSize:11,color:P.mt}}>PIN: {u.pin} · {u.role==="admin"?"🔐 Admin":"👷"}</div></div>{u.id!=="admin"&&<button style={S.iconBtn} onClick={()=>del(u.id)}>🗑️</button>}</div>)}
  </div>);
}

// ═══════════════════════ CHANGELOG ═══════════════════════
function CLog(){return<div style={S.screen}><h2 style={S.screenTitle}>📄 Versiones</h2>{CHANGELOG.map(v=><div key={v.v} style={{...S.card,borderLeft:"3px solid #78909C"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontWeight:700}}>v{v.v}</span><span style={{fontSize:11,color:P.mt}}>{v.date}</span></div>{v.changes.map((c,i)=><div key={i} style={{fontSize:12,color:P.mt,padding:"2px 0"}}>• {c}</div>)}</div>)}</div>;}

// ═══════════════════════ SHARED COMPONENTS ═══════════════════════
function MonthNav({m,y,setM,setY}){
  const prev=()=>{if(m===0){setM(11);setY(y-1);}else setM(m-1);};
  const next=()=>{if(m===11){setM(0);setY(y+1);}else setM(m+1);};
  const isCur=m===curM()&&y===curY();
  return(<div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:10}}>
    <button style={S.navBtn} onClick={prev}>←</button>
    <div style={{minWidth:140,textAlign:"center"}}><span style={{fontWeight:700,fontSize:15}}>{MOF[m]} {y}</span>{!isCur&&<div style={{fontSize:10,color:P.al,cursor:"pointer"}} onClick={()=>{setM(curM());setY(curY());}}>↩ Volver a hoy</div>}</div>
    <button style={S.navBtn} onClick={next}>→</button>
  </div>);
}
function FormC({title,children,onX,onS,saving}){return<div style={S.formCard}><h3 style={{fontSize:16,fontWeight:700,margin:"0 0 10px"}}>{title}</h3>{children}<div style={{display:"flex",gap:8,marginTop:12}}><button style={S.cancelBtn} onClick={onX}>Cancelar</button><button style={S.saveBtn} onClick={onS} disabled={saving}>{saving?"Guardando...":"💾 Guardar"}</button></div></div>;}
function Fl({l,children}){return<div style={{marginBottom:2}}><label style={S.label}>{l}</label>{children}</div>;}

// ═══════════════════════ STYLES ═══════════════════════
const S={
  app:{minHeight:"100vh",background:`linear-gradient(180deg,${P.bg},#081208)`,color:P.tx,fontFamily:"-apple-system,'Segoe UI',system-ui,sans-serif",maxWidth:480,margin:"0 auto",padding:"0 12px",WebkitFontSmoothing:"antialiased"},
  loadWrap:{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"100vh"},
  loader:{width:36,height:36,border:`3px solid ${P.bd}`,borderTop:"3px solid #4CAF50",borderRadius:"50%",animation:"spin 0.8s linear infinite"},
  toast:{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",background:"#2E7D32",color:"#fff",padding:"10px 20px",borderRadius:8,fontSize:14,fontWeight:600,zIndex:9999,boxShadow:"0 4px 20px rgba(0,0,0,0.5)"},
  backBtn:{background:"none",border:"none",color:P.al,fontSize:15,padding:"0",cursor:"pointer",fontWeight:600},
  screen:{paddingTop:8,paddingBottom:20},heroWrap:{textAlign:"center",padding:"20px 0 14px"},heroTitle:{fontSize:26,fontWeight:800,margin:"0 0 2px",letterSpacing:"-0.5px"},heroSub:{fontSize:13,color:P.mt,margin:0},
  statsRow:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:6,marginBottom:12},
  statCard:{background:P.cd,borderRadius:10,padding:"10px 6px",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:2,border:`1px solid ${P.bd}`},
  moduleGrid:{display:"flex",flexDirection:"column",gap:6},
  moduleCard:{display:"flex",alignItems:"center",gap:10,background:P.cd,border:`1px solid ${P.bd}`,borderRadius:10,padding:"12px 14px",cursor:"pointer",textAlign:"left",width:"100%",color:P.tx},
  screenTitle:{fontSize:20,fontWeight:800,margin:"0 0 12px"},filterRow:{display:"flex",gap:8,marginBottom:10},
  select:{background:P.ib,border:`1px solid ${P.bd}`,borderRadius:8,padding:"8px 10px",color:P.tx,fontSize:13,flex:1,outline:"none"},
  addBtn:{background:"linear-gradient(135deg,#2E7D32,#4CAF50)",border:"none",borderRadius:8,padding:"10px 18px",color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer"},
  formCard:{background:P.cd,border:`1px solid ${P.bd}`,borderRadius:12,padding:16,marginBottom:12},
  label:{display:"block",fontSize:11,fontWeight:600,color:P.mt,margin:"8px 0 3px",textTransform:"uppercase",letterSpacing:"0.5px"},
  input:{width:"100%",background:P.ib,border:`1px solid ${P.bd}`,borderRadius:8,padding:"9px 10px",color:P.tx,fontSize:14,outline:"none",boxSizing:"border-box"},
  cancelBtn:{flex:1,background:"transparent",border:`1px solid ${P.bd}`,borderRadius:8,padding:"9px 0",color:P.mt,fontSize:13,cursor:"pointer"},
  saveBtn:{flex:1,background:"linear-gradient(135deg,#2E7D32,#4CAF50)",border:"none",borderRadius:8,padding:"9px 0",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer"},
  listItem:{display:"flex",alignItems:"center",gap:8,background:P.cd,border:`1px solid ${P.bd}`,borderRadius:10,padding:"10px 12px",marginBottom:4},
  badge:{background:"#2E4A2E",color:P.al,fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10,marginLeft:4},
  iconBtn:{background:"none",border:"none",fontSize:16,cursor:"pointer",padding:4,opacity:0.6},
  miniBtn:{background:"#2E4A2E",border:"none",borderRadius:6,padding:"4px 8px",color:P.tx,fontSize:11,cursor:"pointer",fontWeight:600,whiteSpace:"nowrap"},
  card:{background:P.cd,border:`1px solid ${P.bd}`,borderRadius:10,padding:12,marginBottom:8},
  sRow:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"3px 0",fontSize:13},
  zoneH:{fontSize:14,fontWeight:700,color:P.al,padding:"8px 0 4px",display:"flex",alignItems:"center",gap:6},
  empty:{textAlign:"center",color:P.mt,fontSize:13,padding:"30px 10px"},
  pill:{border:"none",borderRadius:20,padding:"7px 16px",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"},
  navBtn:{background:P.cd,border:`1px solid ${P.bd}`,borderRadius:8,padding:"8px 16px",color:P.al,fontSize:16,fontWeight:700,cursor:"pointer"},
  th:{padding:"6px 4px",fontWeight:600,fontSize:10,color:P.mt,textAlign:"center",borderBottom:`1px solid ${P.bd}`},
  td:{padding:"5px 3px",borderBottom:`1px solid ${P.bd}`,fontSize:12},
};
