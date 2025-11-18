const API_URL = "http://127.0.0.1:5000/api";

/**
 * Inicia sesión de usuario.
 * @param {string} correo
 * @param {string} contraseña
 * @returns {Promise<Object>}
 */
export const login = async (correo, contraseña) => {
  const response = await fetch(`${API_URL}/login`, { // <--- CORREGIDO
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ correo, contraseña }),
  });

  const text = await response.text();
  try {
    const data = JSON.parse(text);
    if (!response.ok) {
      throw new Error(data.msg || "Credenciales inválidas");
    }
    return data;
  } catch (err) {
    console.error("Error en login:", text);
    throw new Error("Contraseña o correo incorrecto");
  }
};

/**
 * Registra un nuevo usuario.
 * @param {Object} data
 * @returns {Promise<Object>}
 */
export const registerUser = async (data) => {
  const response = await fetch(`${API_URL}/register`, { // <--- CORREGIDO
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const text = await response.text();
  try {
    const resData = JSON.parse(text);
    if (!response.ok) {
      throw new Error(resData.msg || "Error al registrar");
    }
    return resData;
  } catch (err) {
    console.error("Error en registerUser:", text);
    throw new Error("Respuesta inesperada del servidor");
  }
};

/**
 * Registra una evaluación.
 * @param {Object} formData
 * @param {string} token
 * @returns {Promise<Object>}
 */
export const registrarEvaluacion = async (formData, token) => {
  const response = await fetch(`${API_URL}/evaluaciones`, { // <--- CORREGIDO
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`, // <--- CORREGIDO
    },
    body: JSON.stringify(formData),
  });

  const text = await response.text();
  try {
    const data = JSON.parse(text);
    if (!response.ok) {
      throw new Error(data.msg || "Error al registrar evaluación");
    }
    return data;
  } catch (err) {
    console.error("Error en registrarEvaluacion:", text);
    throw new Error("Respuesta inesperada del servidor");
  }
};

/**
 * Obtiene todas las evaluaciones del usuario logueado.
 * @param {string} token
 * @returns {Promise<Array>}
 */
export const obtenerEvaluaciones = async (token) => {
  const response = await fetch(`${API_URL}/evaluaciones`, { // <--- CORREGIDO
    headers: {
      Authorization: `Bearer ${token}`, // <--- CORREGIDO
    },
  });

  const text = await response.text();
  try {
    const data = JSON.parse(text);
    if (!response.ok) {
      throw new Error(data.msg || "Error al obtener evaluaciones");
    }
    return data;
  } catch (err) {
    console.error("Error en obtenerEvaluaciones:", text);
    throw new Error("Respuesta inesperada del servidor");
  }
};

/**
 * Elimina una evaluación por ID.
 * @param {string} id
 * @param {string} token
 * @returns {Promise<Object>}
 */
export const eliminarEvaluacion = async (id, token) => {
  const response = await fetch(`${API_URL}/evaluaciones/${id}`, { // <--- CORREGIDO
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`, // <--- CORREGIDO
    },
  });

  const text = await response.text();
  try {
    // Intenta parsear, pero si está vacío (éxito en DELETE a veces) o no es JSON,
    // y la respuesta fue OK, devuelve un objeto de éxito.
    if (!response.ok) {
        const data = JSON.parse(text);
        throw new Error(data.msg || "Error al eliminar evaluación");
    }
    // Si la respuesta fue OK, intenta parsear, si falla pero fue OK, devuelve éxito.
    try {
        return JSON.parse(text);
    } catch(parseErr) {
        return { msg: `Evaluación ${id} eliminada` };
    }
  } catch (err) {
    console.error("Error en eliminarEvaluacion:", text);
    // Si el parseo inicial falló y no era OK, lanza error.
    if (!response.ok) {
        throw new Error("Respuesta inesperada del servidor al eliminar");
    }
    // Si el parseo falló pero fue OK, considera éxito (ya manejado arriba, pero por si acaso).
    return { msg: `Evaluación ${id} eliminada` };
  }
};


/**
 * Actualiza los datos del usuario.
 * @param {number|string} userId
 * @param {Object} data
 * @param {string} token
 * @returns {Promise<Object>}
 */
export const updateUser = async (userId, data, token) => {
  const response = await fetch(`${API_URL}/usuario/${userId}`, { // <--- CORREGIDO
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`, // <--- CORREGIDO
    },
    body: JSON.stringify(data),
  });

  const text = await response.text();
  try {
    const resData = JSON.parse(text);
    if (!response.ok) {
      throw new Error(resData.message || resData.msg || "Error al actualizar usuario");
    }
    return resData;
  } catch (err) {
    console.error("Error en updateUser:", text);
    throw new Error("Respuesta inesperada del servidor");
  }
};


// --- FUNCIONES PARA ADMINISTRADOR (AÑADIDAS) ---

/**
 * Obtiene todos los usuarios (Admin).
 * @param {string} token
 * @returns {Promise<Array>}
 */
export const getAllUsersAdmin = async (token) => {
  const response = await fetch(`${API_URL}/admin/users`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Error de red o respuesta no JSON" }));
    throw new Error(errorData.msg || `Error ${response.status} al obtener todos los usuarios`);
  }
  return response.json();
};

/**
 * Obtiene todas las evaluaciones (Admin).
 * @param {string} token
 * @returns {Promise<Array>}
 */
export const getAllEvaluationsAdmin = async (token) => {
  const response = await fetch(`${API_URL}/admin/evaluations/all`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Error de red o respuesta no JSON" }));
    throw new Error(errorData.msg || `Error ${response.status} al obtener todas las evaluaciones`);
  }
  return response.json();
};

/**
 * Actualiza un usuario por ID (Admin).
 * @param {string} userId
 * @param {Object} userData
 * @param {string} token
 * @returns {Promise<Object>}
 */
export const updateUserByAdmin = async (userId, userData, token) => {
  const response = await fetch(`${API_URL}/admin/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(userData)
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Error de red o respuesta no JSON" }));
    throw new Error(errorData.msg || `Error ${response.status} al actualizar usuario`);
  }
  return response.json();
};

/**
 * Elimina un usuario por ID (Admin).
 * @param {string} userId
 * @param {string} token
 * @returns {Promise<Object>}
 */
export const deleteUserByAdmin = async (userId, token) => {
  const response = await fetch(`${API_URL}/admin/users/${userId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ msg: "Error de red o respuesta no JSON" }));
    throw new Error(errorData.msg || `Error ${response.status} al eliminar usuario`);
  }
  try {
    return await response.json();
  } catch (e) {
    if (response.ok) return { msg: `Usuario ${userId} eliminado` };
    throw new Error("Respuesta inesperada del servidor tras eliminar usuario");
  }
};