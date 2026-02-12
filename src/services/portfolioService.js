// src/services/portfolioService.js

import { fetchSupabase } from "./supabaseClient.js";

/**
 * Obtiene todos los portfolios de un 'user'
 */
export async function getPortfoliosByUser(userId) {
  try {
    const portfolios = await fetchSupabase(
      `portfolios?user_id=eq.${userId}&order=created_at.desc`,
    );
    return portfolios || [];
  } catch (error) {
    console.error("Error en getPortfoliosByUser:", error);
    throw error;
  }
}

/**
 * Crea un nuevo portfolio
 */
export async function createPortfolio(userId, name) {
  try {
    if (!name || name.trim().length < 1) {
      throw new Error("El nombre del portafolio es requerido");
    }

    const portfolioBody = JSON.stringify([
      { user_id: userId, name: name.trim() },
    ]);

    const data = await fetchSupabase("portfolios", {
      method: "POST",
      body: portfolioBody,
      headers: {
        Prefer: "return=representation",
      },
    });

    if (!data || data.length === 0) {
      throw new Error("Error al crear el portafolio");
    }

    return data[0];
  } catch (error) {
    console.error("Error en createPortfolio:", error);
    throw error;
  }
}

/**
 * Actualiza el nombre de un portfolio
 */
export async function updatePortfolioName(portfolioId, newName) {
  try {
    if (!newName || newName.trim().length < 1) {
      throw new Error("El nombre del portafolio es requerido");
    }

    const updated = await fetchSupabase(`portfolios?id=eq.${portfolioId}`, {
      method: "PATCH",
      body: JSON.stringify({ name: newName.trim() }),
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
    });

    return updated[0];
  } catch (error) {
    console.error("Error en updatePortfolioName:", error);
    throw error;
  }
}

/**
 * Borra un portfolio y todos sus assets
 */
export async function deletePortfolio(portfolioId) {
  try {
    await fetchSupabase(`portfolios?id=eq.${portfolioId}`, {
      method: "DELETE",
    });
  } catch (error) {
    console.error("Error en deletePortfolio:", error);
    throw error;
  }
}
