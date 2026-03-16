// src/App.jsx — Finca Miramar v1.0.1
import { useState, useEffect } from "react";
import { db, collection, doc, setDoc, getDoc, getDocs, deleteDoc, onSnapshot, query } from "./firebase";

// ─── Version ───
const APP_VERSION = "1.0.2";
const CHANGELOG = [
  { v:"1.0.2", date:"2026-03-16", changes:["Catálogo inteligente: al escribir nombre de cultivo, sugiere ícono y estacionalidad automáticamente para El Salvador","40+ cultivos precargados en catálogo (frutas, vegetales, granos, maderables)","Estacionalidad editable después de la sugerencia automática"] },
  { v:"1.0.1", date:"2026-03-16", changes:["Maestro configurable de cultivos con estacionalidad automática","Maestro configurable de zonas","Maestro configurable de tipos de tarea","Módulo de tareas: diarias, recurrentes, por fecha, asignación, reprogramación","Estacionalidad mejorada: calendario + próximos 3 meses + pronóstico producción","Changelog visible para admin","Tamarindo agregado al catálogo de cultivos"] },
  { v:"1.0.0", date:"2026-03-16", changes:["Lanzamiento inicial","Inventario, recolección, ventas, merma, nutrición, plagas, gastos, precios mercado","Login por PIN, roles admin/trabajador","Base de datos Firebase en tiempo real"] },
];

// ─── Default Master Data ───
const DEFAULT_CROPS = [
  {name:"Limón Pérsico",icon:"🍋",category:"fruta",season:[2,2,3,3,3,2,1,1,1,2,2,2]},
  {name:"Limón Indio",icon:"🍋",category:"fruta",season:[2,2,3,3,3,2,1,1,1,2,2,2]},
  {name:"Cacao",icon:"🫘",category:"fruta",season:[1,1,2,3,3,3,2,2,1,1,2,2]},
  {name:"Mango",icon:"🥭",category:"fruta",season:[0,1,3,3,3,2,1,0,0,0,0,0]},
  {name:"Plátano",icon:"🍌",category:"fruta",season:[2,2,2,2,3,3,3,3,2,2,2,2]},
  {name:"Aguacate",icon:"🥑",category:"fruta",season:[0,0,1,2,3,3,3,2,1,0,0,0]},
  {name:"Coco",icon:"🥥",category:"fruta",season:[2,2,2,2,2,2,2,2,2,2,2,2]},
  {name:"Funera",icon:"🪵",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Caoba",icon:"🪵",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Naranja",icon:"🍊",category:"fruta",season:[1,1,0,0,0,0,1,2,3,3,3,2]},
  {name:"Mandarina",icon:"🍊",category:"fruta",season:[1,1,0,0,0,0,1,2,3,3,2,1]},
  {name:"Níspero",icon:"🍑",category:"fruta",season:[3,3,3,2,1,0,0,0,0,0,1,2]},
  {name:"Arrayán",icon:"🫐",category:"fruta",season:[0,0,0,1,2,3,3,2,1,0,0,0]},
  {name:"Guineo",icon:"🍌",category:"fruta",season:[2,2,2,3,3,3,3,3,2,2,2,2]},
  {name:"Tamarindo",icon:"🌰",category:"fruta",season:[0,1,2,3,3,2,1,0,0,0,0,0]},
];
const DEFAULT_ZONES = ["Planada 1","Planada 2","CocoLimon","Trapiche","Funera","Limon"];
const DEFAULT_TASK_TYPES = ["Recolección","Fumigación","Fertilización","Limpieza","Poda","Mantenimiento","Riego","Otro"];

const MONTHS_ES = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const MONTHS_FULL = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const UNITS = ["unidades","docenas","cientos","libras","quintales","racimos","sacos"];
const EXPENSE_CATS = ["Mano de obra","Insumos agrícolas","Transporte","Herramientas","Riego","Combustible","Mantenimiento","Otro"];
const SL=["—","Baja","Media","Alta"];const SC2=["#2E4A2E","#FF8F00","#FFB300","#4CAF50"];const SBG=["#1a2b1a","#3E2800","#3E3000","#1B3D1B"];
const CROP_ICONS = ["🍋","🥭","🍌","🥑","🥥","🫘","🍊","🪵","🍑","🫐","🌰","🍇","🍈","🍉","🍎","🍐","🌳","🌴","🌱","🥜","🫑","🌽","🍅","🥒","🫒","🍍","🍓","🥝","🍆","🥬","🧄","🫚"];
const CATEGORIES = ["fruta","vegetal","maderable","grano","otro"];

