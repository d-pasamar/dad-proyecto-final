// src/services/eodhdClient.js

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

  const response = await fetch(`${EODHD_BASE_URL}/${endpoint}?${query}`);

  if (!response.ok) {
    throw new Error(`Error en EODHD: ${response.status}`);
  }

  return response.json();
}
