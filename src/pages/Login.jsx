import { useState } from "react";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(
      "Intentando entrar con: ",
      username,
      "Modo registro: ",
      isRegister,
    );
  };

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h2>{isRegister ? "Crear Cuenta" : "Iniciar Sesión"}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nombre de usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ padding: "10px", marginBottom: "10px" }}
        />
        <br />
        <button type="submit" style={{ padding: "10px 20px" }}>
          {isRegister ? "Registrarse" : "Entrar"}
        </button>
      </form>

      <p
        onClick={() => setIsRegister(!isRegister)}
        style={{ cursor: "pointer", color: "blue" }}
      >
        {isRegister
          ? "¿Ya tienes cuenta? Entra aquí"
          : "¿No tienes cuenta? Regístrate"}
      </p>
    </div>
  );
}
