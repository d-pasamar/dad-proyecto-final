// src/pages/Profile.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { updateUserName, deleteUser } from "../services/authService.js";

// Estilo
import "../assets/css/Profile.css";

/**
 * Componente Profile
 * Gestiona la información del usuario, actualización de perfil y eliminación de cuenta.
 */
export default function Profile() {
  const navigate = useNavigate();

  // Extraemos funciones clave del contexto de autenticación.
  const { user, updateUser, logout } = useAuth();

  // Estados locales
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /**
   * Procesa la actualización del nombre del usuario.
   * Incluye validaciones de negocio y sincronización de estado global.
   */
  const handleSaveName = async () => {
    try {
      setError("");
      setSuccess("");

      if (newName.trim().length < 3) {
        setError("El nombre debe tener al menos 3 caracteres");
        return;
      }

      if (newName.trim() === user.name) {
        setIsEditing(false);
        return;
      }

      // Persistencia en base de datos
      await updateUserName(user.id, newName.trim());

      // Sincronización del Contexto Global (Estado en memoria de la App)
      updateUser({ name: newName.trim() });

      setSuccess("Nombre actualizado correctamente");
      setIsEditing(false);
    } catch (error) {
      if (error.message.includes("ya está en uso")) {
        setError("Este nombre de usuario ya está en uso");
      } else {
        setError("Error al actualizar el nombre");
      }
    }
  };

  /**
   * Gestiona el borrado permanente de la cuenta.
   * Utiliza un patrón de "Doble Confirmación" para prevenir acciones accidentales críticas.
   */
  const handleDeleteAccount = async () => {
    const confirmation = window.confirm(
      "⚠️ ¿Estás seguro de que quieres eliminar tu cuenta?\n\n" +
        "Esta acción eliminará:\n" +
        "- Tu cuenta de usuario\n" +
        "- Todos tus portafolios\n" +
        "- Todos tus activos\n\n" +
        "Esta acción NO se puede deshacer.",
    );

    if (!confirmation) return;

    // Segunda confirmación: Validación de intención real
    const secondConfirmation = window.confirm(
      "⚠️ ÚLTIMA CONFIRMACIÓN\n\n" +
        "¿Realmente quieres eliminar tu cuenta de forma permanente?",
    );

    if (!secondConfirmation) return;

    try {
      // Llamada al servicio de eliminación
      await deleteUser(user.id);
      // Limpieza de tokens y estado de sesión local
      logout();
      // Redirección al área pública
      navigate("/login");
    } catch (error) {
      setError("Error al eliminar la cuenta");
    }
  };

  return (
    <div className="profile-container">
      <header className="profile-header">
        <button onClick={() => navigate("/dashboard")} className="btn-back">
          ← Volver al Dashboard
        </button>
        <h1>Mi Perfil</h1>
      </header>

      <main className="profile-main">
        <div className="profile-card">
          {/* UI: Avatar generado dinámicamente con la inicial del usuario */}
          <div className="profile-avatar">
            <div className="avatar-circle">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>

          <div className="profile-info">
            {/* Renderizado condicional: Modo Edición vs Modo Lectura */}
            {isEditing ? (
              <div className="edit-name-section">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                  className="input-field"
                  autoFocus
                />
                <div className="edit-actions">
                  <button onClick={handleSaveName} className="btn-save">
                    ✓ Guardar
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setNewName(user?.name || "");
                      setError("");
                    }}
                    className="btn-cancel"
                  >
                    ✗ Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <div className="view-name-section">
                <h2>{user?.name}</h2>
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn-edit-name"
                >
                  ✏️ Editar nombre
                </button>
              </div>
            )}

            {/* Mensajes de Feedback para el usuario */}
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <div className="profile-details">
              <div className="detail-item">
                <span className="detail-label">ID de usuario:</span>
                <span className="detail-value">{user?.id}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Miembro desde:</span>
                <span className="detail-value">
                  {/* Formateo de fecha internacionalizado para mejor legibilidad */}
                  {new Date(user?.created_at).toLocaleDateString("es-ES", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              {/* UI Condicional para roles privilegiados */}
              {user?.role === "admin" && (
                <div className="detail-item admin-badge">
                  <span className="badge">⚙️ Administrador</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Zona de peligro (Danger Zone): Separada visualmente de otras acciones */}
        <div className="profile-actions">
          <button onClick={handleDeleteAccount} className="btn-delete-account">
            🗑️ Eliminar Cuenta
          </button>
        </div>
      </main>
    </div>
  );
}
