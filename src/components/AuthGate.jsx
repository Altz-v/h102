import React, { useState } from "react";
import { auth } from "../lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { useAuth } from "../context/AuthContext";

export default function AuthGate({ children }) {
  const { user, profile, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");

  if (loading) return <div className="container"><p>Cargando sesión…</p></div>;
  if (user && profile) return <>{children}</>;

  const submit = async () => {
    try {
      setError("");
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, pass);
      } else {
        await signInWithEmailAndPassword(auth, email, pass);
      }
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="container" style={{minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div className="card" style={{width:380}}>
        <h2>{isRegister ? "Crear cuenta" : "Iniciar sesión"}</h2>
        <div style={{display:'grid', gap:8, marginTop:8}}>
          <input className="input" placeholder="Email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <input className="input" placeholder="Contraseña" type="password" value={pass} onChange={(e)=>setPass(e.target.value)} />
          {error && <p style={{color:'#dc2626', fontSize:12}}>{error}</p>}
          <button className="btn" onClick={submit}>{isRegister ? "Registrarme" : "Entrar"}</button>
          <button className="btn" onClick={()=>setIsRegister(!isRegister)}>
            {isRegister ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate"}
          </button>
        </div>
      </div>
    </div>
  );
}
