// src/services/authService.js

import { fetchSupabase } from "./supabaseClient.js";

/**
 * Encontrar usuario por el nombre.
 * @param {string} name - Busca el nombre de usuario en la base de datos.
 * @returns {Promise<Object|null>} - Devuelve el objeto 'user' si se encuentra, de lo contrario es null.
 */
export async function getUserByName(name) {
  const data = await fetchSupabase(`users?name=eq.${name}`);
  return data.length > 0 ? data[0] : null;
}

/**
 * Crea un nuevo usuario con asignación automática de roles.
 * Primer usuario creado = admin, resto = user.
 * @param {string} name - El nombre del usuario a crear.
 * @returns {Promise<Object>} - Devuelve el 'user' recién creado.
 */
export async function createUser(name) {
  try {
    // Verificar si es el primer usuario
    const allUsers = await fetchSupabase("users");
    const isFirstUser = allUsers.length === 0;
    const userRole = isFirstUser ? "admin" : "user";

    // Crear usuario con rol
    const userBody = JSON.stringify([
      {
        name: name,
        role: userRole,
      },
    ]);

    const userData = await fetchSupabase("users", {
      method: "POST",
      body: userBody,
      headers: {
        Prefer: "return=representation",
      },
    });

    if (
      !userData ||
      userData.length === 0 ||
      !userData[0].name ||
      !userData[0].id
    ) {
      throw new Error("La creación del usuario falló.");
    }

    return userData[0];
  } catch (error) {
    console.log("Error en createUser:", error);
    throw new Error(
      `Fallo al completar el registro para ${name}: ${error.message}`,
    );
  }
}

/**
 * Crea un nuevo portfolio vinculado al usuario.
 * @param {string} userId - Id de usuario para linkar el portfolio.
 * @param {string} name - Nombre del portfolio (default: "Mi Portafolio").
 * @returns {Promise<Object>} - Devuelve el 'portfolio'.
 */
export async function createPortfolio(userId, name = "Mi Portafolio") {
  try {
    const portfolioBody = JSON.stringify([{ user_id: userId, name }]);

    const portfolioData = await fetchSupabase("portfolios", {
      method: "POST",
      body: portfolioBody,
      headers: {
        Prefer: "return=representation",
      },
    });

    if (!portfolioData || portfolioData.length === 0 || !portfolioData[0].id) {
      throw new Error("La creación del portafolio falló.");
    }

    return portfolioData[0];
  } catch (error) {
    console.log("Error en createPortfolio:", error);
    throw new Error(
      `Fallo al crear el portafolio para el usuario ${userId}: ${error.message}`,
    );
  }
}

/**
 * Registra un nuevo 'user' y crea automáticamente un 'portfolio' vinculado a él.
 * @param {string} name - El nombre del 'user'.
 * @returns {Promise<Object>} - Devuelve un objeto que contiene los datos del 'user' y del 'portfolio'.
 */
export async function registerUserAndPortfolio(name) {
  try {
    const newUser = await createUser(name);
    const userId = newUser.id;
    const newPortfolio = await createPortfolio(userId);

    return {
      user: newUser,
      portfolio: newPortfolio,
    };
  } catch (error) {
    console.log("Error en registerUserAndPortfolio:", error);
    throw new Error(
      `Fallo en el registro completo para ${name}: ${error.message}`,
    );
  }
}

/**
 * Consigue el 'portfolio' asociado a un 'user'.
 * @param {string} userId - El ID de usuario en la base de datos.
 * @returns {Promise<Object>} - Una promesa que devuelve el objeto 'portfolio'.
 */
export async function getPortfolioByUser(userId) {
  const portfolioData = await fetchSupabase(`portfolios?user_id=eq.${userId}`, {
    method: "GET",
  });

  if (!portfolioData || portfolioData.length === 0) {
    throw new Error("No se encontró portafolio para este usuario.");
  }

  return portfolioData[0];
}

/**
 * Actualiza el nombre de usuario.
 * @param {string} userId - El ID del usuario.
 * @param {string} newName - El nuevo nombre del usuario.
 * @returns {Promise<Object>} - El objeto 'user' actualizado.
 */
export async function updateUserName(userId, newName) {
  try {
    if (!newName || newName.trim().length < 3) {
      throw new Error("El nombre debe tener al menos 3 caracteres");
    }

    const normalizedName = newName.trim();

    // Verificar si el nombre ya existe (excluyendo al usuario actual)
    const existing = await fetchSupabase(`users?name=eq.${normalizedName}`);
    const isDuplicate = existing.some((u) => u.id !== userId);

    if (isDuplicate) {
      throw new Error("Este nombre ya está en uso");
    }

    const updated = await fetchSupabase(`users?id=eq.${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ name: normalizedName }),
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
    });

    return updated[0];
  } catch (error) {
    console.error("Error en updateUserName:", error);
    throw error;
  }
}

/**
 * Elimina un usuario y todos sus datos relacionados (eliminación en cascada).
 * @param {string} userId - El ID del usuario a eliminar.
 * @returns {Promise<void>}
 */
export async function deleteUser(userId) {
  try {
    await fetchSupabase(`users?id=eq.${userId}`, {
      method: "DELETE",
    });
  } catch (error) {
    console.error("Error en deleteUser:", error);
    throw error;
  }
}

/**
 * Obtiene todos los usuarios del sistema (panel de administración).
 * @returns {Promise<Array>} - Array de todos los usuarios.
 */
export async function getAllUsers() {
  try {
    const users = await fetchSupabase("users?order=created_at.desc");
    return users || [];
  } catch (error) {
    console.error("Error en getAllUsers:", error);
    throw error;
  }
}

/**
 * Cuenta cuántos 'admins' hay en el sistema.
 * @returns {Promise<number>} - Número de usuarios 'admins'
 */
export async function countAdmins() {
  try {
    const admins = await fetchSupabase("users?role=eq.admin");
    return admins ? admins.length : 0;
  } catch (error) {
    console.error("Error en countAdmins:", error);
    return 0;
  }
}

/**
 * Cambia el rol de usuario (admin <-> user).
 * Evita que se elimine al último admin.
 * @param {string} userId - ID de usuario.
 * @param {string} newRole - El nuevo rol ('admin' o 'user').
 * @returns {Promise<Object>} - Objeto 'user' actualizado.
 */
export async function changeUserRole(userId, newRole) {
  try {
    // Validar rol
    if (!["admin", "user"].includes(newRole)) {
      throw new Error('Rol inválido. Debe ser "admin" o "user"');
    }

    // Si estamos degradando a un admin, verificar que no sea el último
    if (newRole === "user") {
      const user = await fetchSupabase(`users?id=eq.${userId}`);

      if (user[0]?.role === "admin") {
        const adminCount = await countAdmins();
        if (adminCount <= 1) {
          throw new Error(
            "No se puede degradar al último administrador del sistema",
          );
        }
      }
    }

    // Actualizar rol
    const updated = await fetchSupabase(`users?id=eq.${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ role: newRole }),
      headers: {
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
    });

    return updated[0];
  } catch (error) {
    console.error("Error en changeUserRole:", error);
    throw error;
  }
}

/**
 * EXPORTAR COMO ALIAS PARA AuthContext.jsx
 */
export { getUserByName as loginUser };
export { registerUserAndPortfolio as registerUser };
