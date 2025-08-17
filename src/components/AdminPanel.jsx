import React, { useEffect, useMemo, useState } from "react";
import { db } from "../lib/firebase";
import {
  addDoc, collection, getDocs, onSnapshot, orderBy, query, serverTimestamp
} from "firebase/firestore";
import { useAuth } from "../context/AuthContext";

export default function AdminPanel(){
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [users, setUsers] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // form routine
  const [rName, setRName] = useState("");
  const [rGoal, setRGoal] = useState("recomposicion");
  const [rDaysText, setRDaysText] = useState("Lunes: Sentadilla 3x10, Press 3x10\nMiércoles: Remo 3x10, Zancadas 3x12");

  // form assignment
  const [selectedUid, setSelectedUid] = useState("");
  const [selectedRoutine, setSelectedRoutine] = useState("");

  useEffect(()=>{
    if(!isAdmin) return;
    const qUsers = query(collection(db, "users"));
    const unsubUsers = onSnapshot(qUsers, (snap)=>{
      setUsers(snap.docs.map(d=>({id:d.id, ...d.data()})));
    });
    const qRoutines = query(collection(db, "routines"), orderBy("createdAt","desc"));
    const unsubRoutines = onSnapshot(qRoutines, (snap)=>{
      setRoutines(snap.docs.map(d=>({id:d.id, ...d.data()})));
    });
    const qAssign = query(collection(db, "assignments"), orderBy("assignedAt","desc"));
    const unsubAssign = onSnapshot(qAssign, (snap)=>{
      setAssignments(snap.docs.map(d=>({id:d.id, ...d.data()})));
    });
    return ()=>{unsubUsers();unsubRoutines();unsubAssign();}
  }, [isAdmin]);

  if(!isAdmin) return <div className="card"><b>No autorizado.</b></div>;

  const parseDays = () => {
    // convierte multilineas "Día: ejercicio1; ejercicio2" en estructura
    const days = [];
    rDaysText.split(/\n+/).map(line=>line.trim()).filter(Boolean).forEach(line=>{
      const [day, rest] = line.split(":");
      const blocks = (rest||"").split(",").map(s=>s.trim()).filter(Boolean);
      days.push({ day: (day||"").trim(), blocks });
    });
    return days;
  };

  const createRoutine = async () => {
    if(!rName.trim()) return alert("Nombre requerido");
    await addDoc(collection(db, "routines"), {
      name: rName.trim(),
      goal: rGoal,
      days: parseDays(),
      createdAt: serverTimestamp(),
    });
    setRName(""); setRDaysText("");
  };

  const assignRoutine = async () => {
    if(!selectedUid || !selectedRoutine) return alert("Selecciona usuario y rutina");
    await addDoc(collection(db, "assignments"), {
      userId: selectedUid,
      routineId: selectedRoutine,
      assignedAt: serverTimestamp(),
    });
    setSelectedUid(""); setSelectedRoutine("");
  };

  return (
    <div className="container" style={{display:'grid', gap:16}}>
      <div className="card">
        <h3>Crear rutina</h3>
        <div style={{display:'grid', gap:8, marginTop:8}}>
          <input className="input" placeholder="Nombre de rutina" value={rName} onChange={e=>setRName(e.target.value)} />
          <select className="input" value={rGoal} onChange={e=>setRGoal(e.target.value)}>
            <option value="fuerza">Fuerza</option>
            <option value="hipertrofia">Hipertrofia</option>
            <option value="resistencia">Resistencia</option>
            <option value="recomposicion">Recomposición</option>
          </select>
          <textarea className="input" rows="6" placeholder={"Formato:
Lunes: Sentadilla 3x10, Press 3x10
Miércoles: Remo 3x10, Zancadas 3x12"} value={rDaysText} onChange={e=>setRDaysText(e.target.value)} />
          <button className="btn" onClick={createRoutine}>Guardar rutina</button>
        </div>
      </div>

      <div className="card">
        <h3>Asignar rutina a usuario</h3>
        <div style={{display:'grid', gap:8, marginTop:8}}>
          <select className="input" value={selectedUid} onChange={e=>setSelectedUid(e.target.value)}>
            <option value="">Selecciona usuario…</option>
            {users.map(u=>(<option key={u.id} value={u.id}>{u.displayName || u.email} ({u.role||"user"})</option>))}
          </select>
          <select className="input" value={selectedRoutine} onChange={e=>setSelectedRoutine(e.target.value)}>
            <option value="">Selecciona rutina…</option>
            {routines.map(r=>(<option key={r.id} value={r.id}>{r.name} — {r.goal}</option>))}
          </select>
          <button className="btn" onClick={assignRoutine}>Asignar</button>
        </div>
      </div>

      <div className="card">
        <h3>Usuarios ({users.length})</h3>
        <table className="table">
          <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th></tr></thead>
          <tbody>
            {users.map(u=>(
              <tr key={u.id}>
                <td>{u.displayName || "—"}</td>
                <td>{u.email}</td>
                <td><span className="badge">{u.role||"user"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Rutinas ({routines.length})</h3>
        <table className="table">
          <thead><tr><th>Nombre</th><th>Objetivo</th><th>Días</th></tr></thead>
          <tbody>
            {routines.map(r=> (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.goal}</td>
                <td>{(r.days||[]).map(d=>d.day).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Asignaciones ({assignments.length})</h3>
        <table className="table">
          <thead><tr><th>Usuario</th><th>Rutina</th><th>Fecha</th></tr></thead>
          <tbody>
            {assignments.map(a=> (
              <tr key={a.id}>
                <td>{a.userId}</td>
                <td>{a.routineId}</td>
                <td>{a.assignedAt?.toDate ? a.assignedAt.toDate().toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{fontSize:12, color:'#6b7280'}}>Nota: por simplicidad mostramos IDs; en producción haríamos un join para mostrar nombres.</p>
      </div>
    </div>
  );
}
