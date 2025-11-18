import React, { useContext, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { EvaluacionesContext } from './EvaluacionesContext';

function Analitica() {
  const { evaluaciones } = useContext(EvaluacionesContext);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  // Convertir strings ISO a Date
  const evaluacionesConFechaDate = evaluaciones.map(ev => ({
    ...ev,
    fecha: ev.fecha instanceof Date ? ev.fecha : new Date(ev.fecha),
  }));

  const filtrarPorFechas = (lista) => {
    const inicio = fechaInicio ? new Date(fechaInicio) : null;
    const fin = fechaFin ? new Date(fechaFin) : null;

    return lista.filter(ev => {
      return (!inicio || ev.fecha >= inicio) && (!fin || ev.fecha <= fin);
    });
  };

  const evaluacionesFiltradas = filtrarPorFechas(evaluacionesConFechaDate);

  const chartData = evaluacionesFiltradas.map(ev => ({
    fecha: ev.fecha.toLocaleDateString(),
    ingresos: Number(ev.ingresos),
    deudas: Number(ev.deudas),
    antiguedad: Number(ev.antiguedadLaboral),
  }));

  return (
    <div style={{ padding: 30 }}>
      <h2>Panel de Analítica</h2>

      <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
        <div>
          <label>Desde:</label><br />
          <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
        </div>
        <div>
          <label>Hasta:</label><br />
          <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} />
        </div>
      </div>

      {!chartData.length ? (
        <p>No hay evaluaciones para el rango seleccionado.</p>
      ) : (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="fecha" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="ingresos" stroke="#4a90e2" name="Ingresos" />
            <Line type="monotone" dataKey="deudas" stroke="#e94e77" name="Deudas" />
            <Line type="monotone" dataKey="antiguedad" stroke="#82ca9d" name="Antigüedad Laboral" />
          </LineChart>
        </ResponsiveContainer>
      )}

      <div style={{ marginTop: 40 }}>
        <h3>Historial de Evaluaciones</h3>
        <ul>
          {evaluacionesFiltradas.map((ev, idx) => (
            <li key={idx}>
              Fecha: {ev.fecha.toLocaleString()}, Ingresos: ${ev.ingresos}, Deudas: ${ev.deudas}, Historial: {ev.historialCrediticio}, Antigüedad: {ev.antiguedadLaboral} años
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Analitica;
