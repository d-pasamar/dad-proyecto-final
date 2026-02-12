// src/services/supabaseClient.js

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    "Falta las variables de entorno de Supabase. Revisa tu archivo .env.",
  );
}

/**
 * Función genérica para manejar Supabase REST requests.
 * @param {string} endpoint - endpoint relativo (ej. "users" o "users?name=eq.john").
 * @param {Object} options - Opciones de fetch (method, headers, body).
 * @returns {Promise<Object|Array>} - Devuelve la respuesta JSON.
 */
export async function fetchSupabase(endpoint, options = {}) {
  const url = `${SUPABASE_URL}/rest/v1/${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Supabase error ${response.status}: ${errorText}`);
  }

  // Si no hay contenido (204 No Content), devolver null
  if (response.status === 204) {
    return null;
  }

  return response.json();
}
