// src/services/assetsReferenceService.js

import { fetchSupabase } from "./supabaseClient.js";
import { fetchEODHD } from "./eodhdClient.js";

/**
 * Busca assets en la base de datos local
 * @param {string} query - Término de búsqueda
 * @returns {Promise<Array>}
 */
export async function searchAssets(query) {
  const encoded = encodeURIComponent(query);
  return fetchSupabase(
    `assets_reference?or=(name.ilike.*${encoded}*,code.ilike.*${encoded}*,isin.ilike.*${encoded}*)`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}

/**
 * Obtiene los assets externos de EODHD
 * @returns {Promise<Array>}
 */
export async function fetchExternalAssets() {
  return fetchEODHD("exchange-symbol-list/MC");
}

/**
 * Inserta los activos en la tabla de referencia
 * @param {Array<Object>} assets - Array de assets (objetos).
 */
export async function updateInternalAssets(assets) {
  return fetchSupabase("assets_reference", {
    method: "POST",
    body: JSON.stringify(assets),
    headers: {
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=representation",
    },
  });
}

/**
 * Sincroniza los assets externos con la base de datos local
 * @returns {Promise<{success: boolean, count: number}>}
 */
export async function syncAssets() {
  try {
    // Obtener assets de EODHD
    const externalAssets = await fetchExternalAssets();

    if (!externalAssets || externalAssets.length === 0) {
      throw new Error("No se pudieron obtener los assets externos");
    }

    // Normalizar datos
    const normalizedAssets = externalAssets.map((item) => ({
      code: item.Code,
      name: item.Name,
      exchange: item.Exchange,
      currency: item.Currency,
      isin: item.Isin || null,
      type: item.Type,
      country: item.Country,
    }));

    // Insertar en la base de datos
    await updateInternalAssets(normalizedAssets);

    // Registrar la sincronización
    await logSync("root");

    return {
      success: true,
      count: normalizedAssets.length,
    };
  } catch (error) {
    // Manejar error de duplicados (409)
    if (
      error.message.includes("409") ||
      error.message.includes("duplicate key")
    ) {
      console.warn(
        "Sincronización completada: algunos activos ya existían y se omitieron duplicados",
      );

      // Registrar sincronización a pesar del error de duplicados
      await logSync("root");

      return {
        success: true,
        count: 0,
        warning: "Duplicados omitidos",
      };
    } else {
      console.error("Error en syncAssets:", error);
      throw error;
    }
  }
}

/**
 * Registra una sincronización en el log
 * @param {string} performedBy - Usuario que realizó la sincronización
 * @returns {Promise<Object>}
 */
export async function logSync(performedBy) {
  return fetchSupabase("sync_log", {
    method: "POST",
    body: JSON.stringify({
      market: "MC",
      last_sync_at: new Date().toISOString(),
      performed_by: performedBy,
    }),
    headers: {
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
  });
}

/**
 * Obtiene el último registro de sincronización
 * @returns {Promise<Object|null>}
 */
export async function getLastSync() {
  const data = await fetchSupabase(`sync_log?order=last_sync_at.desc&limit=1`);
  return data.length > 0 ? data[0] : null;
}
