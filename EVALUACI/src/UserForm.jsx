import React, { useState, useEffect } from "react"; // <--- Añadido useEffect
import { updateUser } from "./api"; // Asegúrate de que la ruta a tu API sea correcta

//          Añadido onNameUpdate ---->
const UserForm = ({ darkMode, onNameUpdate }) => {
  // Estado para los datos del formulario (Añadido 'nombre')
  const [formData, setFormData] = useState({
    nombre: "", // <--- AÑADIDO
    correo: "",
    confirmarCorreo: "",
    contraseñaAntigua: "",
    nuevaContraseña: "",
    confirmarContraseña: "",
    documentoConfirmacion: "",
  });

  // Estado para los errores de validación
  const [errores, setErrores] = useState({});
  // Estado para mostrar/ocultar el modal de confirmación
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  // --- AÑADIDO: Cargar datos iniciales ---
  useEffect(() => {
    const currentName = localStorage.getItem("userName") || "";
    // Podrías cargar el email también si lo guardas en localStorage
    // const currentEmail = localStorage.getItem("userEmail") || ""; 
    setFormData(prev => ({ 
        ...prev, 
        nombre: currentName,
        // correo: currentEmail 
    }));
  }, []); // Se ejecuta solo una vez

  // Función para limpiar el formulario y los errores
  const limpiarFormulario = () => {
    const currentName = localStorage.getItem("userName") || ""; // Mantiene el nombre
    setFormData({
      nombre: currentName, // <--- Mantiene el nombre actual al limpiar
      correo: "",
      confirmarCorreo: "",
      contraseñaAntigua: "",
      nuevaContraseña: "",
      confirmarContraseña: "",
      documentoConfirmacion: "",
    });
    setErrores({});
  };

  // Manejador de cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    // Permite solo dígitos para el documento de confirmación
    if (name === "documentoConfirmacion" && !/^\d*$/.test(value)) return;
    setFormData({ ...formData, [name]: value });
    // Limpia el error si el usuario empieza a corregir
    if (errores[name]) {
        setErrores(prev => ({...prev, [name]: null}));
    }
  };

  // Función para validar el formulario (Añadida validación de nombre)
  const validarFormulario = () => {
    const nuevosErrores = {};

    if (!formData.nombre) nuevosErrores.nombre = "El nombre es requerido"; // <--- AÑADIDO

    // Validar correo solo si se ingresó algo (para permitir solo cambiar nombre/pass)
    if (formData.correo || formData.confirmarCorreo) {
        if (!formData.correo) nuevosErrores.correo = "Correo requerido si se va a cambiar";
        else if (!/\S+@\S+\.\S+/.test(formData.correo)) nuevosErrores.correo = "Formato de correo inválido";

        if (!formData.confirmarCorreo) nuevosErrores.confirmarCorreo = "Debe confirmar el correo si se va a cambiar";
        else if (formData.correo !== formData.confirmarCorreo)
          nuevosErrores.confirmarCorreo = "Los correos no coinciden";
    }

    // Validar contraseña solo si se ingresó algo (para permitir solo cambiar nombre/correo)
    if (formData.nuevaContraseña || formData.confirmarContraseña || formData.contraseñaAntigua) {
        if (!formData.contraseñaAntigua)
            nuevosErrores.contraseñaAntigua = "Debe ingresar la contraseña actual para cambiarla";

        if (!formData.nuevaContraseña)
            nuevosErrores.nuevaContraseña = "Debe ingresar la nueva contraseña si se va a cambiar";
        else if (formData.nuevaContraseña.length < 6)
            nuevosErrores.nuevaContraseña = "La nueva contraseña debe tener al menos 6 caracteres";

        if (!formData.confirmarContraseña) nuevosErrores.confirmarContraseña = "Debe confirmar la nueva contraseña si se va a cambiar";
        else if (formData.nuevaContraseña !== formData.confirmarContraseña)
            nuevosErrores.confirmarContraseña = "Las contraseñas no coinciden";
    }

    if (!formData.documentoConfirmacion)
      nuevosErrores.documentoConfirmacion = "Debe confirmar con su número de documento";
    else if (
      formData.documentoConfirmacion.length < 8 ||
      formData.documentoConfirmacion.length > 10
    )
      nuevosErrores.documentoConfirmacion = "Debe tener entre 8 y 10 dígitos";

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  // Manejador del envío del formulario
  const handleSubmit = (e) => {
    e.preventDefault();
    if (validarFormulario()) {
      setMostrarConfirmacion(true);
    }
  };

  // --- FUNCIÓN CONFIRMAR ENVIO CORREGIDA ---
  const confirmarEnvio = async () => {
    const userId = localStorage.getItem("user_id"); // Obtiene el user_id
    const token = localStorage.getItem("token");   // Obtiene el token DIRECTAMENTE

    // Verifica si tenemos user_id Y token
    if (!userId || !token) { 
      alert("No se encontró información de usuario o sesión. Por favor, inicia sesión nuevamente.");
      setMostrarConfirmacion(false);
      return;
    }

    try {
      const dataToUpdate = {
        nombre: formData.nombre, // <-- Enviamos el nombre
        // Solo enviamos email si se intentó cambiar y es válido
        ...(formData.correo && { email: formData.correo }),
        // **AVISO:** Tu API debe manejar el 'documentoConfirmacion' y 'contraseñaAntigua'
        // si son necesarios para la validación en el backend.
        // document: formData.documentoConfirmacion, 
        // old_password: formData.contraseñaAntigua,
      };

      // Solo añade la nueva contraseña si se proporcionó una
      if (formData.nuevaContraseña) {
        dataToUpdate.password = formData.nuevaContraseña;
      }

      // Llama a la API
      await updateUser(userId, dataToUpdate, token); 

      alert("Cambios guardados correctamente.");
      
      // --- LLAMAR A onNameUpdate ---
      // Si se cambió el nombre y la función existe, la llamamos
      if (onNameUpdate && formData.nombre !== localStorage.getItem("userName")) {
        onNameUpdate(formData.nombre);
      }
      // --- FIN LLAMADA ---

      limpiarFormulario(); // Limpia el formulario (excepto el nombre)

    } catch (error) {
      console.error("Error al actualizar:", error);
      alert("Error al actualizar los datos: " + (error.message || "Error desconocido."));
    } finally {
      setMostrarConfirmacion(false); // Cierra el modal siempre
    }
  };
  // --- FIN FUNCIÓN CORREGIDA ---

  // Función para cancelar el envío desde el modal
  const cancelarEnvio = () => {
    setMostrarConfirmacion(false);
  };

  // Obtiene los estilos basados en el modo oscuro
  const styles = getStyles(darkMode);

  return (
    <div>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>Actualizar información personal</h2>

        {/* --- CAMPO NOMBRE AÑADIDO --- */}
        <div style={styles.group}>
          <label style={styles.label}>Nombre Completo</label>
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            style={errores.nombre ? {...styles.input, ...styles.inputError} : styles.input}
            placeholder="Ingrese su nombre completo"
          />
          {errores.nombre && <span style={styles.error}>{errores.nombre}</span>}
        </div>
        {/* --- FIN CAMPO NOMBRE --- */}

        {/* Campo Correo */}
        <div style={styles.group}>
          <label style={styles.label}>Correo electrónico</label>
          <input
            type="email"
            name="correo"
            value={formData.correo}
            onChange={handleChange}
            style={errores.correo ? {...styles.input, ...styles.inputError} : styles.input}
            placeholder="Ingrese nuevo correo (opcional)" // Modificado placeholder
          />
          {errores.correo && <span style={styles.error}>{errores.correo}</span>}
        </div>

        {/* Campo Confirmar Correo */}
        <div style={styles.group}>
          <label style={styles.label}>Confirmar correo electrónico</label>
          <input
            type="email"
            name="confirmarCorreo"
            value={formData.confirmarCorreo}
            onChange={handleChange}
            style={errores.confirmarCorreo ? {...styles.input, ...styles.inputError} : styles.input}
            placeholder="Confirme nuevo correo (si aplica)" // Modificado placeholder
          />
          {errores.confirmarCorreo && (
            <span style={styles.error}>{errores.confirmarCorreo}</span>
          )}
        </div>

        {/* Campo Contraseña Antigua */}
        <div style={styles.group}>
          <label style={styles.label}>Contraseña actual (requerida si cambia contraseña)</label>
          <input
            type="password"
            name="contraseñaAntigua"
            value={formData.contraseñaAntigua}
            onChange={handleChange}
            style={errores.contraseñaAntigua ? {...styles.input, ...styles.inputError} : styles.input}
            placeholder="Ingrese contraseña actual"
          />
          {errores.contraseñaAntigua && (
            <span style={styles.error}>{errores.contraseñaAntigua}</span>
          )}
        </div>

        {/* Campo Nueva Contraseña */}
        <div style={styles.group}>
          <label style={styles.label}>Nueva contraseña (opcional)</label>
          <input
            type="password"
            name="nuevaContraseña"
            value={formData.nuevaContraseña}
            onChange={handleChange}
            style={errores.nuevaContraseña ? {...styles.input, ...styles.inputError} : styles.input}
            placeholder="Ingrese su nueva contraseña"
          />
          {errores.nuevaContraseña && (
            <span style={styles.error}>{errores.nuevaContraseña}</span>
          )}
        </div>

        {/* Campo Confirmar Nueva Contraseña */}
        <div style={styles.group}>
          <label style={styles.label}>Confirmar nueva contraseña</label>
          <input
            type="password"
            name="confirmarContraseña"
            value={formData.confirmarContraseña}
            onChange={handleChange}
            style={errores.confirmarContraseña ? {...styles.input, ...styles.inputError} : styles.input}
            placeholder="Confirme su nueva contraseña"
          />
          {errores.confirmarContraseña && (
            <span style={styles.error}>{errores.confirmarContraseña}</span>
          )}
        </div>

        {/* Campo Documento de Confirmación */}
        <div style={styles.group}>
          <label style={styles.label}>Confirme con su número de documento (Requerido)</label>
          <input
            type="text"
            name="documentoConfirmacion"
            maxLength={10}
            value={formData.documentoConfirmacion}
            onChange={handleChange}
            style={errores.documentoConfirmacion ? {...styles.input, ...styles.inputError} : styles.input}
            placeholder="Ingrese su número de documento"
          />
          {errores.documentoConfirmacion && (
            <span style={styles.error}>{errores.documentoConfirmacion}</span>
          )}
        </div>

        {/* Botón de Enviar */}
        <button
          type="submit"
          style={styles.button}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = styles.buttonHover.backgroundColor;
            e.target.style.transform = "scale(1.05)";
            e.target.style.boxShadow = "0 6px 20px rgba(45, 212, 191, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = styles.button.backgroundColor;
            e.target.style.transform = "scale(1)";
            e.target.style.boxShadow = styles.button.boxShadow;
          }}
        >
          Guardar Cambios
        </button>
      </form>

      {/* Modal de Confirmación */}
      {mostrarConfirmacion && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h3>¿Confirmar actualización?</h3>
            <p>Estás a punto de guardar los cambios.</p>
            <div style={styles.modalButtons}>
              <button onClick={confirmarEnvio} style={styles.confirmButton}>
                Confirmar
              </button>
              <button onClick={cancelarEnvio} style={styles.cancelButton}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Función para obtener los estilos dinámicamente (Sin cambios)
const getStyles = (darkMode) => {
  const palette = {
    darkBackground: "#1e1f2f",
    darkInput: "#2c2f3f",
    textPrimary: "#ffffff",
    textSecondary: "#8a8fa3",
    accent: "#2dd4bf", // Verde azulado
    accentHover: "#23a193", // Verde azulado más oscuro para hover
    success: "#28a745", // Verde
    danger: "#dc3545", // Rojo
    lightBackground: "#f9f9f9",
    lightText: "#333",
    lightInput: "#fff",
    lightBorder: "#ccc",
    error: "#e74c3c", // Rojo para errores
  };

  const baseStyles = {
    form: {
      maxWidth: "450px",
      width: "100%",
      margin: "40px auto",
      padding: "30px",
      borderRadius: "12px",
      boxShadow: "0 6px 25px rgba(0, 0, 0, 0.15)",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      display: "flex",
      flexDirection: "column",
      gap: "18px",
      transition: "background 0.3s ease, color 0.3s ease",
    },
    title: {
      textAlign: "center",
      fontSize: "24px",
      fontWeight: "600",
      paddingBottom: "10px",
      marginBottom: "15px",
      borderBottomWidth: "2px",
      borderBottomStyle: "solid",
    },
    group: {
      display: "flex",
      flexDirection: "column",
      gap: "6px",
    },
    label: {
      fontSize: "14px",
      fontWeight: "600",
      marginBottom: "4px",
    },
    input: {
      borderRadius: "8px",
      padding: "12px",
      fontSize: "14px",
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    },
    inputError: { 
        borderColor: palette.error,
        boxShadow: `0 0 5px ${palette.error}33`, 
    },
    button: {
      backgroundColor: palette.accent,
      color: "#fff",
      padding: "14px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "bold",
      fontSize: "16px",
      transition: "transform 0.2s ease, background-color 0.3s ease, box-shadow 0.3s ease",
      boxShadow: `0 4px 12px rgba(45, 212, 191, 0.3)`,
      marginTop: "10px",
    },
    buttonHover: {
      backgroundColor: palette.accentHover,
    },
    error: {
      color: palette.error,
      fontSize: "13px",
      marginTop: "4px",
      fontWeight: '500',
    },
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      backgroundColor: "rgba(0,0,0,0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 1000,
    },
    modal: {
      padding: "30px",
      borderRadius: "12px",
      textAlign: "center",
      boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
      minWidth: '300px',
    },
    modalButtons: {
      marginTop: "25px",
      display: "flex",
      justifyContent: "center",
      gap: "20px",
    },
    modalButton: {
      color: "#fff",
      padding: "10px 20px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "bold",
      fontSize: "14px",
      transition: "opacity 0.2s ease",
    },
  };

  if (darkMode) {
    return {
      ...baseStyles,
      form: { ...baseStyles.form, background: palette.darkBackground, color: palette.textPrimary },
      title: { ...baseStyles.title, color: palette.textPrimary, borderBottomColor: palette.accent },
      label: { ...baseStyles.label, color: palette.textSecondary },
      input: { ...baseStyles.input, backgroundColor: palette.darkInput, color: palette.textPrimary, border: `1px solid ${palette.darkInput}` },
      modal: { ...baseStyles.modal, background: palette.darkBackground, color: palette.textPrimary },
      confirmButton: { ...baseStyles.modalButton, backgroundColor: palette.success },
      cancelButton: { ...baseStyles.modalButton, backgroundColor: palette.danger }
    };
  } else {
    return {
      ...baseStyles,
      form: { ...baseStyles.form, background: palette.lightBackground, color: palette.lightText },
      title: { ...baseStyles.title, color: "#2c3e50", borderBottomColor: palette.accent },
      label: { ...baseStyles.label, color: palette.lightText },
      input: { ...baseStyles.input, backgroundColor: palette.lightInput, color: palette.lightText, border: `1px solid ${palette.lightBorder}` },
      modal: { ...baseStyles.modal, background: palette.lightInput, color: palette.lightText },
      confirmButton: { ...baseStyles.modalButton, backgroundColor: palette.success },
      cancelButton: { ...baseStyles.modalButton, backgroundColor: palette.danger }
    };
  }
};

export default UserForm;