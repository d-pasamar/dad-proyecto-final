// src/pages/PortfolioDetail.jsx

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import {
  getPortfolioAssets,
  updateAsset,
  deleteAsset,
} from "../services/assetService.js";
import { updatePortfolioName } from "../services/portfolioService.js";

// Estilo
import "../assets/css/PortfolioDetail.css";

/**
 * Componente que gestiona la visualización, edición de nombre y CRUD de activos de un portafolio
 * específico
 */

export default function PortfolioDetail() {
  // Hooks de Navegación y Contexto
  const { id } = useParams(); // ID del portafolio proveniente de la URL
  const navigate = useNavigate();
  const { user } = useAuth(); // Datos de sesión

  // Estados de Portafolio
  const [portfolioName, setPortfolioName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(""); // Estado buffer para edición de nombre

  // Estados de Activos (Assets)
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedAssetId, setExpandedAssetId] = useState(null); // Control de acordeón en la lista

  // Estados de Edición de Activo
  const [editingAsset, setEditingAsset] = useState(null);
  const [editQuantity, setEditQuantity] = useState("");
  const [editPrice, setEditPrice] = useState("");

  /**
   * Efecto inicial: Carga los activos cada vez que el ID del portafolio cambia.
   */
  useEffect(() => {
    loadAssets();
  }, [id]);

  /**
   * Obtiene la lista de activos desde el servicio.
   */
  const loadAssets = async () => {
    try {
      setLoading(true);
      const data = await getPortfolioAssets(id);
      setAssets(data);

      // Si hay assets, cargar el nombre del portafolio del primer asset
      if (data.length > 0) {
        setPortfolioName("Mi Portafolio");
      }
    } catch (error) {
      console.error("Error cargando assets:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Actualiza el nombre del portafolio en la base de datos y localmente.
   */
  const handleSaveName = async () => {
    try {
      if (tempName.trim().length < 1) {
        alert("El nombre no puede estar vacío");
        return;
      }

      await updatePortfolioName(id, tempName);
      setPortfolioName(tempName);
      setIsEditingName(false);
    } catch (error) {
      alert("Error al actualizar el nombre");
    }
  };

  /**
   * Alterna la visibilidad de los detalles de un activo (Toggle UI).
   */
  const toggleExpand = (assetId) => {
    setExpandedAssetId(expandedAssetId === assetId ? null : assetId);
    setEditingAsset(null);
  };

  const startEditing = (asset) => {
    setEditingAsset(asset.id);
    setEditQuantity(asset.quantity?.toString() || "0");
    setEditPrice(asset.last_value?.toString() || "0");
  };

  /**
   * Envía los cambios del activo al backend y recarga la lista.
   */
  const saveAssetChanges = async () => {
    try {
      await updateAsset(editingAsset, editQuantity, editPrice);
      setEditingAsset(null);
      await loadAssets();
    } catch (error) {
      alert("Error al actualizar el asset");
    }
  };

  /**
   * Elimina un activo tras confirmación del usuario.
   */
  const handleDeleteAsset = async (assetId, assetName) => {
    if (window.confirm(`¿Eliminar "${assetName}" de tu portafolio?`)) {
      try {
        await deleteAsset(assetId);
        await loadAssets();
      } catch (error) {
        alert("Error al eliminar el asset");
      }
    }
  };

  /**
   * Calcula el valor total de una posición.
   * Senior Note: El uso de toFixed(2) devuelve un string. Útil para renderizado final.
   */
  const calculateTotal = (quantity, price) => {
    const q = parseFloat(quantity) || 0;
    const p = parseFloat(price) || 0;
    return (q * p).toFixed(2);
  };

  // Renderizado de estado de carga
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando portafolio...</p>
      </div>
    );
  }

  return (
    <div className="portfolio-detail-container">
      <header className="portfolio-header">
        <button onClick={() => navigate("/dashboard")} className="btn-back">
          ← Volver
        </button>

        {isEditingName ? (
          <div className="edit-name-container">
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSaveName()}
              autoFocus
              className="input-name"
            />
            <button onClick={handleSaveName} className="btn-save">
              ✓
            </button>
            <button
              onClick={() => setIsEditingName(false)}
              className="btn-cancel"
            >
              ✗
            </button>
          </div>
        ) : (
          <h1
            onClick={() => {
              setIsEditingName(true);
              setTempName(portfolioName);
            }}
          >
            {portfolioName || "Portafolio"} ✏️
          </h1>
        )}
      </header>

      <div className="portfolio-actions">
        <button
          onClick={() => navigate("/search", { state: { portfolioId: id } })}
          className="btn-primary"
        >
          ➕ Añadir Activo
        </button>
      </div>

      <main className="assets-container">
        {assets.length === 0 ? (
          <div className="empty-state">
            <p>No hay activos en este portafolio</p>
            <button
              onClick={() =>
                navigate("/search", { state: { portfolioId: id } })
              }
              className="btn-primary"
            >
              Añadir primer activo
            </button>
          </div>
        ) : (
          <>
            <div className="assets-header">
              <span className="header-code">Código</span>
              <span className="header-name">Nombre</span>
              <span className="header-isin">ISIN</span>
            </div>

            <div className="assets-list">
              {assets.map((asset) => (
                <div key={asset.id} className="asset-item">
                  <div
                    className="asset-row"
                    onClick={() => toggleExpand(asset.id)}
                  >
                    <span className="asset-code">{asset.code}</span>
                    <span className="asset-name">{asset.name}</span>
                    <span className="asset-isin">{asset.isin || "-"}</span>
                  </div>

                  {expandedAssetId === asset.id && (
                    <div className="asset-details">
                      {editingAsset === asset.id ? (
                        <div className="edit-form">
                          <div className="form-group">
                            <label>Cantidad:</label>
                            <input
                              type="number"
                              value={editQuantity}
                              onChange={(e) => setEditQuantity(e.target.value)}
                              className="input-field"
                            />
                          </div>
                          <div className="form-group">
                            <label>Precio/unidad:</label>
                            <input
                              type="number"
                              step="0.01"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              className="input-field"
                            />
                          </div>
                          <div className="form-actions">
                            <button
                              onClick={saveAssetChanges}
                              className="btn-save"
                            >
                              💾 Guardar
                            </button>
                            <button
                              onClick={() => setEditingAsset(null)}
                              className="btn-cancel"
                            >
                              ❌ Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="view-details">
                          <p>
                            <strong>Tipo:</strong> {asset.type}
                          </p>
                          <p>
                            <strong>Moneda:</strong> {asset.currency}
                          </p>
                          <p>
                            <strong>Cantidad:</strong> {asset.quantity || 0}
                          </p>
                          <p>
                            <strong>Precio/unidad:</strong>{" "}
                            {asset.last_value || 0} {asset.currency}
                          </p>
                          <p className="total">
                            <strong>Valor Total:</strong>{" "}
                            {calculateTotal(asset.quantity, asset.last_value)}{" "}
                            {asset.currency}
                          </p>
                          <div className="detail-actions">
                            <button
                              onClick={() => startEditing(asset)}
                              className="btn-edit"
                            >
                              ✏️ Editar
                            </button>
                            <button
                              onClick={() =>
                                handleDeleteAsset(asset.id, asset.name)
                              }
                              className="btn-delete"
                            >
                              🗑️ Eliminar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
