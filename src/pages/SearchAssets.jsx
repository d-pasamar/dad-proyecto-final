// src/pages/SearchAssets.jsx

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { searchAssets } from "../services/assetsReferenceService.js";
import { addAssetToPortfolio } from "../services/assetService.js";

// Estilo
import "../assets/css/SearchAssets.css";

/**
 * Componente SearchAssets
 * Permite buscar activos financieros de una referencia global y añadirlos a un portafolio específico.
 */
export default function SearchAssets() {
  const navigate = useNavigate();
  const location = useLocation();

  // Extraemos el ID del portafolio del estado de la navegación.
  const portfolioId = location.state?.portfolioId;

  // Estados del componente
  const [query, setQuery] = useState(""); // Texto de búsqueda
  const [debouncedQuery, setDebouncedQuery] = useState(""); // Estado de debounced
  const [results, setResults] = useState([]); // Resultados de la API
  const [loading, setLoading] = useState(false); // Feedback visual de carga
  const [error, setError] = useState(""); // Control de errores de red

  // Debounce effect: espera 500ms después del último cambio
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);

    return () => clearTimeout(timer); // Limpieza: cancela el timer si el usuario sigue escribiendo
  }, [query]);

  // Buscar cuando cambie el debouncedQuery
  useEffect(() => {
    //console.log("Debounced query modificada:", debouncedQuery);
    const performSearch = async () => {
      if (debouncedQuery.trim().length === 0) {
        setResults([]);
        return;
      }

      try {
        setLoading(true);
        setError("");
        const data = await searchAssets(debouncedQuery);
        setResults(data);
      } catch (error) {
        setError("Error al buscar activos");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery]);

  /**
   * Añade el activo seleccionado al portafolio que inició la búsqueda.
   * @param {Object} asset - El objeto del activo a añadir.
   */
  const handleAddAsset = async (asset) => {
    if (!portfolioId) {
      alert("No se ha seleccionado un portafolio");
      return;
    }

    try {
      await addAssetToPortfolio(portfolioId, asset);
      alert(`✅ "${asset.name}" añadido al portafolio`);

      // Tras éxito, redirigimos al usuario de vuelta al detalle del portafolio.
      navigate(`/portfolio/${portfolioId}`);
    } catch (error) {
      // Manejo específico de errores de negocio (Duplicados).
      if (error.message.includes("ya existe")) {
        alert("⚠️ Este activo ya está en tu portafolio");
      } else {
        alert("Error al añadir el activo");
      }
    }
  };

  return (
    <div className="search-container">
      {/* Cabecera con navegación histórica */}
      <header className="search-header">
        <button onClick={() => navigate(-1)} className="btn-back">
          ← Volver
        </button>
        <h1>Buscar Activos</h1>
      </header>

      {/* Input de búsqueda con autoFocus para mejorar la UX */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Buscar por código, nombre o ISIN..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
          autoFocus
        />

        {/* Spinner/Texto de carga condicional */}
        {loading && <span className="search-loading">Buscando...</span>}
      </div>

      {error && <div className="error-message">{error}</div>}

      <main className="search-results">
        {/* Estado Vacío (Empty State): Solo se muestra si el usuario ha escrito algo y no hay resultados */}
        {results.length === 0 &&
          debouncedQuery.trim().length > 0 &&
          !loading && (
            <div className="empty-state">
              <p>No se encontraron resultados para "{debouncedQuery}"</p>
            </div>
          )}

        {/* Lista de Resultados */}
        {results.length > 0 && (
          <>
            <div className="results-header">
              <span className="header-code">Código</span>
              <span className="header-name">Nombre</span>
              <span className="header-isin">ISIN</span>
              <span className="header-action"></span>
            </div>

            <div className="results-list">
              {results.map((asset) => (
                <div key={asset.code} className="result-item">
                  <span className="result-code">{asset.code}</span>
                  <span className="result-name" title={asset.name}>
                    {asset.name}
                  </span>
                  <span className="result-isin">{asset.isin || "-"}</span>
                  <button
                    onClick={() => handleAddAsset(asset)}
                    className="btn-add"
                    disabled={!portfolioId}
                  >
                    ➕
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
