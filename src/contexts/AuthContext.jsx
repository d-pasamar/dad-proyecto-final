// src/contexts/AuthContext.jsx

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import Cookies from "js-cookie";
import { loginUser, registerUser } from "../services/authService.js";

/**
 * Contexto de Autenticación.
 */
const AuthContext = createContext();

/**
 * Hook personalizado para consumir el contexto.
 * @returns {Object} Datos y funciones de autenticación.
 * @throws {Error} Si se usa fuera del AuthProvider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // 'user' contiene el objeto con los datos del perfil -> null (invitado)
  const [loading, setLoading] = useState(true);

  /**
   * Persistencia: Guarda el usuario en almacenamiento local y cookies
   * useCallback para evitar que la función se recree en cada renderizado
   */
  const saveUserToStorage = useCallback((userData) => {
    try {
      const userString = JSON.stringify(userData);

      // Guardar en localStorage para acceso rápido en el cliente
      localStorage.setItem("user", userString);

      // Guardar en cookies con opciones de seguridad
      Cookies.set("user", userString, {
        expires: 7, // Sesión válidad por 7 días
        secure: window.location.protocol === "https:", // Solo funciona sobre HTTPS
        sameSite: "strict", // Protege contra ataques CSRF
      });

      setUser(userData);
    } catch (error) {
      console.error("Error guardando usuario:", error);
      throw error;
    }
  }, []);

  /**
   * Limpieza: Elimina cualquier rastro de la sesión del navegador.
   */
  const removeUserFromStorage = useCallback(() => {
    try {
      localStorage.removeItem("user");
      Cookies.remove("user");
      setUser(null);
    } catch (error) {
      console.error("Error eliminando usuario:", error);
    }
  }, []);

  /**
   * Efecto de inicialicación: Se ejecuta una sola vez al cargar la aplicación.
   * Recupera la sesión existente para que el usuario no tenga que loguearse tras un F5.
   */
  useEffect(() => {
    const initAuth = () => {
      try {
        // Prioridad 1: Cookies (más persistentes)
        const userFromCookie = Cookies.get("user");
        if (userFromCookie) {
          const parsed = JSON.parse(userFromCookie);
          setUser(parsed);
          return;
        }

        // Prioridad 2: LocalStorage (redundancia)
        const userFromStorage = localStorage.getItem("user");
        if (userFromStorage) {
          const parsed = JSON.parse(userFromStorage);
          setUser(parsed);
          // Sincronizar con cookies
          Cookies.set("user", userFromStorage, {
            expires: 7,
            secure: window.location.protocol === "https:",
            sameSite: "strict",
          });
        }
      } catch (error) {
        console.error("Error cargando usuario (JSON corrupto):", error);
        // // Si los datos están mal, es mejor forzar el cierre
        removeUserFromStorage();
      } finally {
        setLoading(false); // La app ya sabe si hay usuario o no
      }
    };

    initAuth();
  }, [removeUserFromStorage]);

  /**
   * Inicia sesión llamando al servicio externo y persistiendo los datos.
   */
  const login = useCallback(
    async (name) => {
      try {
        const userData = await loginUser(name);
        // console.log('Usuario recibido:', userData)
        saveUserToStorage(userData);
        return userData;
      } catch (error) {
        console.error("Error en login:", error);
        throw error;
      }
    },
    [saveUserToStorage],
  );

  /**
   * Registra un nuevo usuario y guarda su sesión automáticamente.
   */
  const register = useCallback(
    async (name) => {
      try {
        const { user: userData, portfolio } = await registerUser(name);
        saveUserToStorage(userData);
        return { user: userData, portfolio };
      } catch (error) {
        console.error("Error en register:", error);
        throw error;
      }
    },
    [saveUserToStorage],
  );

  /**
   * Cierra la sesión de forma inmediata.
   */
  const logout = useCallback(() => {
    removeUserFromStorage();
  }, [removeUserFromStorage]);

  /**
   * Permite actualizar datos parciales del usuario (ej. cambiar nombre).
   */
  const updateUser = useCallback(
    (updatedData) => {
      const newUserData = { ...user, ...updatedData };
      saveUserToStorage(newUserData);
    },
    [user, saveUserToStorage],
  );

  /**
   * Optimización: 'value' solo cambia si cambian las dependencias.
   * Evita que todos los componentes hijos se re-rendericen sin motivo.
   */
  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      updateUser,
      isAuthenticated: !!user, // Saber si hay sesión o no
      isAdmin: user?.role === "admin", // Permisos de administrador
    }),
    [user, loading, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