// Catálogo de cultivos de El Salvador con estacionalidad para zona costera (Zacatecoluca)
// 0=no produce, 1=baja, 2=media, 3=alta
const CROP_CATALOG = [
  {name:"Limón Pérsico",icon:"🍋",category:"fruta",season:[2,2,3,3,3,2,1,1,1,2,2,2]},
  {name:"Limón Indio",icon:"🍋",category:"fruta",season:[2,2,3,3,3,2,1,1,1,2,2,2]},
  {name:"Cacao",icon:"🫘",category:"fruta",season:[1,1,2,3,3,3,2,2,1,1,2,2]},
  {name:"Mango",icon:"🥭",category:"fruta",season:[0,1,3,3,3,2,1,0,0,0,0,0]},
  {name:"Plátano",icon:"🍌",category:"fruta",season:[2,2,2,2,3,3,3,3,2,2,2,2]},
  {name:"Aguacate",icon:"🥑",category:"fruta",season:[0,0,1,2,3,3,3,2,1,0,0,0]},
  {name:"Coco",icon:"🥥",category:"fruta",season:[2,2,2,2,2,2,2,2,2,2,2,2]},
  {name:"Funera",icon:"🪵",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Caoba",icon:"🪵",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Naranja",icon:"🍊",category:"fruta",season:[1,1,0,0,0,0,1,2,3,3,3,2]},
  {name:"Mandarina",icon:"🍊",category:"fruta",season:[1,1,0,0,0,0,1,2,3,3,2,1]},
  {name:"Níspero",icon:"🍑",category:"fruta",season:[3,3,3,2,1,0,0,0,0,0,1,2]},
  {name:"Arrayán",icon:"🫐",category:"fruta",season:[0,0,0,1,2,3,3,2,1,0,0,0]},
  {name:"Guineo",icon:"🍌",category:"fruta",season:[2,2,2,3,3,3,3,3,2,2,2,2]},
  {name:"Tamarindo",icon:"🌰",category:"fruta",season:[0,1,2,3,3,2,1,0,0,0,0,0]},
  {name:"Papaya",icon:"🍈",category:"fruta",season:[2,2,2,3,3,3,3,3,2,2,2,2]},
  {name:"Piña",icon:"🍍",category:"fruta",season:[1,2,3,3,3,2,2,1,1,1,1,1]},
  {name:"Guayaba",icon:"🍐",category:"fruta",season:[0,0,0,0,1,2,3,3,3,2,1,0]},
  {name:"Jocote",icon:"🍑",category:"fruta",season:[0,0,0,0,0,1,2,3,3,2,1,0]},
  {name:"Marañón",icon:"🍎",category:"fruta",season:[0,1,2,3,3,2,0,0,0,0,0,0]},
  {name:"Nance",icon:"🍑",category:"fruta",season:[0,0,0,0,1,2,3,3,2,1,0,0]},
  {name:"Zapote",icon:"🍑",category:"fruta",season:[0,0,0,1,2,3,3,2,1,0,0,0]},
  {name:"Mamey",icon:"🍑",category:"fruta",season:[0,0,1,2,3,3,2,1,0,0,0,0]},
  {name:"Anona",icon:"🍈",category:"fruta",season:[0,0,0,0,1,2,3,3,2,1,0,0]},
  {name:"Guanábana",icon:"🍈",category:"fruta",season:[0,0,0,1,2,3,3,3,2,1,0,0]},
  {name:"Maracuyá",icon:"🍇",category:"fruta",season:[1,1,2,2,3,3,3,2,2,1,1,1]},
  {name:"Granadilla",icon:"🍇",category:"fruta",season:[0,0,1,2,3,3,3,2,1,0,0,0]},
  {name:"Sandía",icon:"🍉",category:"fruta",season:[0,1,2,3,3,2,1,0,0,0,0,0]},
  {name:"Melón",icon:"🍈",category:"fruta",season:[0,1,2,3,3,2,1,0,0,0,0,0]},
  {name:"Toronja",icon:"🍊",category:"fruta",season:[1,1,0,0,0,0,0,1,2,3,3,2]},
  {name:"Lima",icon:"🍋",category:"fruta",season:[2,2,3,3,3,2,1,1,1,2,2,2]},
  {name:"Carambola",icon:"🍐",category:"fruta",season:[1,1,2,2,3,3,2,1,1,1,1,1]},
  {name:"Café",icon:"🫘",category:"grano",season:[0,0,0,0,0,0,0,0,1,2,3,3]},
  {name:"Maíz",icon:"🌽",category:"grano",season:[0,0,0,0,1,2,3,3,3,2,1,0]},
  {name:"Frijol",icon:"🫘",category:"grano",season:[0,0,0,0,0,0,0,1,2,3,3,1]},
  {name:"Tomate",icon:"🍅",category:"vegetal",season:[1,1,2,2,3,3,3,2,2,1,1,1]},
  {name:"Chile",icon:"🫑",category:"vegetal",season:[1,1,2,2,3,3,3,2,2,1,1,1]},
  {name:"Pepino",icon:"🥒",category:"vegetal",season:[1,2,2,3,3,3,2,2,1,1,1,1]},
  {name:"Loroco",icon:"🌱",category:"vegetal",season:[0,0,0,0,1,2,3,3,3,2,1,0]},
  {name:"Yuca",icon:"🥬",category:"vegetal",season:[2,2,2,2,2,2,2,2,2,2,2,2]},
  {name:"Camote",icon:"🫚",category:"vegetal",season:[0,0,0,0,1,2,3,3,3,2,1,0]},
  {name:"Cedro",icon:"🪵",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Teca",icon:"🪵",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Laurel",icon:"🌳",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Conacaste",icon:"🌳",category:"maderable",season:[0,0,0,0,0,0,0,0,0,0,0,0]},
  {name:"Moringa",icon:"🌱",category:"otro",season:[2,2,2,2,3,3,3,3,2,2,2,2]},
];

const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const fmt=(n)=>typeof n==="number"?n.toLocaleString("es-SV",{minimumFractionDigits:0,maximumFractionDigits:2}):"0";
const fmtUSD=(n)=>"$"+(typeof n==="number"?n.toLocaleString("es-SV",{minimumFractionDigits:2,maximumFractionDigits:2}):"0.00");
const td=()=>new Date().toISOString().slice(0,10);
const C={bg:"#0F1A0F",card:"#1A2B1A",al:"#81C784",text:"#E8F5E9",m:"#7DA87D",border:"#2E4A2E",ib:"#142014"};

const FB_COLS = ["trees","emptySpots","collections","sales","nutrition","pests","expenses","marketPrices","tasks"];
async function fbSave(col,id,data){await setDoc(doc(db,col,id),{...data,updatedAt:new Date().toISOString()});}
async function fbDel(col,id){await deleteDoc(doc(db,col,id));}

// ═══════════════════════ MAIN APP ═══════════════════════
export default function App(){
  const [user,setUser]=useState(null);const [screen,setScreen]=useState("home");const [toast,setToast]=useState("");
  const [data,setData]=useState({trees:[],emptySpots:[],collections:[],sales:[],nutrition:[],pests:[],expenses:[],marketPrices:[],tasks:[]});
  const [loading,setLoading]=useState(true);
  const [config,setConfig]=useState({crops:DEFAULT_CROPS,zones:DEFAULT_ZONES,taskTypes:DEFAULT_TASK_TYPES});

  const notify=(m)=>{setToast(m);setTimeout(()=>setToast(""),2200);};
  const go=(s)=>{setScreen(s);window.scrollTo(0,0);};

  // Load session
  useEffect(()=>{const s=localStorage.getItem("fm-user");if(s)setUser(JSON.parse(s));setLoading(false);},[]);

  // Load config from Firebase
  useEffect(()=>{
    if(!user)return;
    const unsub=onSnapshot(doc(db,"config","master"),(snap)=>{
      if(snap.exists()){const d=snap.data();setConfig({crops:d.crops||DEFAULT_CROPS,zones:d.zones||DEFAULT_ZONES,taskTypes:d.taskTypes||DEFAULT_TASK_TYPES});}
    });
    return unsub;
  },[user]);

  // Real-time data sync
  useEffect(()=>{
    if(!user)return;
    const unsubs=FB_COLS.map(col=>onSnapshot(query(collection(db,col)),(snap)=>{
      const items=[];snap.forEach(d=>items.push({id:d.id,...d.data()}));setData(prev=>({...prev,[col]:items}));
    }));
    return ()=>unsubs.forEach(u=>u());
  },[user]);

  // Init config if not exists
  useEffect(()=>{
    if(!user)return;
    (async()=>{const snap=await getDoc(doc(db,"config","master"));if(!snap.exists())await setDoc(doc(db,"config","master"),{crops:DEFAULT_CROPS,zones:DEFAULT_ZONES,taskTypes:DEFAULT_TASK_TYPES});})();
  },[user]);

  const logout=()=>{localStorage.removeItem("fm-user");setUser(null);setScreen("home");};
  if(loading)return<div style={S.loadWrap}><div style={S.loader}/><p style={{color:"#81C784",marginTop:16}}>Cargando...</p></div>;
  if(!user)return<LoginScreen onLogin={(u)=>{setUser(u);localStorage.setItem("fm-user",JSON.stringify(u));}} notify={notify}/>;

  const isAdmin=user.role==="admin";
  const crops=config.crops;const zones=config.zones;const taskTypes=config.taskTypes;
  const cropNames=crops.map(c=>c.name);
  const ico=(t)=>{const c=crops.find(x=>x.name===t);return c?c.icon:"🌳";};
  const getSeason=(t)=>{const c=crops.find(x=>x.name===t);return c?c.season:[0,0,0,0,0,0,0,0,0,0,0,0];};

  const saveConfig=async(newConfig)=>{await setDoc(doc(db,"config","master"),newConfig);setConfig(newConfig);};

  const add=async(col,item)=>{const id=uid();await fbSave(col,id,{...item,id,createdBy:user.name,createdAt:new Date().toISOString()});notify("Registrado ✅");};
  const del=async(col,id)=>{await fbDel(col,id);notify("Eliminado 🗑️");};

  // Pending tasks for current user
  const myTasks=data.tasks.filter(t=>(t.assignedTo===user.name||t.assignedTo==="Todos")&&t.status!=="done"&&t.date<=td());
  const pendingCount=myTasks.length;

  const screens={
    home:<Home d={data} go={go} user={user} isAdmin={isAdmin} crops={crops} zones={zones} ico={ico} getSeason={getSeason} pendingCount={pendingCount}/>,
    inventory:<Inventory d={data} add={add} del={del} notify={notify} isAdmin={isAdmin} cropNames={cropNames} zones={zones} ico={ico}/>,
    emptySpots:<EmptySpots d={data} add={add} del={del} notify={notify} cropNames={cropNames} zones={zones} ico={ico}/>,
    collections:<Collections d={data} add={add} del={del} notify={notify} user={user} cropNames={cropNames} zones={zones} ico={ico}/>,
    sales:<Sales d={data} add={add} del={del} notify={notify} isAdmin={isAdmin} cropNames={cropNames} ico={ico}/>,
    shrinkage:<Shrinkage d={data} ico={ico}/>,
    nutrition:<NP d={data} add={add} del={del} notify={notify} t="nutrition" user={user} zones={zones}/>,
    pests:<NP d={data} add={add} del={del} notify={notify} t="pests" user={user} zones={zones}/>,
    expenses:<Expenses d={data} add={add} del={del} notify={notify} isAdmin={isAdmin} zones={zones}/>,
    marketPrices:<MarketPrices d={data} add={add} del={del} notify={notify} isAdmin={isAdmin} cropNames={cropNames} ico={ico}/>,
    productivity:<Productivity d={data} zones={zones} ico={ico}/>,
    seasonality:<Seasonality d={data} crops={crops} ico={ico} getSeason={getSeason}/>,
    dashboard:<Dashboard d={data} crops={crops} zones={zones} ico={ico} getSeason={getSeason}/>,
    tasks:<Tasks d={data} add={add} del={del} notify={notify} user={user} isAdmin={isAdmin} zones={zones} taskTypes={taskTypes} cropNames={cropNames} ico={ico}/>,
    users:<UserMgmt notify={notify}/>,
    configCrops:<ConfigCrops config={config} saveConfig={saveConfig} notify={notify}/>,
    configZones:<ConfigZones config={config} saveConfig={saveConfig} notify={notify}/>,
    configTaskTypes:<ConfigTaskTypes config={config} saveConfig={saveConfig} notify={notify}/>,
    changelog:<ChangelogScreen/>,
  };

  return(<div style={S.app}>
    {toast&&<div style={S.toast}>{toast}</div>}
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0 0"}}>
      {screen!=="home"?<button style={S.backBtn} onClick={()=>go("home")}>← Inicio</button>:<div/>}
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:11,color:C.m}}>👤 {user.name}{isAdmin?" (Admin)":""}</span>
        <button style={{...S.miniBtn,background:"#3a1a1a",color:"#E53935"}} onClick={logout}>Salir</button>
      </div>
    </div>
    {screen==="home"&&pendingCount>0&&<div style={{...S.card,borderLeft:"3px solid #FF8F00",marginTop:8,cursor:"pointer"}} onClick={()=>go("tasks")}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:24}}>📋</span>
        <div><div style={{fontWeight:700,color:"#FF8F00"}}>Tenés {pendingCount} tarea{pendingCount>1?"s":""} pendiente{pendingCount>1?"s":""}</div>
        <div style={{fontSize:11,color:C.m}}>Tocá para ver tus tareas</div></div>
      </div>
    </div>}
    {screens[screen]||<Home d={data} go={go} user={user} isAdmin={isAdmin} crops={crops} zones={zones} ico={ico} getSeason={getSeason} pendingCount={pendingCount}/>}
    <div style={{height:80}}/>
  </div>);
}

// ═══════════════════════ LOGIN ═══════════════════════
function LoginScreen({onLogin,notify}){
  const [pin,setPin]=useState("");const [loading,setLoading]=useState(false);const [setupMode,setSetupMode]=useState(false);const [setupName,setSetupName]=useState("");const [setupPin,setSetupPin]=useState("");const [checking,setChecking]=useState(true);
  useEffect(()=>{(async()=>{try{const d=await getDoc(doc(db,"users","admin"));setSetupMode(!d.exists());}catch(e){console.error(e);}setChecking(false);})();},[]);
  const handleSetup=async()=>{if(setupPin.length!==4||!setupName.trim()){notify("⚠️ PIN 4 dígitos y nombre");return;}setLoading(true);try{await setDoc(doc(db,"users","admin"),{name:setupName.trim(),pin:setupPin,role:"admin",createdAt:new Date().toISOString()});onLogin({name:setupName.trim(),pin:setupPin,role:"admin"});}catch(e){notify("❌ "+e.message);}setLoading(false);};
  const handleLogin=async()=>{if(pin.length!==4){notify("⚠️ PIN 4 dígitos");return;}setLoading(true);try{const snap=await getDocs(collection(db,"users"));let found=null;snap.forEach(d=>{if(d.data().pin===pin)found={id:d.id,...d.data()};});if(found)onLogin({name:found.name,pin:found.pin,role:found.role});else notify("❌ PIN incorrecto");}catch(e){notify("❌ Error conexión");}setLoading(false);};
  if(checking)return<div style={S.loadWrap}><div style={S.loader}/></div>;
  return(<div style={{...S.app,display:"flex",flexDirection:"column",justifyContent:"center",minHeight:"100vh",padding:"0 24px"}}>
    <div style={{textAlign:"center",marginBottom:32}}><div style={{fontSize:64}}>🌿</div><h1 style={{fontSize:28,fontWeight:800,margin:"8px 0 4px"}}>Finca Miramar</h1><p style={{fontSize:13,color:C.m}}>Zacatecoluca · Sistema de Gestión</p><p style={{fontSize:10,color:"#4a6a4a",marginTop:4}}>v{APP_VERSION}</p></div>
    {setupMode?<div style={S.formCard}><h3 style={{fontSize:16,fontWeight:700,margin:"0 0 12px",textAlign:"center"}}>🔐 Configuración Inicial</h3><F l="Nombre"><input style={S.input} value={setupName} onChange={e=>setSetupName(e.target.value)} placeholder="Ej: Roher"/></F><F l="PIN 4 dígitos"><input style={{...S.input,fontSize:24,textAlign:"center",letterSpacing:12}} type="tel" maxLength={4} value={setupPin} onChange={e=>setSetupPin(e.target.value.replace(/\D/g,""))} placeholder="• • • •"/></F><button style={{...S.saveBtn,width:"100%",marginTop:12,padding:14}} onClick={handleSetup} disabled={loading}>{loading?"Creando...":"🔐 Crear Admin"}</button></div>
    :<div style={S.formCard}><h3 style={{fontSize:16,fontWeight:700,margin:"0 0 16px",textAlign:"center"}}>Ingresá tu PIN</h3><input style={{...S.input,fontSize:32,textAlign:"center",letterSpacing:16,padding:16}} type="tel" maxLength={4} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,""))} placeholder="• • • •" autoFocus/><button style={{...S.saveBtn,width:"100%",marginTop:16,padding:14}} onClick={handleLogin} disabled={loading}>{loading?"Verificando...":"Entrar"}</button></div>}
  </div>);
}

