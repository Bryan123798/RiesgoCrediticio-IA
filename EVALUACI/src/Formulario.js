import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { EvaluacionesContext } from './EvaluacionesContext';
import { registrarEvaluacion } from './api'; // Si tienes backend, si no, puedes ignorar
import './formulario.css';

function Formulario() {
  const [formData, setFormData] = useState({
    ingresos: '',
    deudas: '',
    historialCrediticio: 'bueno',
    antiguedadLaboral: '',
  });
  const [errores, setErrores] = useState({});
  const [mensajeExito, setMensajeExito] = useState('');
  const navigate = useNavigate();

  const { agregarEvaluacion } = useContext(EvaluacionesContext);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errores[name]) {
      setErrores(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validarFormulario = () => {
    const nuevosErrores = {};
    const MIN_INGRESOS = 1;
    const MAX_ANTIGUEDAD = 70;

    if (!formData.ingresos.trim()) {
      nuevosErrores.ingresos = 'Campo requerido';
    } else if (isNaN(formData.ingresos) || parseFloat(formData.ingresos) < MIN_INGRESOS) {
      nuevosErrores.ingresos = `Mínimo $${MIN_INGRESOS} USD`;
    }

    if (!formData.deudas.trim()) {
      nuevosErrores.deudas = 'Campo requerido';
    } else if (isNaN(formData.deudas) || parseFloat(formData.deudas) < 0) {
      nuevosErrores.deudas = 'Mínimo $0 USD';
    }

    if (!formData.antiguedadLaboral.trim()) {
      nuevosErrores.antiguedadLaboral = 'Campo requerido';
    } else if (isNaN(formData.antiguedadLaboral) ||
      parseFloat(formData.antiguedadLaboral) < 0 ||
      parseFloat(formData.antiguedadLaboral) > MAX_ANTIGUEDAD) {
      nuevosErrores.antiguedadLaboral = `Entre 0 y ${MAX_ANTIGUEDAD} años`;
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validarFormulario()) {
      try {
        // Agregamos la fecha actual a la evaluación
        const evaluacionConFecha = {
          ...formData,
          fecha: new Date().toISOString(),  // guardamos string ISO para evitar problemas
          ingresos: parseFloat(formData.ingresos),
          deudas: parseFloat(formData.deudas),
          antiguedadLaboral: parseFloat(formData.antiguedadLaboral),
        };

        // Si tienes backend, descomenta esto:
        // const token = localStorage.getItem("token");
        // const res = await registrarEvaluacion(evaluacionConFecha, token);
        // console.log("Respuesta backend:", res);

        agregarEvaluacion(evaluacionConFecha);

        setMensajeExito('Datos enviados exitosamente.');
      } catch (error) {
        setMensajeExito("Hubo un error al enviar los datos.");
      }

      setTimeout(() => {
        setMensajeExito('');
        navigate('/');
      }, 3000);
    }
  };

  return (
    <div className="app-container">
      <div className="titulo-principal">
        <h1>Evaluación de Riesgo Crediticio (USD)</h1>
      </div>

      <form onSubmit={handleSubmit} className="credit-form">
        <div className="form-group">
          <label>Ingresos mensuales (USD):</label>
          <input
            type="number"
            name="ingresos"
            value={formData.ingresos}
            onChange={handleChange}
            min="1"
            step="1"
            placeholder="Mínimo $1"
          />
          {errores.ingresos && <span className="error">{errores.ingresos}</span>}
        </div>

        <div className="form-group">
          <label>Deudas actuales (USD):</label>
          <input
            type="number"
            name="deudas"
            value={formData.deudas}
            onChange={handleChange}
            min="0"
            step="1"
            placeholder="Mínimo $0"
          />
          {errores.deudas && <span className="error">{errores.deudas}</span>}
        </div>

        <div className="form-group">
          <label>Historial crediticio:</label>
          <select
            name="historialCrediticio"
            value={formData.historialCrediticio}
            onChange={handleChange}
          >
            <option value="bueno">Bueno</option>
            <option value="regular">Regular</option>
            <option value="malo">Malo</option>
          </select>
        </div>

        <div className="form-group">
          <label>Antigüedad laboral (años):</label>
          <input
            type="number"
            name="antiguedadLaboral"
            value={formData.antiguedadLaboral}
            onChange={handleChange}
            min="0"
            max="70"
            step="1"
            placeholder="0-70 años"
          />
          {errores.antiguedadLaboral && <span className="error">{errores.antiguedadLaboral}</span>}
        </div>

        <button type="submit" className="submit-btn">
          Enviar para evaluación
        </button>
      </form>

      {mensajeExito && (
        <div className="mensaje-exito">
          <p>{mensajeExito}</p>
        </div>
      )}
    </div>
  );
}

export default Formulario;
