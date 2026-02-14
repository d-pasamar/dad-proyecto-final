// src/services/eodhdClient.js

const CORS_PROXY = "https://corsproxy.io/?";
const EODHD_BASE_URL = "https://eodhd.com/api";
const EODHD_API_KEY = import.meta.env.VITE_EODHD_API_KEY;

/**
 * Generic function to handle EODHD requests.
 * @param {string} endpoint - Relative endpoint (e.g. "exchange-symbol-list/MC").
 * @param {Object} params - Extra query params.
 * @returns {Promise<Object>} - JSON response.
 */
export async function fetchEODHD(endpoint, params = {}) {
  const query = new URLSearchParams({
    api_token: EODHD_API_KEY,
    fmt: "json",
    ...params,
  });

  // Construir URL completa de EODHD
  const eodhd_url = `${EODHD_BASE_URL}/${endpoint}?${query}`;

  // Usar proxy CORS para evitar bloqueo del navegador
  const proxied_url = `${CORS_PROXY}${encodeURIComponent(eodhd_url)}`;
  const response = await fetch(proxied_url);

  // Se pasa ahora por un proxy ya que: -> has been blocked by CORS policy
  //const response = await fetch(`${EODHD_BASE_URL}/${endpoint}?${query}`);

  if (!response.ok) {
    throw new Error(
      `Error en EODHD: ${response.status} ${response.statusText}`,
    );
  }

  return response.json();
}