// ═══════════════════════ HOME ═══════════════════════
function Home({d,go,user,isAdmin,crops,zones,ico,getSeason,pendingCount}){
  const tc=d.trees.reduce((s,t)=>s+(t.count||1),0);const ec=d.emptySpots.filter(e=>!e.filled).reduce((s,e)=>s+(e.count||1),0);
  const cm=new Date().getMonth();const mr=d.sales.filter(s=>new Date(s.date).getMonth()===cm).reduce((s,x)=>s+(x.total||0),0);const me=d.expenses.filter(e=>new Date(e.date).getMonth()===cm).reduce((s,x)=>s+(x.amount||0),0);
  const producing=crops.filter(c=>c.season&&c.season[cm]>=2);

  const workerMods=[
    {id:"tasks",ic:"📋",lb:"Mis Tareas",ds:pendingCount>0?`${pendingCount} pendientes`:"Al día ✅",cl:"#FF8F00"},
    {id:"collections",ic:"🧺",lb:"Recolección",ds:"Registrar cosecha",cl:"#29B6F6"},
    {id:"inventory",ic:"🌳",lb:"Inventario",ds:`${tc} árboles`,cl:"#4CAF50"},
    {id:"emptySpots",ic:"🕳️",lb:"Espacios Vacíos",ds:`${ec} espacios`,cl:"#FF8F00"},
    {id:"nutrition",ic:"🧪",lb:"Nutrición",ds:"Registrar",cl:"#AB47BC"},
    {id:"pests",ic:"🐛",lb:"Plagas",ds:"Registrar",cl:"#FF7043"},
    {id:"seasonality",ic:"📅",lb:"Estacionalidad",ds:"Calendario",cl:"#7E57C2"},
  ];
  const adminMods=[
    {id:"tasks",ic:"📋",lb:"Tareas",ds:pendingCount>0?`${pendingCount} pendientes`:"Al día ✅",cl:"#FF8F00"},
    {id:"collections",ic:"🧺",lb:"Recolección",ds:`${d.collections.filter(c=>new Date(c.date).getMonth()===cm).length} este mes`,cl:"#29B6F6"},
    {id:"inventory",ic:"🌳",lb:"Inventario",ds:`${tc} árboles`,cl:"#4CAF50"},
    {id:"emptySpots",ic:"🕳️",lb:"Espacios Vacíos",ds:`${ec}`,cl:"#FF8F00"},
    {id:"seasonality",ic:"📅",lb:"Estacionalidad",ds:`${producing.length} en temporada`,cl:"#7E57C2"},
    {id:"sales",ic:"💰",lb:"Ventas",ds:`${fmtUSD(mr)}`,cl:"#FFB300"},
    {id:"shrinkage",ic:"📉",lb:"Merma",ds:"Rec vs Ventas",cl:"#E53935"},
    {id:"nutrition",ic:"🧪",lb:"Nutrición",ds:"Historial",cl:"#AB47BC"},
    {id:"pests",ic:"🐛",lb:"Plagas",ds:"Historial",cl:"#FF7043"},
    {id:"expenses",ic:"📊",lb:"Gastos",ds:`${fmtUSD(me)}`,cl:"#78909C"},
    {id:"marketPrices",ic:"📈",lb:"Precios Mercado",ds:"Comparar",cl:"#26A69A"},
    {id:"productivity",ic:"🎯",lb:"Productividad",ds:"Por zona",cl:"#5C6BC0"},
    {id:"dashboard",ic:"📋",lb:"Resumen",ds:"Consolidado",cl:"#8D6E63"},
    {id:"users",ic:"👥",lb:"Usuarios",ds:"Gestión",cl:"#546E7A"},
    {id:"configCrops",ic:"🌱",lb:"Config. Cultivos",ds:`${crops.length} tipos`,cl:"#66BB6A"},
    {id:"configZones",ic:"📍",lb:"Config. Zonas",ds:`${zones.length} zonas`,cl:"#42A5F5"},
    {id:"configTaskTypes",ic:"📝",lb:"Config. Tareas",ds:"Tipos de tarea",cl:"#AB47BC"},
    {id:"changelog",ic:"📄",lb:"Versión "+APP_VERSION,ds:"Historial cambios",cl:"#78909C"},
  ];
  const mods=isAdmin?adminMods:workerMods;

  return(<div style={S.screen}>
    <div style={S.heroWrap}><div style={{fontSize:48}}>🌿</div><h1 style={S.heroTitle}>Finca Miramar</h1><p style={S.heroSub}>Zacatecoluca · 25 Mz · {zones.length} zonas</p></div>
    {isAdmin&&<div style={S.statsRow}><SC3 i="🌳" v={fmt(tc)} l="Árboles"/><SC3 i="🕳️" v={fmt(ec)} l="Vacíos"/><SC3 i="💵" v={fmtUSD(mr)} l="Ingresos"/><SC3 i="📊" v={fmtUSD(me)} l="Gastos"/></div>}
    {producing.length>0&&<div style={{...S.card,borderLeft:"3px solid #7E57C2",marginBottom:10}}><div style={{fontSize:12,fontWeight:700,color:"#7E57C2",marginBottom:4}}>📅 En temporada — {MONTHS_FULL[cm]}</div><div style={{display:"flex",flexWrap:"wrap",gap:4}}>{producing.map(c=><span key={c.name} style={{background:"#2E4A2E",borderRadius:6,padding:"3px 8px",fontSize:12}}>{c.icon} {c.name}</span>)}</div></div>}
    <div style={S.moduleGrid}>{mods.map(m=><button key={m.id} style={{...S.moduleCard,borderLeft:`3px solid ${m.cl}`}} onClick={()=>go(m.id)}><span style={{fontSize:26}}>{m.ic}</span><div style={{flex:1,minWidth:0}}><div style={{fontSize:14,fontWeight:700}}>{m.lb}</div><div style={{fontSize:11,color:C.m}}>{m.ds}</div></div><span style={{color:"#5a7a5a",fontSize:18}}>›</span></button>)}</div>
  </div>);
}
function SC3({i,v,l}){return<div style={S.statCard}><span style={{fontSize:17}}>{i}</span><div style={{fontSize:14,fontWeight:700}}>{v}</div><div style={{fontSize:10,color:C.m}}>{l}</div></div>;}

// ═══════════════════════ CONFIG: CROPS (Smart Auto-Suggest) ═══════════════════════
function ConfigCrops({config,saveConfig,notify}){
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({name:"",icon:"🌳",category:"fruta",season:[0,0,0,0,0,0,0,0,0,0,0,0]});
  const [editIdx,setEditIdx]=useState(-1);
  const [suggestions,setSuggestions]=useState([]);
  const [autoApplied,setAutoApplied]=useState(false);

  const handleNameChange=(val)=>{
    setForm({...form,name:val});
    if(editIdx>=0){setSuggestions([]);return;}// No suggest when editing
    if(val.length>=2){
      const matches=CROP_CATALOG.filter(c=>c.name.toLowerCase().includes(val.toLowerCase())&&!config.crops.find(x=>x.name===c.name));
      setSuggestions(matches.slice(0,5));
    }else{setSuggestions([]);}
    setAutoApplied(false);
  };

  const applySuggestion=(crop)=>{
    setForm({name:crop.name,icon:crop.icon,category:crop.category,season:[...crop.season]});
    setSuggestions([]);
    setAutoApplied(true);
  };

  const doSave=()=>{if(!form.name.trim()){notify("⚠️ Nombre requerido");return;}
    let newCrops=[...config.crops];
    if(editIdx>=0){newCrops[editIdx]=form;}else{if(newCrops.find(c=>c.name===form.name)){notify("⚠️ Ya existe");return;}newCrops.push(form);}
    saveConfig({...config,crops:newCrops});notify("Guardado ✅");setShowAdd(false);setEditIdx(-1);setForm({name:"",icon:"🌳",category:"fruta",season:[0,0,0,0,0,0,0,0,0,0,0,0]});setAutoApplied(false);
  };
  const del=(i)=>{const newCrops=config.crops.filter((_,idx)=>idx!==i);saveConfig({...config,crops:newCrops});notify("Eliminado 🗑️");};
  const toggleMonth=(mi)=>{const s=[...form.season];s[mi]=(s[mi]+1)%4;setForm({...form,season:s});};

  // Browse catalog
  const [showCatalog,setShowCatalog]=useState(false);
  const [catFilter,setCatFilter]=useState("");
  const availableCatalog=CROP_CATALOG.filter(c=>!config.crops.find(x=>x.name===c.name));
  const filteredCatalog=catFilter?availableCatalog.filter(c=>c.category===catFilter):availableCatalog;

  return(<div style={S.screen}>
    <h2 style={S.screenTitle}>🌱 Configuración de Cultivos</h2>
    <p style={{fontSize:12,color:C.m,marginBottom:12}}>Escribí el nombre de un cultivo y la app sugiere ícono y estacionalidad automáticamente. Podés editarlo después.</p>
    <div style={{display:"flex",gap:6,marginBottom:12}}>
      <button style={S.addBtn} onClick={()=>{setShowAdd(true);setEditIdx(-1);setForm({name:"",icon:"🌳",category:"fruta",season:[0,0,0,0,0,0,0,0,0,0,0,0]});setAutoApplied(false);}}>+ Escribir nombre</button>
      <button style={{...S.addBtn,background:"linear-gradient(135deg,#1565C0,#42A5F5)"}} onClick={()=>setShowCatalog(!showCatalog)}>📚 Catálogo</button>
    </div>

    {/* Catalog browser */}
    {showCatalog&&<div style={{...S.card,borderLeft:"3px solid #42A5F5",marginBottom:12}}>
      <div style={{fontSize:13,fontWeight:700,color:"#42A5F5",marginBottom:8}}>📚 Catálogo de Cultivos de El Salvador</div>
      <div style={{display:"flex",gap:4,marginBottom:8,flexWrap:"wrap"}}>
        <button style={{...S.pill,fontSize:11,padding:"4px 10px",background:catFilter===""?"#42A5F5":"#2E4A2E"}} onClick={()=>setCatFilter("")}>Todos ({availableCatalog.length})</button>
        {CATEGORIES.map(cat=>{const count=availableCatalog.filter(c=>c.category===cat).length;return count>0?<button key={cat} style={{...S.pill,fontSize:11,padding:"4px 10px",background:catFilter===cat?"#42A5F5":"#2E4A2E"}} onClick={()=>setCatFilter(cat)}>{cat} ({count})</button>:null;})}
      </div>
      {filteredCatalog.map(c=>(
        <div key={c.name} style={{...S.listItem,cursor:"pointer"}} onClick={()=>{
          const newCrops=[...config.crops,c];
          saveConfig({...config,crops:newCrops});
          notify(`${c.icon} ${c.name} agregado ✅`);
        }}>
          <span style={{fontSize:20}}>{c.icon}</span>
          <div style={{flex:1}}>
            <div style={{fontWeight:600}}>{c.name}</div>
            <div style={{display:"flex",gap:1,marginTop:2}}>{c.season.map((v,mi)=><div key={mi} style={{width:8,height:8,borderRadius:2,background:SC2[v]}}/>)}</div>
          </div>
          <span style={{...S.badge,background:c.category==="fruta"?"#2E4A2E":"#2E3A4A"}}>{c.category}</span>
          <span style={{color:"#42A5F5",fontSize:13}}>+ Agregar</span>
        </div>
      ))}
      {filteredCatalog.length===0&&<p style={{fontSize:12,color:C.m,textAlign:"center"}}>Todos los cultivos de esta categoría ya están agregados.</p>}
    </div>}

    {/* Manual/Smart add form */}
    {showAdd&&<FC title={editIdx>=0?"Editar cultivo":"Nuevo cultivo"} onX={()=>{setShowAdd(false);setEditIdx(-1);setSuggestions([]);}} onS={doSave}>
      <F l="Nombre (escribí para buscar en catálogo)"><input style={S.input} value={form.name} onChange={e=>handleNameChange(e.target.value)} placeholder="Ej: Papaya, Jocote, Café..."/></F>
      
      {/* Auto-suggestions dropdown */}
      {suggestions.length>0&&<div style={{background:"#1a2b1a",border:`1px solid ${C.border}`,borderRadius:8,marginBottom:8,overflow:"hidden"}}>
        <div style={{fontSize:10,color:C.m,padding:"6px 10px",borderBottom:`1px solid ${C.border}`}}>💡 Sugerencias del catálogo:</div>
        {suggestions.map(s=>(
          <div key={s.name} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",cursor:"pointer",borderBottom:`1px solid ${C.border}`}} onClick={()=>applySuggestion(s)}>
            <span style={{fontSize:18}}>{s.icon}</span>
            <div style={{flex:1}}><div style={{fontWeight:600,fontSize:13}}>{s.name}</div><div style={{fontSize:10,color:C.m}}>{s.category}</div></div>
            <span style={{fontSize:11,color:"#4CAF50"}}>Aplicar →</span>
          </div>
        ))}
      </div>}

      {autoApplied&&<div style={{background:"#1B3D1B",border:"1px solid #2E7D32",borderRadius:8,padding:"8px 10px",marginBottom:8,fontSize:12,color:"#81C784"}}>
        ✅ Datos sugeridos del catálogo. Podés editarlos abajo si querés.
      </div>}

      <F l="Ícono"><div style={{display:"flex",flexWrap:"wrap",gap:4}}>{CROP_ICONS.map(ic=><button key={ic} style={{fontSize:22,background:form.icon===ic?"#4CAF50":"#2E4A2E",border:"none",borderRadius:6,padding:"4px 8px",cursor:"pointer"}} onClick={()=>setForm({...form,icon:ic})}>{ic}</button>)}</div></F>
      <F l="Categoría"><select style={S.input} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></F>
      <F l="Estacionalidad (tocá cada mes: 0=no, 1=baja, 2=media, 3=alta)">
        <div style={{display:"flex",gap:2,flexWrap:"wrap"}}>{MONTHS_ES.map((m,i)=>(
          <button key={i} onClick={()=>toggleMonth(i)} style={{flex:"1 0 auto",minWidth:38,padding:"6px 2px",borderRadius:6,border:"none",background:SC2[form.season[i]],color:form.season[i]===0?"#5a7a5a":"#fff",fontSize:10,fontWeight:700,cursor:"pointer",textAlign:"center"}}>
            {m}<br/>{form.season[i]}
          </button>
        ))}</div>
      </F>
    </FC>}
    {config.crops.map((c,i)=><div key={i} style={S.listItem}>
      <div style={{flex:1}}>
        <div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:20}}>{c.icon}</span><span style={{fontWeight:600}}>{c.name}</span><span style={{...S.badge,background:c.category==="fruta"?"#2E4A2E":c.category==="maderable"?"#4A3A2E":"#2E3A4A"}}>{c.category}</span></div>
        <div style={{display:"flex",gap:1,marginTop:4}}>{(c.season||[]).map((v,mi)=><div key={mi} style={{width:8,height:8,borderRadius:2,background:SC2[v]}}/>)}</div>
      </div>
      <button style={S.iconBtn} onClick={()=>{setForm(c);setEditIdx(i);setShowAdd(true);setAutoApplied(false);}}>✏️</button>
      <button style={S.iconBtn} onClick={()=>del(i)}>🗑️</button>
    </div>)}
  </div>);
}

