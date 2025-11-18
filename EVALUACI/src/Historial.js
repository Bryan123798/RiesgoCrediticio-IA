import React, { useEffect, useContext } from 'react';
import { EvaluacionesContext } from './EvaluacionesContext';

function Historial() {
  const { evaluaciones, cargarEvaluaciones, cargando, error } = useContext(EvaluacionesContext); // No necesitamos eliminarEvaluacionPorId aquí

  useEffect(() => {
    console.log("Historial.js montado. Llamando a cargarEvaluaciones...");
    cargarEvaluaciones();
  }, [cargarEvaluaciones]);

  if (cargando) {
    return <p>Cargando historial de evaluaciones...</p>;
  }
  if (error) {
    return <p style={{ color: 'red' }}>Error al cargar el historial: {error}</p>;
  }
  if (evaluaciones.length === 0) {
    return <p>No tienes evaluaciones registradas.</p>;
  }

  const resumen = evaluaciones.reduce(
    (acc, evalItem) => {
      acc.total += 1;
      acc.totalIngresos += parseFloat(evalItem.ingresos || 0);
      acc.totalDeudas += parseFloat(evalItem.deudas || 0);
      acc.totalAntiguedad += parseFloat(evalItem.antiguedadLaboral || 0);
      acc.riesgos[evalItem.riesgo] = (acc.riesgos[evalItem.riesgo] || 0) + 1;
      return acc;
    },
    {
      total: 0,
      totalIngresos: 0,
      totalDeudas: 0,
      totalAntiguedad: 0,
      riesgos: {},
    }
  );

  const promedio = resumen.total > 0 ? {
    ingresos: (resumen.totalIngresos / resumen.total).toFixed(2),
    deudas: (resumen.totalDeudas / resumen.total).toFixed(2),
    antiguedad: (resumen.totalAntiguedad / resumen.total).toFixed(2),
  } : { ingresos: 0, deudas: 0, antiguedad: 0 };

  return (
    <div className="historial-container" style={{ padding: 20 }}>
      <h2>Historial de Evaluaciones</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Ingresos (USD)</th>
            <th>Deudas (USD)</th>
            <th>Historial Crediticio</th>
            <th>Antigüedad Laboral</th>
            <th>RESULTADO IA</th> {/* Se mantiene el nombre de la columna como en tu imagen */}
            {/* <th>ACCIONES</th> Se elimina esta cabecera */}
          </tr>
        </thead>
        <tbody>
          {evaluaciones.map((evalItem) => (
            <tr key={evalItem.id}>
              <td>{evalItem.id}</td>
              <td>{new Date(evalItem.fecha).toLocaleString()}</td>
              <td>${evalItem.ingresos?.toFixed(2) || 'N/A'}</td>
              <td>${evalItem.deudas?.toFixed(2) || 'N/A'}</td>
              <td>{evalItem.historialCrediticio || 'N/A'}</td>
              <td>{evalItem.antiguedadLaboral ? `${evalItem.antiguedadLaboral} años` : 'N/A'}</td>
              <td style={{ fontWeight: 'bold' }}>
                  {evalItem.riesgo ? evalItem.riesgo.toUpperCase() : 'PENDIENTE'}
              </td>
              {/* Se elimina la celda del botón Eliminar */}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="informe-beta" style={{ marginTop: '40px' }}>
        <h3>Informe Beta (Versión Preliminar)</h3>
        <p><strong>Total de Evaluaciones:</strong> {resumen.total}</p>
        <p><strong>Promedio de Ingresos:</strong> ${promedio.ingresos}</p>
        <p><strong>Promedio de Deudas:</strong> ${promedio.deudas}</p>
        <p><strong>Antigüedad Promedio:</strong> {promedio.antiguedad} años</p>
        <p><strong>Distribución de Riesgo:</strong></p>
        <ul>
          {Object.entries(resumen.riesgos).map(([riesgo, cantidad]) => (
            <li key={riesgo}>{riesgo ? riesgo.toUpperCase() : 'N/A'}: {cantidad}</li>
          ))}
        </ul>
        <small>Este informe es una versión beta y será mejorado con IA próximamente.</small>
      </div>
    </div>
  );
}

export default Historial;