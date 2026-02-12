// src/components/Layout.jsx

import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

// Estilos
import "../assets/css/Layout.css";
import logoImg from "../assets/icon.png";

/**
 * Componente Wrapper (Envoltorio).
 * Proporciona el marco visual común: Navbar, Navegación y Footer.
 * @param {ReactNode} children - El contenido específico de cada página.
 */
export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // Hook para conocer la URL actual

  /**
   * Cierra la sesión tras confirmar con el usuario.
   */
  const handleLogout = () => {
    if (window.confirm("¿Estás seguro de que quieres cerrar sesión?")) {
      logout();
      navigate("/login");
    }
  };

  /**
   * Helper para determinar si un enlace de la nav está activo.
   * Compara la ruta actual con el destino del enlace.
   */
  const isActive = (path) => location.pathname === path;

  return (
    <div className="layout">
      {/* CABECERA (Header) */}
      <header className="header">
        <div className="header-content">
          {/* LOGO Y TÍTULO */}
          <div className="logo-section">
            <Link to="/dashboard" className="logo-link">
              <img src={logoImg} alt="Logo" className="nav-logo" />
              <h1>Portfolio App</h1>
            </Link>
          </div>

          {/* MENÚ DE NAVEGACIÓN PRINCIPAL */}
          <nav className="nav-menu">
            <Link
              to="/dashboard"
              className={`nav-link ${isActive("/dashboard") ? "active" : ""}`}
            >
              📈 Dashboard
            </Link>
            <Link
              to="/search"
              className={`nav-link ${isActive("/search") ? "active" : ""}`}
            >
              🔍 Buscar Activos
            </Link>
            <Link
              to="/profile"
              className={`nav-link ${isActive("/profile") ? "active" : ""}`}
            >
              👤 Perfil
            </Link>

            {/* ACCESO ADMINISTRADOR: Solo visible para el rol 'admin' */}
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className={`nav-link ${isActive("/admin") ? "active" : ""}`}
              >
                ⚙️ Admin
              </Link>
            )}
          </nav>

          {/* SECCIÓN DE USUARIO (Avatar y Logout) */}
          <div className="user-section">
            <div className="user-info">
              {/* Avatar dinámico: muestra la inicial del nombre en mayúscula */}
              <div className="user-avatar">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <span className="user-name">{user?.name}</span>
            </div>
            <button onClick={handleLogout} className="btn-logout">
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL: Aquí se renderiza cada página (Dashboard, etc.) */}
      <main className="main-content">{children}</main>

      {/* PIE DE PÁGINA (Footer) */}
      <footer className="footer">
        <p>© 2026 Portfolio Investment App - Gestión de Inversiones</p>
      </footer>
    </div>
  );
}