// ═══════════════════════ CONFIG: ZONES ═══════════════════════
function ConfigZones({config,saveConfig,notify}){
  const [newZone,setNewZone]=useState("");
  const add=()=>{if(!newZone.trim()){notify("⚠️ Nombre requerido");return;}if(config.zones.includes(newZone.trim())){notify("⚠️ Ya existe");return;}saveConfig({...config,zones:[...config.zones,newZone.trim()]});notify("Agregada ✅");setNewZone("");};
  const del=(z)=>{saveConfig({...config,zones:config.zones.filter(x=>x!==z)});notify("Eliminada 🗑️");};
  return(<div style={S.screen}>
    <h2 style={S.screenTitle}>📍 Configuración de Zonas</h2>
    <div style={{display:"flex",gap:8,marginBottom:12}}><input style={{...S.input,flex:1}} value={newZone} onChange={e=>setNewZone(e.target.value)} placeholder="Nueva zona..."/><button style={S.addBtn} onClick={add}>+ Agregar</button></div>
    {config.zones.map(z=><div key={z} style={S.listItem}><span style={{flex:1,fontWeight:600}}>📍 {z}</span><button style={S.iconBtn} onClick={()=>del(z)}>🗑️</button></div>)}
  </div>);
}

// ═══════════════════════ CONFIG: TASK TYPES ═══════════════════════
function ConfigTaskTypes({config,saveConfig,notify}){
  const [newType,setNewType]=useState("");
  const add=()=>{if(!newType.trim())return;if(config.taskTypes.includes(newType.trim())){notify("⚠️ Ya existe");return;}saveConfig({...config,taskTypes:[...config.taskTypes,newType.trim()]});notify("Agregado ✅");setNewType("");};
  const del=(t)=>{saveConfig({...config,taskTypes:config.taskTypes.filter(x=>x!==t)});notify("Eliminado 🗑️");};
  return(<div style={S.screen}>
    <h2 style={S.screenTitle}>📝 Tipos de Tarea</h2>
    <div style={{display:"flex",gap:8,marginBottom:12}}><input style={{...S.input,flex:1}} value={newType} onChange={e=>setNewType(e.target.value)} placeholder="Nuevo tipo..."/><button style={S.addBtn} onClick={add}>+ Agregar</button></div>
    {config.taskTypes.map(t=><div key={t} style={S.listItem}><span style={{flex:1,fontWeight:600}}>📝 {t}</span><button style={S.iconBtn} onClick={()=>del(t)}>🗑️</button></div>)}
  </div>);
}

// ═══════════════════════ TASKS ═══════════════════════
function Tasks({d,add,del,notify,user,isAdmin,zones,taskTypes,cropNames,ico}){
  const [showAdd,setShowAdd]=useState(false);const [tab,setTab]=useState("pending");
  const [users,setUsers]=useState([]);
  const [form,setForm]=useState({type:taskTypes[0]||"",zone:zones[0]||"",assignedTo:user.name,date:td(),recurrence:"none",recurrenceDay:"",crop:"",notes:"",priority:"Normal"});

  useEffect(()=>{const u=onSnapshot(collection(db,"users"),(snap)=>{const i=[];snap.forEach(d=>i.push(d.data()));setUsers(i);});return u;},[]);

  const doAdd=()=>{
    if(!form.type||!form.assignedTo){notify("⚠️ Tipo y asignado requeridos");return;}
    add("tasks",{...form,status:"pending"});
    // If recurrent, create next occurrence
    if(form.recurrence==="weekly"){
      const next=new Date(form.date);next.setDate(next.getDate()+7);
      add("tasks",{...form,status:"pending",date:next.toISOString().slice(0,10)});
    }else if(form.recurrence==="biweekly"){
      const next=new Date(form.date);next.setDate(next.getDate()+14);
      add("tasks",{...form,status:"pending",date:next.toISOString().slice(0,10)});
    }else if(form.recurrence==="monthly"){
      const next=new Date(form.date);next.setMonth(next.getMonth()+1);
      add("tasks",{...form,status:"pending",date:next.toISOString().slice(0,10)});
    }
    setShowAdd(false);
  };

  const markDone=async(t)=>{await fbSave("tasks",t.id,{...t,status:"done",doneBy:user.name,doneAt:td()});notify("Completada ✅");};
  const reschedule=async(t,newDate)=>{await fbSave("tasks",t.id,{...t,date:newDate,rescheduledBy:user.name});notify("Reprogramada 📅");};

  const allTasks=[...d.tasks].sort((a,b)=>(a.date||"").localeCompare(b.date||""));
  const pending=allTasks.filter(t=>t.status!=="done");
  const done=allTasks.filter(t=>t.status==="done");
  const mine=pending.filter(t=>t.assignedTo===user.name||t.assignedTo==="Todos");
  const overdue=mine.filter(t=>t.date<td());
  const todayTasks=mine.filter(t=>t.date===td());
  const upcoming=mine.filter(t=>t.date>td());

  const shownTasks=tab==="pending"?(isAdmin?pending:mine):done;

  return(<div style={S.screen}>
    <h2 style={S.screenTitle}>📋 Tareas</h2>
    {overdue.length>0&&<div style={{...S.card,borderLeft:"3px solid #E53935"}}><div style={{fontSize:12,fontWeight:700,color:"#E53935"}}>⚠️ {overdue.length} tarea{overdue.length>1?"s":""} atrasada{overdue.length>1?"s":""}</div></div>}
    {todayTasks.length>0&&<div style={{...S.card,borderLeft:"3px solid #FFB300"}}><div style={{fontSize:12,fontWeight:700,color:"#FFB300"}}>📅 {todayTasks.length} tarea{todayTasks.length>1?"s":""} para hoy</div></div>}

    <div style={{display:"flex",gap:6,marginBottom:12}}>
      <button style={{...S.pill,background:tab==="pending"?"#4CAF50":"#2E4A2E"}} onClick={()=>setTab("pending")}>Pendientes ({isAdmin?pending.length:mine.length})</button>
      <button style={{...S.pill,background:tab==="done"?"#4CAF50":"#2E4A2E"}} onClick={()=>setTab("done")}>Completadas ({done.length})</button>
    </div>

    <button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShowAdd(true)}>+ Nueva tarea</button>

    {showAdd&&<FC title="Nueva Tarea" onX={()=>setShowAdd(false)} onS={doAdd}>
      <F l="Tipo de tarea"><select style={S.input} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{taskTypes.map(t=><option key={t}>{t}</option>)}</select></F>
      <F l="Zona"><select style={S.input} value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></F>
      {(form.type==="Recolección")&&<F l="Cultivo"><select style={S.input} value={form.crop} onChange={e=>setForm({...form,crop:e.target.value})}><option value="">Seleccionar...</option>{cropNames.map(c=><option key={c}>{c}</option>)}</select></F>}
      <F l="Asignar a"><select style={S.input} value={form.assignedTo} onChange={e=>setForm({...form,assignedTo:e.target.value})}>
        <option value="Todos">Todos</option>
        {users.map(u=><option key={u.name} value={u.name}>{u.name}</option>)}
      </select></F>
      <F l="Fecha"><input style={S.input} type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></F>
      <F l="Recurrencia"><select style={S.input} value={form.recurrence} onChange={e=>setForm({...form,recurrence:e.target.value})}>
        <option value="none">Solo una vez</option><option value="weekly">Semanal</option><option value="biweekly">Quincenal</option><option value="monthly">Mensual</option>
      </select></F>
      <F l="Prioridad"><select style={S.input} value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{["Alta","Normal","Baja"].map(p=><option key={p}>{p}</option>)}</select></F>
      <F l="Notas"><input style={S.input} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Instrucciones..."/></F>
    </FC>}

    {shownTasks.map(t=><TaskCard key={t.id} t={t} ico={ico} onDone={()=>markDone(t)} onReschedule={(d2)=>reschedule(t,d2)} onDel={()=>del("tasks",t.id)} isAdmin={isAdmin} user={user} isDone={tab==="done"}/>)}
    {shownTasks.length===0&&<p style={S.empty}>{tab==="pending"?"No hay tareas pendientes 🎉":"No hay tareas completadas."}</p>}
  </div>);
}

