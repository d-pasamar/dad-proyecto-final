// src/services/assetService.js

import { fetchSupabase } from "./supabaseClient.js";

/**
 * Obtiene todos los assets de un portfolio
 */
export async function getPortfolioAssets(portfolioId) {
  const { data, error } = await fetchSupabase
    .from("assets")
    .select("*")
    .eq("portfolio_id", portfolioId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}

/**
 * Añade un asset a un portfolio
 */
export async function addAssetToPortfolio(portfolioId, assetData) {
  // Check si el asset existe en el portfolio
  const { data: existing } = await fetchSupabase
    .from("assets")
    .select("*")
    .eq("portfolio_id", portfolioId)
    .eq("code", assetData.code || assetData.Code)
    .single();

  if (existing) {
    throw new Error("Este activo ya existe en tu portafolio");
  }

  // Insertar nuevo asset
  const { data, error } = await fetchSupabase
    .from("assets")
    .insert([
      {
        portfolio_id: portfolioId,
        code: assetData.code || assetData.Code,
        name: assetData.name || assetData.Name,
        isin: assetData.isin || assetData.Isin,
        exchange: assetData.exchange || assetData.Exchange || "MC",
        currency: assetData.currency || assetData.Currency || "EUR",
        type: assetData.type || assetData.Type || "Common Stock",
        quantity: 0,
        last_value: 0,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Actualiza la cantidad y precio de un asset
 */
export async function updateAsset(assetId, quantity, lastValue) {
  const { data, error } = await fetchSupabase
    .from("assets")
    .update({
      quantity: parseFloat(quantity) || 0,
      last_value: parseFloat(lastValue) || 0,
    })
    .eq("id", assetId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Elimina un asset
 */
export async function deleteAsset(assetId) {
  const { error } = await fetchSupabase
    .from("assets")
    .delete()
    .eq("id", assetId);

  if (error) throw error;
}
