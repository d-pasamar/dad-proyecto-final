// src/services/assetService.js

import { fetchSupabase } from "./supabaseClient.js";

/**
 * Obtiene todos los assets de un portfolio
 */
export async function getPortfolioAssets(portfolioId) {
  try {
    const assets = await fetchSupabase(
      `assets?portfolio_id=eq.${portfolioId}&order=created_at.asc`,
    );
    return assets || [];
  } catch (error) {
    console.error("Error en getPortfolioAssets:", error);
    throw error;
  }
}

/**
 * Añade un asset a un portfolio
 */
export async function addAssetToPortfolio(portfolioId, assetData) {
  try {
    const code = assetData.code || assetData.Code;

    // Verificar si el asset ya existe en el portafolio
    const existing = await fetchSupabase(
      `assets?portfolio_id=eq.${portfolioId}&code=eq.${code}`,
    );

    if (existing && existing.length > 0) {
      throw new Error("Este activo ya existe en tu portafolio");
    }

    const body = {
      portfolio_id: portfolioId,
      code: code,
      name: assetData.name || assetData.Name,
      isin: assetData.isin || assetData.Isin || null,
      exchange: assetData.exchange || assetData.Exchange || "MC",
      currency: assetData.currency || assetData.Currency || "EUR",
      type: assetData.type || assetData.Type || "Common Stock",
      quantity: 0,
      last_value: 0,
      change: 0,
      change_p: 0,
      notes: null,
      created_at: new Date().toISOString(),
    };

    const created = await fetchSupabase("assets", {
      method: "POST",
      body: JSON.stringify([body]),
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
    });

    return created[0];
  } catch (error) {
    console.error("Error en addAssetToPortfolio:", error);
    throw error;
  }
}

/**
 * Actualiza la cantidad y precio de un asset
 */
export async function updateAsset(assetId, quantity, lastValue) {
  try {
    const updated = await fetchSupabase(`assets?id=eq.${assetId}`, {
      method: "PATCH",
      body: JSON.stringify({
        quantity: parseFloat(quantity) || 0,
        last_value: parseFloat(lastValue) || 0,
      }),
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
    });

    return updated[0];
  } catch (error) {
    console.error("Error en updateAsset:", error);
    throw error;
  }
}

/**
 * Elimina un asset
 */
export async function deleteAsset(assetId) {
  try {
    await fetchSupabase(`assets?id=eq.${assetId}`, {
      method: "DELETE",
    });
  } catch (error) {
    console.error("Error en deleteAsset:", error);
    throw error;
  }
}
