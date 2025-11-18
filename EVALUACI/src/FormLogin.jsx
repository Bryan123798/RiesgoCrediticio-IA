import React, { useState } from "react";
import { login, registerUser } from "./api";
import Swal from 'sweetalert2';
// import { useNavigate } from 'react-router-dom'; // <--- ELIMINADO: Ya no se usa
import "./Form.css";

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function LoginForm({ onLoginSuccess }) {
  // const navigate = useNavigate(); // <--- ELIMINADO: Ya no se usa

  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    edad: "",
    contraseña: ""
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors(prevErrors => ({ ...prevErrors, [name]: "" }));
    }
  };

  const validateRegistrationForm = () => {
      // ... (Sin cambios) ...
      const nuevosErrores = {};
      const { nombre, correo, telefono, edad, contraseña } = formData;

      if (!nombre.trim()) {
        nuevosErrores.nombre = "El nombre completo es requerido.";
      } else if (nombre.trim().length < 3) {
        nuevosErrores.nombre = "El nombre debe tener al menos 3 caracteres.";
      }

      if (!correo.trim()) {
        nuevosErrores.correo = "El correo es requerido.";
      } else if (!/\S+@\S+\.\S+/.test(correo)) {
        nuevosErrores.correo = "Formato de correo inválido.";
      }

      if (!telefono.trim()) {
        nuevosErrores.telefono = "El teléfono es requerido.";
      } else if (!/^\d{10}$/.test(telefono.trim())) {
        nuevosErrores.telefono = "El teléfono debe tener exactamente 10 dígitos numéricos.";
      }

      if (!edad.trim()) {
        nuevosErrores.edad = "La edad es requerida.";
      } else {
        const edadNum = parseInt(edad, 10);
        if (isNaN(edadNum) || edadNum < 18 || edadNum > 100) {
          nuevosErrores.edad = "Debes tener entre 18 y 100 años.";
        }
      }

      if (!contraseña) {
        nuevosErrores.contraseña = "La contraseña es requerida.";
      } else if (contraseña.length < 8) {
        nuevosErrores.contraseña = "Mínimo 8 caracteres.";
      } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(contraseña)) {
        nuevosErrores.contraseña = "Debe incluir mayúscula, minúscula y un número.";
      }

      setErrors(nuevosErrores);
      return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setErrors({});

    if (isRegistering) {
      // --- Lógica de Registro (Sin cambios) ---
      if (!validateRegistrationForm()) {
        Swal.fire({
          title: 'Error de Validación',
          text: "Por favor, corrige los campos marcados.",
          icon: 'error'
        });
        return;
      }

      try {
        Swal.fire({
          title: 'Registrando...',
          text: 'Espere un momento, por favor.',
          icon: 'info',
          showConfirmButton: false,
          allowOutsideClick: false,
          didOpen: () => { Swal.showLoading(); }
        });

        const res = await registerUser(formData);
        Swal.close();

        Swal.fire({
          title: '¡Registro Exitoso!',
          text: res.msg || "Ahora puedes iniciar sesión.",
          icon: 'success',
          timer: 2500,
          showConfirmButton: false
        });
        setIsRegistering(false);
        setFormData({ nombre: "", correo: "", telefono: "", edad: "", contraseña: "" });
      } catch (err) {
        Swal.close();
        console.error("Error detallado durante el registro:", err);
        Swal.fire({
          title: 'Error de Registro',
          text: err.message || "Ocurrió un error desconocido.",
          icon: 'error'
        });
      }
      return;
    }

    // --- Lógica de Inicio de Sesión ---
    try {
      Swal.fire({
        title: 'Iniciando sesión',
        text: 'Espere un momento, por favor.',
        icon: 'info',
        showConfirmButton: false,
        allowOutsideClick: false,
        didOpen: () => { Swal.showLoading(); }
      });
      await delay(500);

      const res = await login(formData.correo, formData.contraseña);
      Swal.close();

      if (res && res.access_token) {
        const userDataForApp = {
          nombre: res.nombre || formData.correo,
          access_token: res.access_token,
          role: res.role,
          user_id: res.user_id
        };

        onLoginSuccess(userDataForApp); // <-- Llama a App.js
        // Ya no hay llamada a navigate aquí

      } else {
        Swal.fire({
          title: 'Error',
          text: res?.msg || "Credenciales incorrectas o error de servidor.",
          icon: 'error'
        });
        setMessage(res?.msg || "Credenciales incorrectas");
      }
    } catch (error) {
      Swal.close();
      console.error("Error detallado durante el inicio de sesión:", error);
      Swal.fire({
        title: 'Error',
        text: error.message || "Error al iniciar sesión.",
        icon: 'error'
      });
      setMessage(error.message || "Error al iniciar sesión");
    }
  };

  return (
    <div className="login-container">
      <h2>{isRegistering ? "Registrarse" : "Iniciar Sesión"}</h2>
      <form onSubmit={handleSubmit}>
        {isRegistering ? (
          <>
            {/* ... Campos de registro (Sin cambios) ... */}
            <div>
              <label>Nombre completo:</label>
              <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} />
              {errors.nombre && <span className="error-message">{errors.nombre}</span>}
            </div>
            <div>
              <label>Correo:</label>
              <input type="email" name="correo" value={formData.correo} onChange={handleChange} />
              {errors.correo && <span className="error-message">{errors.correo}</span>}
            </div>
            <div>
              <label>Teléfono (10 dígitos):</label>
              <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} maxLength="10" />
              {errors.telefono && <span className="error-message">{errors.telefono}</span>}
            </div>
            <div>
              <label>Edad (18-100):</label>
              <input type="number" name="edad" value={formData.edad} onChange={handleChange} />
              {errors.edad && <span className="error-message">{errors.edad}</span>}
            </div>
            <div>
              <label>Contraseña:</label>
              <input type="password" name="contraseña" value={formData.contraseña} onChange={handleChange} />
              {errors.contraseña && <span className="error-message">{errors.contraseña}</span>}
              <small style={{ fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>Mín. 8 caracteres, 1 mayúscula, 1 minúscula, 1 número.</small>
            </div>
          </>
        ) : (
          <>
            {/* ... Campos de login (Sin cambios) ... */}
            <div>
              <label>Correo:</label>
              <input type="email" name="correo" value={formData.correo} onChange={handleChange} required />
            </div>
            <div>
              <label>Contraseña:</label>
              <input type="password" name="contraseña" value={formData.contraseña} onChange={handleChange} required />
            </div>
          </>
        )}
        <button type="submit">
          {isRegistering ? "Registrarse" : "Iniciar sesión"}
        </button>
      </form>
      {message && <p className="general-message">{message}</p>}

      <button onClick={() => {
        setIsRegistering(!isRegistering);
        setErrors({});
        setMessage("");
        setFormData({ nombre: "", correo: "", telefono: "", edad: "", contraseña: "" });
      }}>
        {isRegistering ? "Ya tengo una cuenta" : "Crear cuenta"}
      </button>
    </div>
  );
}

export default LoginForm;