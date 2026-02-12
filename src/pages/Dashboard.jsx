// src/pages/Dashboard.jsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext.jsx";
import Layout from "../components/Layout.jsx";
import {
  getPortfoliosByUser,
  createPortfolio,
  deletePortfolio,
} from "../services/portfolioService.js";
import { getPortfolioAssets } from "../services/assetService.js";

// Estilos
import "../assets/css/Dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // ESTADOS LOCALES
  const [portfolios, setPortfolios] = useState([]); // Lista de portafolios del usuario
  const [loading, setLoading] = useState(true); // estado de carga inicial
  const [portfolioAssets, setPortfolioAssets] = useState({}); // Diccionario { id_portfolio: [activos] }
  const [creatingPortfolio, setCreatingPortfolio] = useState(false); // Control del modal
  const [newPortfolioName, setNewPortfolioName] = useState(""); // Nombre del nuevo portafolio

  // CARGA DE DATOS: Se dispara cuando el usuario está disponible
  useEffect(() => {
    loadPortfolios();
  }, [user]);

  /**
   * Obtiene los portafolios y, para cada uno, recupera sus activos
   * para calcular los totales en la vista previa.
   */
  const loadPortfolios = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      // Llamada al servicio para obtener portafolios del usuario actual
      const data = await getPortfoliosByUser(user.id);
      setPortfolios(data);

      // CARGA DE ACTIVOS: Para cada portafolio, traemos sus activos vinculados
      const assetsData = {};
      for (const portfolio of data) {
        const assets = await getPortfolioAssets(portfolio.id);
        assetsData[portfolio.id] = assets;
      }
      setPortfolioAssets(assetsData);
    } catch (error) {
      console.error("Error al cargar los portafolios:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Lógica para crear un nuevo portafolio vacío.
   */
  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    if (!newPortfolioName.trim()) return;

    try {
      await createPortfolio(user.id, newPortfolioName);
      setNewPortfolioName("");
      setCreatingPortfolio(false); // Cerramos modal
      loadPortfolios(); // Refrescamos la lista
    } catch (error) {
      alert("Error al crear portafolio: " + error.message);
    }
  };

  /**
   * Eliminación de portafolio con validación de seguridad.
   */
  const handleDeletePortfolio = async (portfolioId) => {
    if (portfolios.length <= 1) {
      alert("No puedes eliminar tu último portafolio");
      return;
    }

    if (
      window.confirm(
        "¿Estás seguro de eliminar este portafolio y todos sus activos?",
      )
    ) {
      try {
        await deletePortfolio(portfolioId);
        loadPortfolios();
      } catch (error) {
        alert("Error al eliminar portafolio: " + error.message);
      }
    }
  };

  /**
   * Cálculo acumulado del valor de los activos del portafolio.
   * Multiplica cantidad por valor unitario de cada activo.
   */
  const calculatePortfolioValue = (assets) => {
    if (!assets || assets.length === 0) return 0;
    return assets.reduce((total, asset) => {
      return total + asset.quantity * asset.last_value;
    }, 0);
  };

  // RENDERIZADO DE CARGA (Feedback visual)
  if (loading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Cargando portafolios...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h2>Mis Portafolios</h2>
            <p>Gestiona tus inversiones y activos financieros</p>
          </div>
          <button
            className="btn-create"
            onClick={() => setCreatingPortfolio(true)}
          >
            ➕ Nuevo Portafolio
          </button>
        </div>

        {/* MODAL: Renderizado condicional para creación */}
        {creatingPortfolio && (
          <div
            className="modal-overlay"
            onClick={() => setCreatingPortfolio(false)}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Crear Nuevo Portafolio</h3>
              <form onSubmit={handleCreatePortfolio}>
                <input
                  type="text"
                  value={newPortfolioName}
                  onChange={(e) => setNewPortfolioName(e.target.value)}
                  placeholder="Nombre del portafolio"
                  autoFocus
                  required
                />
                <div className="modal-buttons">
                  <button type="submit" className="btn-primary">
                    Crear
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setCreatingPortfolio(false);
                      setNewPortfolioName("");
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* LISTADO DE TARJETAS (GRID) */}
        {portfolios.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>No tienes portafolios</h3>
            <p>
              Crea tu primer portafolio para comenzar a gestionar tus
              inversiones
            </p>
            <button
              className="btn-create"
              onClick={() => setCreatingPortfolio(true)}
            >
              ➕ Crear Portafolio
            </button>
          </div>
        ) : (
          <div className="portfolios-grid">
            {portfolios.map((portfolio) => {
              const assets = portfolioAssets[portfolio.id] || [];
              const totalValue = calculatePortfolioValue(assets);

              return (
                <div
                  key={portfolio.id}
                  className="portfolio-card"
                  onClick={() => navigate(`/portfolio/${portfolio.id}`)}
                >
                  <div className="portfolio-header">
                    <h3>{portfolio.name}</h3>
                    <button
                      className="btn-delete-small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePortfolio(portfolio.id);
                      }}
                      title="Eliminar portafolio"
                    >
                      🗑️
                    </button>
                  </div>

                  <div className="portfolio-stats">
                    <div className="stat">
                      <div className="stat-label">Activos</div>
                      <div className="stat-value">{assets.length}</div>
                    </div>
                    <div className="stat">
                      <div className="stat-label">Valor Total</div>
                      <div className="stat-value">
                        {totalValue.toFixed(2)} €
                      </div>
                    </div>
                  </div>

                  <div className="portfolio-footer">
                    <span className="view-details">Ver detalles →</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