function TaskCard({t,ico,onDone,onReschedule,onDel,isAdmin,user,isDone}){
  const [showResch,setShowResch]=useState(false);const [newDate,setNewDate]=useState(t.date);
  const isOverdue=!isDone&&t.date<td();const isToday=t.date===td();
  const canAct=t.assignedTo===user.name||t.assignedTo==="Todos"||isAdmin;
  const prioColor=t.priority==="Alta"?"#E53935":t.priority==="Baja"?"#29B6F6":"#FFB300";
  return(<div style={{...S.listItem,flexDirection:"column",gap:6,borderLeft:`3px solid ${isDone?"#4CAF50":isOverdue?"#E53935":isToday?"#FFB300":"#2E4A2E"}`}}>
    <div style={{display:"flex",justifyContent:"space-between",width:"100%",alignItems:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:11,color:prioColor,fontWeight:700}}>{t.priority==="Alta"?"🔴":t.priority==="Baja"?"🔵":"🟡"}</span><span style={{fontWeight:700}}>{t.type}</span>{t.crop&&<span style={{fontSize:12,color:C.m}}>{ico(t.crop)} {t.crop}</span>}</div>
      {isAdmin&&<button style={S.iconBtn} onClick={onDel}>🗑️</button>}
    </div>
    <div style={{fontSize:12,color:C.m,width:"100%"}}>📍 {t.zone} · 👤 {t.assignedTo} · 📅 {t.date}{t.recurrence&&t.recurrence!=="none"?` · 🔄 ${t.recurrence}`:""}{t.notes?` · ${t.notes}`:""}</div>
    {isDone&&<div style={{fontSize:11,color:"#4CAF50",width:"100%"}}>✅ {t.doneBy} — {t.doneAt}</div>}
    {!isDone&&canAct&&<div style={{display:"flex",gap:6,width:"100%"}}>
      <button style={{...S.saveBtn,flex:1,padding:8,fontSize:12}} onClick={onDone}>✅ Completar</button>
      <button style={{...S.cancelBtn,flex:1,padding:8,fontSize:12}} onClick={()=>setShowResch(!showResch)}>📅 Reprogramar</button>
    </div>}
    {showResch&&<div style={{display:"flex",gap:6,width:"100%"}}><input style={{...S.input,flex:1}} type="date" value={newDate} onChange={e=>setNewDate(e.target.value)}/><button style={{...S.saveBtn,padding:"8px 12px",fontSize:12}} onClick={()=>{onReschedule(newDate);setShowResch(false);}}>OK</button></div>}
  </div>);
}

// ═══════════════════════ SEASONALITY ═══════════════════════
function Seasonality({d,crops,ico,getSeason}){
  const [view,setView]=useState("calendar");const cm=new Date().getMonth();
  const treeCount={};d.trees.forEach(t=>{treeCount[t.type]=(treeCount[t.type]||0)+(t.count||1);});
  const fruitTypes=crops.filter(c=>c.season&&c.season.some(v=>v>0));
  return(<div style={S.screen}>
    <h2 style={S.screenTitle}>📅 Estacionalidad</h2>
    <div style={{display:"flex",gap:6,marginBottom:12}}>
      <button style={{...S.pill,background:view==="calendar"?"#4CAF50":"#2E4A2E"}} onClick={()=>setView("calendar")}>📅 Calendario</button>
      <button style={{...S.pill,background:view==="forecast"?"#4CAF50":"#2E4A2E"}} onClick={()=>setView("forecast")}>📊 Pronóstico</button>
    </div>
    {view==="calendar"&&<>
      <div style={{display:"flex",gap:10,marginBottom:10,flexWrap:"wrap"}}>{[0,1,2,3].map(l=><div key={l} style={{display:"flex",alignItems:"center",gap:4,fontSize:11}}><div style={{width:14,height:14,borderRadius:3,background:SC2[l]}}/><span style={{color:C.m}}>{l===0?"No produce":SL[l]}</span></div>)}</div>
      <div style={{overflowX:"auto",WebkitOverflowScrolling:"touch",marginBottom:16}}>
        <table style={{borderCollapse:"collapse",width:"100%",minWidth:520,fontSize:11}}>
          <thead><tr><th style={{...S.th,minWidth:110,textAlign:"left",position:"sticky",left:0,background:C.bg,zIndex:2}}>Cultivo</th>{MONTHS_ES.map((m,i)=><th key={m} style={{...S.th,background:i===cm?"#2E7D32":"transparent",color:i===cm?"#fff":C.m}}>{m}</th>)}</tr></thead>
          <tbody>{fruitTypes.map(c=><tr key={c.name}><td style={{...S.td,fontWeight:600,position:"sticky",left:0,background:C.card,zIndex:1,whiteSpace:"nowrap"}}>{c.icon} {c.name}{treeCount[c.name]?<span style={{fontSize:9,color:C.m,marginLeft:3}}>({treeCount[c.name]})</span>:null}</td>{c.season.map((v,i)=><td key={i} style={{...S.td,textAlign:"center",background:i===cm?SBG[v]:"transparent"}}><div style={{width:24,height:24,borderRadius:4,background:SC2[v],display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:v===0?"#5a7a5a":"#fff"}}>{v===0?"—":v}</div></td>)}</tr>)}</tbody>
        </table>
      </div>
      {/* Current + Next 3 months */}
      <div style={{...S.card,borderLeft:"3px solid #7E57C2"}}>
        <div style={{fontSize:14,fontWeight:700,color:"#7E57C2",marginBottom:10}}>🗓️ Producción — Próximos 4 meses</div>
        {[0,1,2,3].map(offset=>{const mi=(cm+offset)%12;const active=fruitTypes.filter(c=>c.season[mi]>=1);const high=active.filter(c=>c.season[mi]>=2);
          return<div key={offset} style={{marginBottom:10,paddingBottom:8,borderBottom:offset<3?`1px solid ${C.border}`:"none"}}>
            <div style={{fontSize:13,fontWeight:700,color:offset===0?"#4CAF50":"#E8F5E9",marginBottom:4}}>{MONTHS_FULL[mi]}{offset===0?" (actual)":""}</div>
            {high.length>0?<div style={{display:"flex",flexWrap:"wrap",gap:4}}>{high.map(c=><span key={c.name} style={{background:SBG[c.season[mi]],border:`1px solid ${C.border}`,borderRadius:6,padding:"2px 8px",fontSize:11}}>{c.icon} {c.name} <span style={{color:SC2[c.season[mi]],fontWeight:600}}>{SL[c.season[mi]]}</span>{treeCount[c.name]?` (${treeCount[c.name]})`:""}</span>)}</div>:<span style={{fontSize:11,color:C.m}}>Sin producción media/alta</span>}
            {active.filter(c=>c.season[mi]===1).length>0&&<div style={{fontSize:10,color:C.m,marginTop:2}}>Baja: {active.filter(c=>c.season[mi]===1).map(c=>`${c.icon} ${c.name}`).join(", ")}</div>}
          </div>;
        })}
      </div>
    </>}
    {view==="forecast"&&<>
      <div style={{...S.card,borderLeft:"3px solid #FFB300",marginBottom:10}}>
        <div style={{fontSize:13,fontWeight:700,color:"#FFB300",marginBottom:4}}>📊 Pronóstico de Producción</div>
        <p style={{fontSize:11,color:C.m,margin:0}}>Estimación relativa de oferta por cultivo. Las barras representan el nivel de producción esperado cada mes, basado en la estacionalidad × cantidad de árboles que tenés registrados. Mientras más alta la barra, más fruta esperás ese mes.</p>
      </div>
      {fruitTypes.filter(c=>treeCount[c.name]>0).map(c=>{const trees=treeCount[c.name];const maxV=Math.max(...c.season);const activeMonths=c.season.filter(v=>v>0).length;const peakMonths=c.season.map((v,i)=>v===maxV&&maxV>0?MONTHS_ES[i]:null).filter(Boolean);
        return<div key={c.name} style={{...S.card,marginBottom:8}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontWeight:700}}>{c.icon} {c.name}</span><span style={{fontSize:12,color:C.m}}>{trees} árboles</span></div>
          <div style={{display:"flex",gap:2,alignItems:"end",height:50}}>{c.season.map((v,i)=>{const h=maxV>0?(v/maxV*100):0;return<div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}><div style={{width:"100%",height:Math.max(h*0.4,2),background:SC2[v],borderRadius:"3px 3px 0 0",border:i===cm?"2px solid #fff":"none"}}/><span style={{fontSize:8,color:i===cm?"#fff":C.m,fontWeight:i===cm?700:400}}>{MONTHS_ES[i]}</span></div>;})}</div>
          <div style={{fontSize:11,color:C.m,marginTop:6}}>Pico: {peakMonths.join(", ")} · Activos: {activeMonths}/12 · Producción relativa: {maxV>0?["","⬤","⬤⬤","⬤⬤⬤"][maxV]:"—"}</div>
        </div>;
      })}
      {fruitTypes.filter(c=>treeCount[c.name]>0).length===0&&<p style={S.empty}>Registra árboles para ver pronóstico.</p>}
    </>}
  </div>);
}

// ═══════════════════════ CHANGELOG ═══════════════════════
function ChangelogScreen(){return(<div style={S.screen}>
  <h2 style={S.screenTitle}>📄 Historial de Versiones</h2>
  {CHANGELOG.map(v=><div key={v.v} style={{...S.card,marginBottom:8,borderLeft:"3px solid #78909C"}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{fontWeight:700,color:"#E8F5E9"}}>v{v.v}</span><span style={{fontSize:11,color:C.m}}>{v.date}</span></div>
    {v.changes.map((c,i)=><div key={i} style={{fontSize:12,color:C.m,padding:"2px 0"}}>• {c}</div>)}
  </div>)}
</div>);}

