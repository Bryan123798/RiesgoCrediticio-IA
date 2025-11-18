import React, { createContext, useState, useEffect, useCallback } from 'react';
// Importa tus funciones REALES de api.js
import {
  obtenerEvaluaciones as apiObtenerEvaluaciones,
  registrarEvaluacion as apiRegistrarEvaluacion,
  eliminarEvaluacion as apiEliminarEvaluacion
} from './api'; // Asegúrate de que la ruta a tu api.js sea correcta

export const EvaluacionesContext = createContext();

// --- 👇 AHORA RECIBE setNotifications COMO PROP 👇 ---
export function EvaluacionesProvider({ children, setNotifications }) {
// --- 👆 ---
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const cargarEvaluaciones = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Si no hay token, no intentes cargar y limpia el estado.
      // App.js maneja el estado de isAuthenticated, aquí solo reaccionamos.
      setEvaluaciones([]);
      setError(null); // Limpia error si previamente había uno por falta de token
      setCargando(false); // Asegura que no se quede cargando
      return;
    }

    setCargando(true);
    setError(null);
    try {
      const data = await apiObtenerEvaluaciones(token);
      setEvaluaciones(data || []);
    } catch (err) {
      console.error("Contexto: Error cargando evaluaciones desde API:", err);
      setError("No se pudieron cargar las evaluaciones.");
      setEvaluaciones([]);
    } finally {
      setCargando(false);
    }
  }, []); // Se crea una vez, asume que el token estará o no al momento de llamarla

  // Cargar evaluaciones al inicio si hay token (App.js maneja isAuthenticated)
  useEffect(() => {
    // Si el componente que usa este contexto se monta y hay token, carga.
    // Si tu Dashboard ya carga bien, esta llamada inicial aquí es correcta.
    if (localStorage.getItem('token')) {
        console.log("Contexto: Token detectado en mount, llamando a cargarEvaluaciones.");
        cargarEvaluaciones();
    }
  }, [cargarEvaluaciones]); // El array de dependencias está bien así si cargarEvaluaciones es estable

  const agregarEvaluacion = async (evaluacionData) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError("Necesitas iniciar sesión para registrar.");
      throw new Error("No hay token");
    }

    setError(null);
    try {
      const nuevaEvaluacionConRespuesta = await apiRegistrarEvaluacion(evaluacionData, token);
      console.log("Evaluación registrada en API:", nuevaEvaluacionConRespuesta);
      await cargarEvaluaciones(); // Recarga los datos para ver la nueva

      // --- 👇 GENERAR NOTIFICACIÓN DE ÉXITO 👇 ---
      if (setNotifications && nuevaEvaluacionConRespuesta) {
        const nuevaNotificacion = {
            id: Date.now(),
            // Intenta obtener un ID o nombre de la respuesta para la notificación
            text: `Evaluación ${nuevaEvaluacionConRespuesta.evaluacion_id || nuevaEvaluacionConRespuesta.id || 'nueva'} registrada. Riesgo: ${nuevaEvaluacionConRespuesta.riesgo || 'N/A'}.`,
            time: "Ahora mismo"
        };
        setNotifications(prevNotificaciones => [nuevaNotificacion, ...prevNotificaciones.slice(0, 4)]);
      }
      // --- 👆 ---
      return nuevaEvaluacionConRespuesta;
    } catch (error) {
      console.error("Contexto: Error al registrar evaluación:", error);
      setError(`Error al registrar: ${error.message}`);
      // --- 👇 GENERAR NOTIFICACIÓN DE ERROR (Opcional) 👇 ---
      if (setNotifications) {
        const notificacionError = {
            id: Date.now(),
            text: `Error al registrar evaluación: ${error.message || 'Error desconocido'}`,
            time: "Ahora mismo"
        };
        setNotifications(prevNotificaciones => [notificacionError, ...prevNotificaciones.slice(0, 4)]);
      }
      // --- 👆 ---
      throw error;
    }
  };

  const eliminarEvaluacionPorId = async (id) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError("Necesitas iniciar sesión para eliminar.");
      return;
    }

    setError(null);
    try {
      await apiEliminarEvaluacion(id, token);
      setEvaluaciones(prev => prev.filter(ev => ev.id !== id)); // Actualiza estado local

      // --- 👇 GENERAR NOTIFICACIÓN DE ÉXITO 👇 ---
      if (setNotifications) {
        const nuevaNotificacion = {
            id: Date.now(),
            text: `Evaluación ID ${id} eliminada exitosamente.`,
            time: "Ahora mismo"
        };
        setNotifications(prevNotificaciones => [nuevaNotificacion, ...prevNotificaciones.slice(0, 4)]);
      }
      // --- 👆 ---
    } catch (error) {
      console.error("Contexto: Error al eliminar evaluación:", error);
      setError(`Error al eliminar: ${error.message}`);
      // --- 👇 GENERAR NOTIFICACIÓN DE ERROR (Opcional) 👇 ---
      if (setNotifications) {
        const notificacionError = {
            id: Date.now(),
            text: `Error al eliminar ID ${id}: ${error.message || 'Error desconocido'}`,
            time: "Ahora mismo"
        };
        setNotifications(prevNotificaciones => [notificacionError, ...prevNotificaciones.slice(0, 4)]);
      }
      // --- 👆 ---
    }
  };

  const limpiarEvaluaciones = useCallback(() => { // useCallback aquí es bueno
      setEvaluaciones([]);
      setError(null);
      setCargando(false); // También resetea cargando
  }, []);

  const value = {
    evaluaciones,
    agregarEvaluacion,
    eliminarEvaluacionPorId,
    cargarEvaluaciones,
    limpiarEvaluaciones,
    cargando,
    error
  };

  return (
    <EvaluacionesContext.Provider value={value}>
      {children}
    </EvaluacionesContext.Provider>
  );
}