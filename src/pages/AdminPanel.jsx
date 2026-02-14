// src/pages/AdminPanel.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { syncAssets, getLastSync } from "../services/assetsReferenceService.js";
import {
  getAllUsers,
  changeUserRole,
  countAdmins,
} from "../services/authService.js";

// Estilo
import "../assets/css/AdminPanel.css";

/**
 * Componente AdminPanel
 * Punto de control central para administradores.
 * Gestiona la integridad de los datos maestros y los niveles de acceso de usuarios.
 */
export default function AdminPanel() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth(); // Verificación de rol desde el contexto global

  // Estados de Sincronización
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [syncResult, setSyncResult] = useState(null);
  const [error, setError] = useState("");

  // Estados para gestión de usuarios
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userError, setUserError] = useState("");

  /**
   * Protección de Ruta a nivel de Componente
   * Si un usuario no admin intenta entrar, es redirigido inmediatamente.
   */
  useEffect(() => {
    if (!isAdmin) {
      navigate("/dashboard");
      return;
    }
    loadLastSync();
    loadUsers();
  }, [isAdmin, navigate]);

  /**
   * Carga los metadatos de la última ejecución del proceso de sincronización.
   */
  const loadLastSync = async () => {
    try {
      const data = await getLastSync();
      setLastSync(data);
    } catch (error) {
      console.error("Error cargando último sync:", error);
    }
  };

  /**
   * Obtiene la lista completa de usuarios registrados.
   */
  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const data = await getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
      setUserError("Error al cargar los usuarios");
    } finally {
      setLoadingUsers(false);
    }
  };

  /**
   * Inicia el proceso de actualización masiva de activos desde la API externa (EODHD).
   */
  const handleSync = async () => {
    try {
      setSyncing(true);
      setError("");
      setSyncResult(null);

      // Llamada al servicio que conecta con la API financiera
      const result = await syncAssets();

      setSyncResult(result);
      await loadLastSync(); // Refrescar metadatos tras el éxito
    } catch (error) {
      console.error("Error en sincronización:", error);
      setError(error.message || "Error al sincronizar los datos");
    } finally {
      setSyncing(false);
    }
  };

  /**
   * Cambia el nivel de privilegios de un usuario.
   * Implementa confirmación explícita para evitar errores de clic accidentales.
   */
  const handleChangeRole = async (userId, currentRole) => {
    try {
      setUserError("");
      const newRole = currentRole === "admin" ? "user" : "admin";

      // Confirmar la acción
      const action =
        newRole === "admin" ? "promover a administrador" : "degradar a usuario";
      const confirmation = window.confirm(
        `¿Estás seguro de ${action} a este usuario?`,
      );

      if (!confirmation) return;

      await changeUserRole(userId, newRole);
      await loadUsers(); // Refresco de lista tras actualización

      alert(`✅ Rol actualizado correctamente a ${newRole}`);
    } catch (error) {
      console.error("Error cambiando rol:", error);
      setUserError(error.message || "Error al cambiar el rol");
      alert("⚠️ " + error.message);
    }
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <button onClick={() => navigate("/dashboard")} className="btn-back">
          ← Volver al Dashboard
        </button>
        <h1>⚙️ Panel de Administración</h1>
      </header>

      <main className="admin-main">
        <div className="admin-section">
          <h2>Sincronización de Datos del Mercado</h2>
          <p className="section-description">
            Sincroniza los datos de activos disponibles desde el mercado de
            Madrid (MC) a través de la API de EODHD.
          </p>

          {lastSync && (
            <div className="last-sync-info">
              <h3>Última Sincronización:</h3>
              <div className="sync-details">
                <div className="sync-detail">
                  <span className="detail-label">Fecha:</span>
                  <span className="detail-value">
                    {new Date(lastSync.last_sync_at).toLocaleString("es-ES")}
                  </span>
                </div>
                <div className="sync-detail">
                  <span className="detail-label">Realizada por:</span>
                  <span className="detail-value">{lastSync.performed_by}</span>
                </div>
                <div className="sync-detail">
                  <span className="detail-label">Mercado:</span>
                  <span className="detail-value">{lastSync.market}</span>
                </div>
              </div>
            </div>
          )}

          {!lastSync && !syncing && (
            <div className="no-sync-info">
              <p>No hay registros de sincronización previos</p>
            </div>
          )}

          <div className="sync-actions">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="btn-sync"
            >
              {syncing ? "⏳ Sincronizando..." : "🔄 Sincronizar Ahora"}
            </button>
          </div>

          {error && (
            <div className="error-message">
              <strong>Error:</strong> {error}
            </div>
          )}

          {syncResult && (
            <div className="success-message">
              <strong>✅ Sincronización completada</strong>
              <p>Se sincronizaron {syncResult.count} activos correctamente</p>
            </div>
          )}
        </div>

        {/* SECCIÓN: Control de Accesos (RBAC - Role Based Access Control) */}
        <div className="admin-section">
          <h2>👥 Gestión de Usuarios</h2>
          <p className="section-description">
            Administra los roles de los usuarios del sistema. Los
            administradores tienen acceso a este panel.
          </p>

          {userError && (
            <div className="error-message">
              <strong>Error:</strong> {userError}
            </div>
          )}

          {loadingUsers ? (
            <div className="loading-users">
              <p>Cargando usuarios...</p>
            </div>
          ) : (
            <div className="users-table">
              <div className="users-table-header">
                <span>Usuario</span>
                <span>Rol</span>
                <span>Fecha de Registro</span>
                <span>Acciones</span>
              </div>
              {/* Iteración de usuarios con lógica visual para admins */}
              {users.map((u) => (
                <div key={u.id} className="user-row">
                  <span className="user-name">
                    {u.role === "admin" && "⚙️ "}
                    {u.name}
                  </span>
                  <span className={`user-role ${u.role}`}>
                    {u.role === "admin" ? "Administrador" : "Usuario"}
                  </span>
                  <span className="user-date">
                    {new Date(u.created_at).toLocaleDateString("es-ES")}
                  </span>
                  <span className="user-actions">
                    <button
                      onClick={() => handleChangeRole(u.id, u.role)}
                      className={`btn-role-change ${u.role === "admin" ? "downgrade" : "upgrade"}`}
                    >
                      {u.role === "admin"
                        ? "👤 Degradar a Usuario"
                        : "⚙️ Promover a Admin"}
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="users-info">
            <p className="info-text">
              ℹ️ <strong>Nota:</strong> Debe haber al menos un administrador en
              el sistema. No se puede degradar al último administrador.
            </p>
          </div>
        </div>

        {/* SECCIÓN: Metadatos del Sistema */}
        <div className="admin-section">
          <h2>Información del Sistema</h2>
          <div className="system-info">
            <div className="info-card">
              <h3>Base de Datos</h3>
              <p>Supabase PostgreSQL</p>
            </div>
            <div className="info-card">
              <h3>API de Mercado</h3>
              <p>EODHD Financial APIs</p>
            </div>
            <div className="info-card">
              <h3>Mercado Principal</h3>
              <p>Bolsa de Madrid (MC)</p>
            </div>
          </div>
        </div>

        <div className="admin-section warning-section">
          <h2>⚠️ Advertencias</h2>
          <ul className="warning-list">
            <li>
              La sincronización puede tardar varios segundos dependiendo del
              volumen de datos
            </li>
            <li>Solo se deben sincronizar los datos cuando sea necesario</li>
            <li>Los activos duplicados se actualizarán automáticamente</li>
            <li>
              Este panel solo está disponible para usuarios administradores
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
