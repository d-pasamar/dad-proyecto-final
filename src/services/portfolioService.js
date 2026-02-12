// src/services/portfolioService.js

import { fetchSupabase } from "./supabaseClient.js";

/**
 * Obtiene todos los portfolios de un 'user'
 */
export async function getUserPortfolios(userId) {
  const { data, error } = await fetchSupabase
    .from("portfolios")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}

/**
 * Obtiene un portfolio por ID
 */
export async function getPortfolioById(portfolioId) {
  const { data, error } = await fetchSupabase
    .from("portfolios")
    .select("*")
    .eq("id", portfolioId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Crea un nuevo portfolio
 */
export async function createPortfolio(userId, name) {
  const { data, error } = await fetchSupabase
    .from("portfolios")
    .insert([
      {
        name: name.trim(),
        user_id: userId,
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Actualiza el nombre de un portfolio
 */
export async function updatePortfolioName(portfolioId, newName) {
  const { data, error } = await fetchSupabase
    .from("portfolios")
    .update({ name: newName.trim() })
    .eq("id", portfolioId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Borra un portfolio y todos sus assets
 */
export async function deletePortfolio(portfolioId) {
  const { error } = await fetchSupabase
    .from("portfolios")
    .delete()
    .eq("id", portfolioId);

  if (error) throw error;
}