// ═══════════════════════ INVENTORY ═══════════════════════
function Inventory({d,add,del,notify,isAdmin,cropNames,zones,ico}){
  const [zone,setZone]=useState("");const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({zone:zones[0]||"",type:cropNames[0]||"",count:1,health:"Bueno",notes:""});
  const filtered=zone?d.trees.filter(t=>t.zone===zone):d.trees;const summary={};filtered.forEach(t=>{summary[t.type]=(summary[t.type]||0)+(t.count||1);});
  const doSave=()=>{add("trees",{...form,count:+form.count});setShowAdd(false);setForm({zone:zones[0]||"",type:cropNames[0]||"",count:1,health:"Bueno",notes:""});};
  return(<div style={S.screen}>
    <h2 style={S.screenTitle}>🌳 Inventario</h2>
    <div style={S.filterRow}><select style={S.select} value={zone} onChange={e=>setZone(e.target.value)}><option value="">Todas zonas</option>{zones.map(z=><option key={z}>{z}</option>)}</select><button style={S.addBtn} onClick={()=>setShowAdd(true)}>+ Agregar</button></div>
    {Object.keys(summary).length>0&&<div style={S.card}><div style={{fontSize:13,fontWeight:600,color:C.al,marginBottom:8}}>Resumen</div>{Object.entries(summary).sort((a,b)=>b[1]-a[1]).map(([t,c])=><div key={t} style={S.sRow}><span>{ico(t)} {t}</span><span style={{fontWeight:700}}>{fmt(c)}</span></div>)}<div style={{...S.sRow,borderTop:`1px solid ${C.border}`,marginTop:6,paddingTop:6,fontWeight:700}}><span>Total</span><span>{fmt(Object.values(summary).reduce((a,b)=>a+b,0))}</span></div></div>}
    {showAdd&&<FC title="Agregar" onX={()=>setShowAdd(false)} onS={doSave}><F l="Zona"><select style={S.input} value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></F><F l="Tipo"><select style={S.input} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{cropNames.map(t=><option key={t}>{t}</option>)}</select></F><F l="Cantidad"><input style={S.input} type="number" min="1" value={form.count} onChange={e=>setForm({...form,count:+e.target.value})}/></F><F l="Salud"><select style={S.input} value={form.health} onChange={e=>setForm({...form,health:e.target.value})}>{["Excelente","Bueno","Regular","Malo"].map(h=><option key={h}>{h}</option>)}</select></F><F l="Notas"><input style={S.input} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></F></FC>}
    {filtered.map(t=><div key={t.id} style={S.listItem}><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:20}}>{ico(t.type)}</span><span style={{fontWeight:600}}>{t.type}</span><span style={S.badge}>{t.count||1}</span></div><div style={{fontSize:11,color:C.m}}>📍 {t.zone} · {t.health}{t.createdBy?` · 👤 ${t.createdBy}`:""}</div></div>{isAdmin&&<button style={S.iconBtn} onClick={()=>del("trees",t.id)}>🗑️</button>}</div>)}
    {filtered.length===0&&!showAdd&&<p style={S.empty}>No hay árboles.</p>}
  </div>);
}

// ═══════════════════════ EMPTY SPOTS ═══════════════════════
function EmptySpots({d,add,del,notify,cropNames,zones,ico}){
  const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({zone:zones[0]||"",count:1,plannedType:cropNames[0]||"",priority:"Media",notes:""});
  const doAdd=()=>{add("emptySpots",{...form,count:+form.count});setShowAdd(false);};
  const fill=async(id)=>{const item=d.emptySpots.find(e=>e.id===id);if(item)await fbSave("emptySpots",id,{...item,filled:true,filledDate:td()});notify("Sembrado ✅");};
  const byZone={};zones.forEach(z=>byZone[z]=d.emptySpots.filter(e=>e.zone===z&&!e.filled));
  return(<div style={S.screen}><h2 style={S.screenTitle}>🕳️ Espacios Vacíos</h2><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShowAdd(true)}>+ Registrar</button>
    {showAdd&&<FC title="Espacio" onX={()=>setShowAdd(false)} onS={doAdd}><F l="Zona"><select style={S.input} value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></F><F l="Cantidad"><input style={S.input} type="number" min="1" value={form.count} onChange={e=>setForm({...form,count:+e.target.value})}/></F><F l="Plantar"><select style={S.input} value={form.plannedType} onChange={e=>setForm({...form,plannedType:e.target.value})}>{cropNames.map(t=><option key={t}>{t}</option>)}</select></F><F l="Prioridad"><select style={S.input} value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{["Alta","Media","Baja"].map(p=><option key={p}>{p}</option>)}</select></F><F l="Notas"><input style={S.input} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></F></FC>}
    {zones.map(z=>{const sp=byZone[z];if(!sp||!sp.length)return null;return<div key={z} style={{marginBottom:12}}><div style={S.zoneHeader}>📍 {z} <span style={S.badge}>{sp.reduce((s,e)=>s+(e.count||1),0)}</span></div>{sp.map(s=><div key={s.id} style={S.listItem}><div style={{flex:1}}><div>{ico(s.plannedType)} {s.count} → {s.plannedType}</div><div style={{fontSize:11,color:C.m}}>{s.priority}{s.notes?` · ${s.notes}`:""}</div></div><button style={{...S.miniBtn,background:"#2E7D32"}} onClick={()=>fill(s.id)}>✅</button><button style={S.iconBtn} onClick={()=>del("emptySpots",s.id)}>🗑️</button></div>)}</div>;})}
  </div>);
}

// ═══════════════════════ COLLECTIONS ═══════════════════════
function Collections({d,add,del,notify,user,cropNames,zones,ico}){
  const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({date:td(),zone:zones[0]||"",type:cropNames[0]||"",qty:0,unit:UNITS[0],notes:""});
  const [fz,setFz]=useState("");const [fd,setFd]=useState("");
  const doAdd=()=>{if(+form.qty<=0){notify("⚠️ Cantidad");return;}add("collections",{...form,qty:+form.qty,collector:user.name});setShowAdd(false);setForm({...form,qty:0,notes:""});};
  let filtered=[...d.collections].sort((a,b)=>(b.date||"").localeCompare(a.date||""));if(fz)filtered=filtered.filter(c=>c.zone===fz);if(fd)filtered=filtered.filter(c=>c.date===fd);
  const todayC=d.collections.filter(c=>c.date===td());const byT={};todayC.forEach(c=>{byT[c.type]=(byT[c.type]||0)+c.qty;});
  return(<div style={S.screen}><h2 style={S.screenTitle}>🧺 Recolección</h2>
    {Object.keys(byT).length>0&&<div style={{...S.card,borderLeft:"3px solid #29B6F6"}}><div style={{fontSize:13,fontWeight:600,color:"#29B6F6",marginBottom:6}}>Hoy</div>{Object.entries(byT).map(([t,q])=><div key={t} style={S.sRow}><span>{ico(t)} {t}</span><span style={{fontWeight:700}}>{fmt(q)}</span></div>)}</div>}
    <button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShowAdd(true)}>+ Registrar</button>
    {showAdd&&<FC title="Recolección" onX={()=>setShowAdd(false)} onS={doAdd}><F l="Fecha"><input style={S.input} type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></F><F l="Zona"><select style={S.input} value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></F><F l="Fruta"><select style={S.input} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{cropNames.map(t=><option key={t}>{t}</option>)}</select></F><div style={{display:"flex",gap:8}}><F l="Cantidad"><input style={S.input} type="number" min="0" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})}/></F><F l="Unidad"><select style={S.input} value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>{UNITS.map(u2=><option key={u2}>{u2}</option>)}</select></F></div><F l="Notas"><input style={S.input} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></F></FC>}
    <div style={S.filterRow}><select style={S.select} value={fz} onChange={e=>setFz(e.target.value)}><option value="">Todas zonas</option>{zones.map(z=><option key={z}>{z}</option>)}</select><input style={{...S.select,flex:1}} type="date" value={fd} onChange={e=>setFd(e.target.value)}/></div>
    {filtered.slice(0,50).map(c=><div key={c.id} style={S.listItem}><div style={{flex:1}}><div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:18}}>{ico(c.type)}</span><span style={{fontWeight:600}}>{fmt(c.qty)} {c.unit} {c.type}</span></div><div style={{fontSize:11,color:C.m}}>📍 {c.zone} · 📅 {c.date} · 👤 {c.collector||c.createdBy||""}</div></div><button style={S.iconBtn} onClick={()=>del("collections",c.id)}>🗑️</button></div>)}
    {filtered.length===0&&<p style={S.empty}>No hay recolecciones.</p>}
  </div>);
}

// ═══════════════════════ SALES ═══════════════════════
function Sales({d,add,del,notify,isAdmin,cropNames,ico}){
  const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({date:td(),type:cropNames[0]||"",qty:0,unit:UNITS[0],pricePerUnit:0,buyer:"",notes:""});
  const doAdd=()=>{if(+form.qty<=0)return;const total=+form.qty*+form.pricePerUnit;add("sales",{...form,qty:+form.qty,pricePerUnit:+form.pricePerUnit,total});setShowAdd(false);};
  const mr=d.sales.filter(s=>new Date(s.date).getMonth()===new Date().getMonth()).reduce((s,x)=>s+(x.total||0),0);
  return(<div style={S.screen}><h2 style={S.screenTitle}>💰 Ventas</h2><div style={{...S.card,borderLeft:"3px solid #FFB300"}}><div style={{fontSize:12,color:"#FFB300",fontWeight:600}}>Mes</div><div style={{fontSize:24,fontWeight:700}}>{fmtUSD(mr)}</div></div><button style={{...S.addBtn,margin:"12px 0"}} onClick={()=>setShowAdd(true)}>+ Venta</button>
    {showAdd&&<FC title="Venta" onX={()=>setShowAdd(false)} onS={doAdd}><F l="Fecha"><input style={S.input} type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></F><F l="Producto"><select style={S.input} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{cropNames.map(t=><option key={t}>{t}</option>)}</select></F><div style={{display:"flex",gap:8}}><F l="Cantidad"><input style={S.input} type="number" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})}/></F><F l="Unidad"><select style={S.input} value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>{UNITS.map(u2=><option key={u2}>{u2}</option>)}</select></F></div><F l="$/unidad"><input style={S.input} type="number" step="0.01" value={form.pricePerUnit} onChange={e=>setForm({...form,pricePerUnit:e.target.value})}/></F>{form.qty>0&&form.pricePerUnit>0&&<div style={{fontSize:14,color:"#FFB300",fontWeight:600}}>Total: {fmtUSD(form.qty*form.pricePerUnit)}</div>}<F l="Comprador"><input style={S.input} value={form.buyer} onChange={e=>setForm({...form,buyer:e.target.value})}/></F></FC>}
    {[...d.sales].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,50).map(s=><div key={s.id} style={S.listItem}><div style={{flex:1}}><div>{ico(s.type)} {fmt(s.qty)} {s.unit} {s.type}</div><div style={{fontSize:11,color:C.m}}>📅 {s.date} · {fmtUSD(s.pricePerUnit)}/{s.unit}{s.buyer?` · ${s.buyer}`:""}</div></div><div style={{fontWeight:700,color:"#FFB300",minWidth:65,textAlign:"right"}}>{fmtUSD(s.total)}</div>{isAdmin&&<button style={S.iconBtn} onClick={()=>del("sales",s.id)}>🗑️</button>}</div>)}</div>);
}

