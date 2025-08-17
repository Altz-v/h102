import React, { useState } from "react";
import "./styles/index.css";
import { useAuth } from "./context/AuthContext.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import MyRoutines from "./components/MyRoutines.jsx";

export default function App(){
  const { profile, logout } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [tab, setTab] = useState(isAdmin ? "admin" : "mis");
  const tabs = [
    ...(isAdmin ? [{key:"admin", label:"Admin"}] : []),
    {key:"mis", label:"Mis rutinas"},
  ];

  return (
    <div>
      <div className="header">
        <div className="container" style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 16px'}}>
          <div style={{display:'flex', gap:8, alignItems:'center'}}>
            <div style={{width:36, height:36, borderRadius:12, background:'#4f46e5'}}/>
            <div>
              <div style={{fontWeight:600}}>FitCoach CL</div>
              <div style={{fontSize:12, color:'#6b7280'}}>Usuarios & Admin (Firebase)</div>
            </div>
          </div>
          <div style={{display:'flex', gap:8, alignItems:'center'}}>
            <span className="badge">{isAdmin ? "admin" : "usuario"}</span>
            <button className="btn" onClick={logout}>Salir</button>
          </div>
        </div>
        <div className="container" style={{padding:'8px 16px'}}>
          <nav>
            {tabs.map(t => (
              <button key={t.key} className={"tab " + (tab===t.key ? "active": "")} onClick={()=>setTab(t.key)}>{t.label}</button>
            ))}
          </nav>
        </div>
      </div>

      <main style={{paddingTop:12}}>
        {tab==="admin" && isAdmin && <AdminPanel />}
        {tab==="mis" && <MyRoutines />}
      </main>

      <div className="container footer">
        <p>Para marcar admins: en Firestore → users/{'{uid}'} → role = "admin". Mantén solo dos cuentas con ese rol.</p>
      </div>
    </div>
  );
}
