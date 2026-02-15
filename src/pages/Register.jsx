// src/pages/Register.jsx

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

// Estilo
import "../assets/css/Auth.css";

/**
 * Componente Register
 * Maneja la creación de nuevos usuarios mediante validaciones de entrada
 * y comunicación con el proveedor de autenticación.
 */
export default function Register() {
  // Estados locales
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Consumo del contexto de autenticación y navegación
  const { register } = useAuth();
  const navigate = useNavigate();

  /**
   * Manejador del envío del formulario.
   * Ejecuta una serie de validaciones síncronas antes de la petición asíncrona.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Reset de errores previos

    // Validaciones
    if (!name.trim()) {
      setError("Por favor, introduce un nombre");
      return;
    }

    if (name.trim().length < 3) {
      setError("El nombre debe tener al menos 3 caracteres");
      return;
    }

    if (name.trim().length > 50) {
      setError("El nombre no puede tener más de 50 caracteres");
      return;
    }

    // Validar caracteres especiales
    // Permite alfanuméricos, espacios, puntos, guiones y guiones bajos
    const regex = /^[a-zA-Z0-9\s._-]+$/;
    if (!regex.test(name.trim())) {
      setError("El nombre solo puede contener letras, números y guiones");
      return;
    }

    setLoading(true);

    try {
      // Intento de registro mediante el servicio de Auth
      const result = await register(name);

      if (result.success) {
        // Redirección al Dashboard tras creación exitosa
        navigate("/dashboard");
      } else {
        // Errores controlados devueltos por la API (ej: usuario duplicado)
        setError(result.error || "Error al crear la cuenta");
      }
    } catch (err) {
      setError("Error de conexión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="logo">📊</div>
          <h1>Crear Cuenta</h1>
          <p>Comienza a gestionar tu portfolio de inversión</p>
        </div>

        {/* Formulario de Registro */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Nombre de usuario</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Elige un nombre de usuario"
              disabled={loading}
              autoFocus
            />
            <small className="form-hint">
              Mínimo 3 caracteres, solo letras, números y guiones
            </small>
          </div>

          {/* Renderizado condicional de mensajes de error */}
          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creando cuenta..." : "Crear Cuenta"}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
