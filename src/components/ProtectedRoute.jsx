// src/components/ProtectedRoute.jsx

import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

/**
 * Componente de Seguridad (Guard de Navegación).
 * Protege las rutas privadas verificando el estado de autenticación y roles.
 */
export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  // Mientras se verifica la sesión (ej. leyendo cookies), mostramos carga
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Verificando sesión...</p>
      </div>
    );
  }

  // Si el usuario no está logueado, lo mandamos al Login
  // El atributo 'replace' evita que el usuario pueda volver atrás al historial de la ruta protegida
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Si la ruta requiere ser Admin pero el usuario no tiene el rol, al Dashboard
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  // Si todo está correcto, renderizamos el componente hijo
  return children;
}