// ═══════════════════════ SHRINKAGE ═══════════════════════
function Shrinkage({d,ico}){const byType={};d.collections.forEach(c=>{if(!byType[c.type])byType[c.type]={col:0,sold:0};byType[c.type].col+=c.qty;});d.sales.forEach(s=>{if(!byType[s.type])byType[s.type]={col:0,sold:0};byType[s.type].sold+=s.qty;});const rows=Object.entries(byType).map(([t,v])=>{const sh=v.col-v.sold;const pct=v.col>0?(sh/v.col*100):0;return{t,...v,sh,pct};}).sort((a,b)=>b.pct-a.pct);const tc=rows.reduce((s,r)=>s+r.col,0);const ts=rows.reduce((s,r)=>s+r.sold,0);const tp=tc>0?((tc-ts)/tc*100):0;
  return(<div style={S.screen}><h2 style={S.screenTitle}>📉 Merma</h2><div style={{...S.card,borderLeft:`3px solid ${tp>15?"#E53935":tp>5?"#FF8F00":"#4CAF50"}`}}><div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{fontSize:12,color:C.m}}>Merma general</div><div style={{fontSize:28,fontWeight:700,color:tp>15?"#E53935":tp>5?"#FF8F00":"#4CAF50"}}>{tp.toFixed(1)}%</div></div><div style={{textAlign:"right",fontSize:12,color:C.m}}><div>Rec: {fmt(tc)}</div><div>Vend: {fmt(ts)}</div></div></div></div>{rows.map(r=><div key={r.t} style={S.listItem}><div style={{flex:1}}><div>{ico(r.t)} {r.t}</div><div style={{fontSize:11,color:C.m}}>Rec: {fmt(r.col)} Vend: {fmt(r.sold)}</div><div style={{marginTop:4,height:6,borderRadius:3,background:"#1a2b1a",overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(100,r.col>0?(r.sold/r.col*100):0)}%`,background:r.pct>15?"#E53935":r.pct>5?"#FF8F00":"#4CAF50",borderRadius:3}}/></div></div><div style={{fontWeight:700,color:r.pct>15?"#E53935":r.pct>5?"#FF8F00":"#4CAF50",minWidth:55,textAlign:"right"}}>{r.pct.toFixed(1)}%</div></div>)}{rows.length===0&&<p style={S.empty}>Registra datos primero.</p>}</div>);
}

// ═══════════════════════ NUTRITION/PESTS ═══════════════════════
function NP({d,add,del,notify,t,user,zones}){const isN=t==="nutrition";const key=isN?"nutrition":"pests";const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({date:td(),zone:zones[0]||"",product:"",method:"",cost:0,notes:""});
  const doAdd=()=>{add(key,{...form,cost:+form.cost});setShowAdd(false);setForm({date:td(),zone:zones[0]||"",product:"",method:"",cost:0,notes:""});};const sorted=[...d[key]].sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  return(<div style={S.screen}><h2 style={S.screenTitle}>{isN?"🧪 Nutrición":"🐛 Plagas"}</h2><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShowAdd(true)}>+ Registrar</button>
    {showAdd&&<FC title={isN?"Aplicación":"Tratamiento"} onX={()=>setShowAdd(false)} onS={doAdd}><F l="Fecha"><input style={S.input} type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></F><F l="Zona"><select style={S.input} value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}>{zones.map(z=><option key={z}>{z}</option>)}</select></F><F l={isN?"Fertilizante":"Plaguicida"}><input style={S.input} value={form.product} onChange={e=>setForm({...form,product:e.target.value})}/></F><F l="Método"><input style={S.input} value={form.method} onChange={e=>setForm({...form,method:e.target.value})}/></F><F l="Costo ($)"><input style={S.input} type="number" step="0.01" value={form.cost} onChange={e=>setForm({...form,cost:e.target.value})}/></F><F l="Notas"><input style={S.input} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></F></FC>}
    {sorted.slice(0,50).map(x=><div key={x.id} style={S.listItem}><div style={{flex:1}}><div style={{fontWeight:600}}>{x.product||"—"}</div><div style={{fontSize:11,color:C.m}}>📍 {x.zone} · 📅 {x.date}{x.cost?` · ${fmtUSD(x.cost)}`:""} · 👤 {x.createdBy||""}</div></div><button style={S.iconBtn} onClick={()=>del(key,x.id)}>🗑️</button></div>)}{sorted.length===0&&<p style={S.empty}>No hay registros.</p>}</div>);
}

// ═══════════════════════ EXPENSES ═══════════════════════
function Expenses({d,add,del,notify,isAdmin,zones}){const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({date:td(),category:EXPENSE_CATS[0],description:"",amount:0,zone:"",notes:""});
  const doAdd=()=>{if(+form.amount<=0)return;add("expenses",{...form,amount:+form.amount});setShowAdd(false);setForm({...form,description:"",amount:0,notes:""});};const sorted=[...d.expenses].sort((a,b)=>(b.date||"").localeCompare(a.date||""));const cm=new Date().getMonth();const mt=d.expenses.filter(e=>new Date(e.date).getMonth()===cm).reduce((s,x)=>s+(x.amount||0),0);const mr=d.sales.filter(s=>new Date(s.date).getMonth()===cm).reduce((s,x)=>s+(x.total||0),0);
  return(<div style={S.screen}><h2 style={S.screenTitle}>📊 Gastos</h2><div style={{display:"flex",gap:8,marginBottom:12}}><div style={{...S.card,flex:1,borderLeft:"3px solid #78909C"}}><div style={{fontSize:11,color:C.m}}>Gastos</div><div style={{fontSize:20,fontWeight:700,color:"#E53935"}}>{fmtUSD(mt)}</div></div><div style={{...S.card,flex:1,borderLeft:`3px solid ${mr-mt>=0?"#4CAF50":"#E53935"}`}}><div style={{fontSize:11,color:C.m}}>Utilidad</div><div style={{fontSize:20,fontWeight:700,color:mr-mt>=0?"#4CAF50":"#E53935"}}>{fmtUSD(mr-mt)}</div></div></div>
    {isAdmin&&<><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShowAdd(true)}>+ Gasto</button>{showAdd&&<FC title="Gasto" onX={()=>setShowAdd(false)} onS={doAdd}><F l="Fecha"><input style={S.input} type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></F><F l="Categoría"><select style={S.input} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{EXPENSE_CATS.map(c=><option key={c}>{c}</option>)}</select></F><F l="Zona"><select style={S.input} value={form.zone} onChange={e=>setForm({...form,zone:e.target.value})}><option value="">Toda la finca</option>{zones.map(z=><option key={z}>{z}</option>)}</select></F><F l="Descripción"><input style={S.input} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></F><F l="Monto ($)"><input style={S.input} type="number" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></F></FC>}</>}
    {sorted.slice(0,50).map(e=><div key={e.id} style={S.listItem}><div style={{flex:1}}><div style={{fontWeight:600}}>{e.description||e.category}</div><div style={{fontSize:11,color:C.m}}>📅 {e.date} · {e.category}</div></div><div style={{fontWeight:700,color:"#E53935",minWidth:60,textAlign:"right"}}>{fmtUSD(e.amount)}</div>{isAdmin&&<button style={S.iconBtn} onClick={()=>del("expenses",e.id)}>🗑️</button>}</div>)}</div>);
}

// ═══════════════════════ MARKET PRICES ═══════════════════════
function MarketPrices({d,add,del,notify,isAdmin,cropNames,ico}){const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({date:td(),type:cropNames[0]||"",marketPrice:0,unit:UNITS[0],source:""});
  const doAdd=()=>{add("marketPrices",{...form,marketPrice:+form.marketPrice});setShowAdd(false);};
  const avgS={};d.sales.forEach(s=>{if(!avgS[s.type])avgS[s.type]={t:0,q:0};avgS[s.type].t+=s.total||0;avgS[s.type].q+=s.qty;});const latest={};[...d.marketPrices].sort((a,b)=>(a.date||"").localeCompare(b.date||"")).forEach(p=>{latest[p.type]=p;});const comps=Object.keys(latest).map(type=>{const mp=latest[type];const avg=avgS[type];const yp=avg?avg.t/avg.q:0;const pct=mp.marketPrice>0?((yp-mp.marketPrice)/mp.marketPrice*100):0;return{type,mp:mp.marketPrice,unit:mp.unit,yp,pct};});
  return(<div style={S.screen}><h2 style={S.screenTitle}>📈 Precios Mercado</h2>
    {comps.length>0&&<div style={S.card}><div style={{fontSize:13,fontWeight:600,color:"#26A69A",marginBottom:8}}>Tu precio vs Mercado</div>{comps.map(c=><div key={c.type} style={S.sRow}><div style={{flex:1}}><div>{ico(c.type)} {c.type}</div><div style={{fontSize:10,color:C.m}}>Mdo: {fmtUSD(c.mp)} · Tuyo: {fmtUSD(c.yp)}</div></div><span style={{fontWeight:700,color:c.pct>=0?"#4CAF50":"#E53935"}}>{c.pct>=0?"+":""}{c.pct.toFixed(1)}%</span></div>)}</div>}
    {isAdmin&&<><button style={{...S.addBtn,margin:"12px 0"}} onClick={()=>setShowAdd(true)}>+ Precio</button>{showAdd&&<FC title="Precio" onX={()=>setShowAdd(false)} onS={doAdd}><F l="Fecha"><input style={S.input} type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></F><F l="Producto"><select style={S.input} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>{cropNames.map(t=><option key={t}>{t}</option>)}</select></F><div style={{display:"flex",gap:8}}><F l="Precio ($)"><input style={S.input} type="number" step="0.01" value={form.marketPrice} onChange={e=>setForm({...form,marketPrice:e.target.value})}/></F><F l="Unidad"><select style={S.input} value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>{UNITS.map(u2=><option key={u2}>{u2}</option>)}</select></F></div><F l="Fuente"><input style={S.input} value={form.source} onChange={e=>setForm({...form,source:e.target.value})} placeholder="La Tiendona, MAG..."/></F></FC>}</>}
    {[...d.marketPrices].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(p=><div key={p.id} style={S.listItem}><div style={{flex:1}}><div>{ico(p.type)} {p.type} — {fmtUSD(p.marketPrice)}/{p.unit}</div><div style={{fontSize:11,color:C.m}}>{p.date}{p.source?` · ${p.source}`:""}</div></div>{isAdmin&&<button style={S.iconBtn} onClick={()=>del("marketPrices",p.id)}>🗑️</button>}</div>)}</div>);
}

// ═══════════════════════ PRODUCTIVITY ═══════════════════════
function Productivity({d,zones,ico}){const tByZ={};zones.forEach(z=>{tByZ[z]={};d.trees.filter(t=>t.zone===z).forEach(t=>{tByZ[z][t.type]=(tByZ[z][t.type]||0)+(t.count||1);});});const cByZT={};d.collections.forEach(c=>{const k=`${c.zone}|${c.type}`;cByZT[k]=(cByZT[k]||0)+c.qty;});
  return(<div style={S.screen}><h2 style={S.screenTitle}>🎯 Productividad</h2>{zones.map(z=>{const types=Object.keys(tByZ[z]);if(!types.length)return<div key={z} style={{marginBottom:12}}><div style={S.zoneHeader}>📍 {z}</div><p style={{fontSize:12,color:C.m}}>Sin árboles</p></div>;return<div key={z} style={{marginBottom:12}}><div style={S.zoneHeader}>📍 {z}</div>{types.sort().map(type=>{const trees=tByZ[z][type];const col=cByZT[`${z}|${type}`]||0;return<div key={type} style={{...S.listItem,flexDirection:"column",gap:4}}><div style={{display:"flex",justifyContent:"space-between",width:"100%"}}><span>{ico(type)} {type}</span><span style={S.badge}>{trees}</span></div><div style={{display:"flex",justifyContent:"space-between",width:"100%",fontSize:12,color:C.m}}><span>Rec: {fmt(col)}</span><span style={{color:C.al,fontWeight:600}}>~{(trees>0?col/trees:0).toFixed(1)}/árbol</span></div></div>;})}</div>})}</div>);
}

// ═══════════════════════ DASHBOARD ═══════════════════════
function Dashboard({d,crops,zones,ico,getSeason}){const cm=new Date().getMonth();const cy=new Date().getFullYear();const isM=(dt)=>{const x=new Date(dt);return x.getMonth()===cm&&x.getFullYear()===cy;};
  const tt=d.trees.reduce((s,t)=>s+(t.count||1),0);const mS=d.sales.filter(s=>isM(s.date));const mE=d.expenses.filter(e=>isM(e.date));
  const rev=mS.reduce((s,x)=>s+(x.total||0),0);const exp=mE.reduce((s,x)=>s+(x.amount||0),0);const nc=d.nutrition.filter(v=>isM(v.date)).reduce((s,x)=>s+(x.cost||0),0);const pc=d.pests.filter(v=>isM(v.date)).reduce((s,x)=>s+(x.cost||0),0);const profit=rev-(exp+nc+pc);
  const colT=d.collections.filter(c=>isM(c.date)).reduce((s,c)=>s+c.qty,0);const soldT=mS.reduce((s,x)=>s+x.qty,0);const sp=colT>0?((colT-soldT)/colT*100):0;
  const tasksDone=d.tasks.filter(t=>isM(t.doneAt)).length;const tasksPending=d.tasks.filter(t=>t.status!=="done"&&t.date<=td()).length;
  return(<div style={S.screen}><h2 style={S.screenTitle}>📋 {MONTHS_FULL[cm]} {cy}</h2>
    <div style={{...S.card,borderLeft:"3px solid #4CAF50",marginBottom:8}}><div style={{fontSize:13,fontWeight:600,color:C.al,marginBottom:8}}>Financiero</div><div style={S.sRow}><span>💰 Ingresos</span><span style={{color:"#4CAF50",fontWeight:700}}>{fmtUSD(rev)}</span></div><div style={S.sRow}><span>📊 Gastos</span><span style={{color:"#E53935"}}>{fmtUSD(exp)}</span></div><div style={S.sRow}><span>🧪+🐛 Insumos</span><span style={{color:"#E53935"}}>{fmtUSD(nc+pc)}</span></div><div style={{...S.sRow,borderTop:`1px solid ${C.border}`,paddingTop:6,marginTop:4}}><span style={{fontWeight:700}}>Utilidad</span><span style={{fontWeight:700,fontSize:18,color:profit>=0?"#4CAF50":"#E53935"}}>{fmtUSD(profit)}</span></div></div>
    <div style={{display:"flex",gap:8,marginBottom:8}}>
      <div style={{...S.card,flex:1,borderLeft:`3px solid ${sp>15?"#E53935":"#4CAF50"}`}}><div style={{fontSize:11,color:C.m}}>Merma</div><div style={{fontSize:18,fontWeight:700,color:sp>15?"#E53935":"#4CAF50"}}>{sp.toFixed(1)}%</div></div>
      <div style={{...S.card,flex:1,borderLeft:"3px solid #FF8F00"}}><div style={{fontSize:11,color:C.m}}>Tareas</div><div style={{fontSize:12}}><span style={{color:"#4CAF50"}}>{tasksDone} hechas</span> · <span style={{color:"#FF8F00"}}>{tasksPending} pend.</span></div></div>
    </div>
  </div>);
}

// ═══════════════════════ USER MGMT ═══════════════════════
function UserMgmt({notify}){
  const [users,setUsers]=useState([]);const [showAdd,setShowAdd]=useState(false);const [form,setForm]=useState({name:"",pin:"",role:"worker"});
  useEffect(()=>{const u=onSnapshot(collection(db,"users"),(snap)=>{const i=[];snap.forEach(d=>i.push({id:d.id,...d.data()}));setUsers(i);});return u;},[]);
  const add=async()=>{if(!form.name.trim()||form.pin.length!==4){notify("⚠️ Nombre y PIN 4 dígitos");return;}if(users.find(u=>u.pin===form.pin)){notify("⚠️ PIN en uso");return;}const id="user_"+uid();await setDoc(doc(db,"users",id),{name:form.name.trim(),pin:form.pin,role:form.role,createdAt:new Date().toISOString()});notify("Creado ✅");setShowAdd(false);setForm({name:"",pin:"",role:"worker"});};
  const del=async(id)=>{if(id==="admin"){notify("⚠️ No se puede");return;}await deleteDoc(doc(db,"users",id));notify("Eliminado 🗑️");};
  return(<div style={S.screen}><h2 style={S.screenTitle}>👥 Usuarios</h2><button style={{...S.addBtn,marginBottom:12}} onClick={()=>setShowAdd(true)}>+ Nuevo</button>
    {showAdd&&<FC title="Nuevo Usuario" onX={()=>setShowAdd(false)} onS={add}><F l="Nombre"><input style={S.input} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></F><F l="PIN"><input style={{...S.input,fontSize:20,textAlign:"center",letterSpacing:10}} type="tel" maxLength={4} value={form.pin} onChange={e=>setForm({...form,pin:e.target.value.replace(/\D/g,"")})}/></F><F l="Rol"><select style={S.input} value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="worker">Trabajador</option><option value="admin">Admin</option></select></F></FC>}
    {users.map(u=><div key={u.id} style={S.listItem}><div style={{flex:1}}><div style={{fontWeight:600}}>👤 {u.name}</div><div style={{fontSize:11,color:C.m}}>PIN: {u.pin} · {u.role==="admin"?"🔐 Admin":"👷 Trabajador"}</div></div>{u.id!=="admin"&&<button style={S.iconBtn} onClick={()=>del(u.id)}>🗑️</button>}</div>)}
  </div>);
}

// ═══════════════════════ SHARED ═══════════════════════
function FC({title,children,onX,onS}){return<div style={S.formCard}><h3 style={{fontSize:16,fontWeight:700,margin:"0 0 10px"}}>{title}</h3>{children}<div style={{display:"flex",gap:8,marginTop:12}}><button style={S.cancelBtn} onClick={onX}>Cancelar</button><button style={S.saveBtn} onClick={onS}>💾 Guardar</button></div></div>;}
function F({l,children}){return<div style={{marginBottom:2}}><label style={S.label}>{l}</label>{children}</div>;}

// ═══════════════════════ STYLES ═══════════════════════
const S={
  app:{minHeight:"100vh",background:`linear-gradient(180deg,${C.bg},#081208)`,color:C.text,fontFamily:"-apple-system,'Segoe UI',system-ui,sans-serif",maxWidth:480,margin:"0 auto",padding:"0 12px",WebkitFontSmoothing:"antialiased"},
  loadWrap:{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"100vh"},
  loader:{width:36,height:36,border:"3px solid #2E4A2E",borderTop:"3px solid #4CAF50",borderRadius:"50%",animation:"spin 0.8s linear infinite"},
  toast:{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",background:"#2E7D32",color:"#fff",padding:"10px 20px",borderRadius:8,fontSize:14,fontWeight:600,zIndex:9999,boxShadow:"0 4px 20px rgba(0,0,0,0.5)"},
  backBtn:{background:"none",border:"none",color:C.al,fontSize:15,padding:"0",cursor:"pointer",fontWeight:600},
  screen:{paddingTop:8,paddingBottom:20},heroWrap:{textAlign:"center",padding:"20px 0 14px"},heroTitle:{fontSize:26,fontWeight:800,margin:"0 0 2px",letterSpacing:"-0.5px"},heroSub:{fontSize:13,color:C.m,margin:0},
  statsRow:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:6,marginBottom:12},
  statCard:{background:C.card,borderRadius:10,padding:"10px 6px",textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:2,border:`1px solid ${C.border}`},
  moduleGrid:{display:"flex",flexDirection:"column",gap:6},
  moduleCard:{display:"flex",alignItems:"center",gap:10,background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",cursor:"pointer",textAlign:"left",width:"100%",color:C.text},
  screenTitle:{fontSize:20,fontWeight:800,margin:"0 0 12px"},filterRow:{display:"flex",gap:8,marginBottom:10},
  select:{background:C.ib,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 10px",color:C.text,fontSize:13,flex:1,outline:"none"},
  addBtn:{background:"linear-gradient(135deg,#2E7D32,#4CAF50)",border:"none",borderRadius:8,padding:"10px 18px",color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer"},
  formCard:{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16,marginBottom:12},
  label:{display:"block",fontSize:11,fontWeight:600,color:C.m,margin:"8px 0 3px",textTransform:"uppercase",letterSpacing:"0.5px"},
  input:{width:"100%",background:C.ib,border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 10px",color:C.text,fontSize:14,outline:"none",boxSizing:"border-box"},
  cancelBtn:{flex:1,background:"transparent",border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 0",color:C.m,fontSize:13,cursor:"pointer"},
  saveBtn:{flex:1,background:"linear-gradient(135deg,#2E7D32,#4CAF50)",border:"none",borderRadius:8,padding:"9px 0",color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer"},
  listItem:{display:"flex",alignItems:"center",gap:8,background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px",marginBottom:4},
  badge:{background:"#2E4A2E",color:C.al,fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:10,marginLeft:4},
  iconBtn:{background:"none",border:"none",fontSize:16,cursor:"pointer",padding:4,opacity:0.6},
  miniBtn:{background:"#2E4A2E",border:"none",borderRadius:6,padding:"4px 8px",color:C.text,fontSize:11,cursor:"pointer",fontWeight:600,whiteSpace:"nowrap"},
  card:{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:12,marginBottom:8},
  sRow:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"3px 0",fontSize:13},
  zoneHeader:{fontSize:14,fontWeight:700,color:C.al,padding:"8px 0 4px",display:"flex",alignItems:"center",gap:6},
  empty:{textAlign:"center",color:C.m,fontSize:13,padding:"30px 10px"},
  pill:{border:"none",borderRadius:20,padding:"7px 16px",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer"},
  th:{padding:"6px 4px",fontWeight:600,fontSize:10,color:C.m,textAlign:"center",borderBottom:`1px solid ${C.border}`},
  td:{padding:"5px 3px",borderBottom:`1px solid ${C.border}`,fontSize:12},
};
