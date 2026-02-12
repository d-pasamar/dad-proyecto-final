// src/pages/Login.jsx

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

// Estilos
import "../assets/css/Auth.css";
// Logo
import logoImg from "../assets/icon.png";

/**
 * Componente de Inicio de Sesión.
 * Maneja la entrada del usuario, validaciones básicas y comunicación con el AuthContext.
 */
export default function Login() {
  const [name, setName] = useState(""); // Captura el texto del input
  const [error, setError] = useState(""); // Almacena mensajes de error para el usuario
  const [loading, setLoading] = useState(false); // Control el estado visual "espera"

  // Hooks de React y Contexto
  const { login } = useAuth(); // Se extrae la función login del contexto global
  const navigate = useNavigate(); // Hook para redirigir al usuario tras el éxito

  /**
   * Handler del envío del formulario.
   * @param {Event} e - Evento de submit del formulario.
   */
  const handleSubmit = async (e) => {
    e.preventDefault(); // Evita que la página se recargue
    setError(""); // Limpieza de errores previos

    // Validaciones
    if (!name.trim()) {
      setError("Por favor, introduce tu nombre");
      return;
    }

    if (name.trim().length < 3) {
      setError("El nombre debe tener al menos 3 caracteres");
      return;
    }

    // Activamos estado de carga para feedback visual (deshabilitar botones, etc.)
    setLoading(true);

    try {
      // Intento de Login: Se llama a la función del Contexto
      // Esta función a su vez llama al authService -> supabaseClient
      const result = await login(name);
      // console.log("Usuario recibido:", result);

      // Gestión de la respuesta
      if (result && result.id) {
        // Si el login es correcto, se navega a la ruta principal
        // console.log("Intentando navegar...");
        navigate("/dashboard");
        // console.log("Navegación OK");
      } else {
        // Si falla, (ej: usuario no existe), mostramos el error que viene del backend
        setError(result.error || "Error al iniciar sesión");
      }
    } catch (err) {
      // Error de red o fallo inesperado
      setError("Error de conexión. Inténtalo de nuevo.");
    } finally {
      // Desactivamos el estado de carga
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo">
            <img src={logoImg} alt="Logo" className="auth-logo" />
          </div>
          <h1>Iniciar Sesión</h1>
          <p>Bienvenido a tu Portfolio de Inversión</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Nombre de usuario</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Introduce tu nombre"
              disabled={loading}
              autoFocus
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Iniciando sesión..." : "Entrar"}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            ¿No tienes cuenta? <Link to="/register">Crear cuenta</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
