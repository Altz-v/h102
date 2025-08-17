import React, { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";

export default function MyRoutines(){
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    if(!user) return;
    const q = query(collection(db, "assignments"), where("userId","==", user.uid));
    const unsub = onSnapshot(q, async (snap)=>{
      const rows = [];
      for (const d of snap.docs) {
        const a = { id: d.id, ...d.data() };
        // join routine
        try {
          const rRef = doc(db, "routines", a.routineId);
          const rSnap = await getDoc(rRef);
          rows.push({ ...a, routine: rSnap.exists() ? rSnap.data() : null });
        } catch(e){ rows.push(a); }
      }
      setItems(rows);
      setLoading(false);
    });
    return ()=>unsub();
  }, [user]);

  if(loading) return <div className="container"><p>Cargando mis rutinas…</p></div>;

  return (
    <div className="container" style={{display:'grid', gap:16}}>
      <div className="card">
        <h3>Mis rutinas asignadas</h3>
        {items.length === 0 ? <p>No tienes rutinas asignadas aún.</p> :
          items.map((it)=> (
            <div key={it.id} className="card" style={{marginTop:12}}>
              <p><b>{it.routine?.name || it.routineId}</b> — {it.routine?.goal || "objetivo"}</p>
              <div style={{marginTop:8}}>
                {(it.routine?.days || []).map((d,idx)=>(
                  <div key={idx} style={{marginBottom:8}}>
                    <b>{d.day}:</b> {(d.blocks||[]).join(", ")}
                  </div>
                ))}
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}
