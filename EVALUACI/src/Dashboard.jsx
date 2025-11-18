import React, { useEffect, useContext } from "react"; // <--- Asegúrate de importar useEffect y useContext
import { EvaluacionesContext } from "./EvaluacionesContext"; // <--- Importa el contexto

function Dashboard() {
  // --- 👇 Obtén cargarEvaluaciones, cargando y error del contexto 👇 ---
  const { evaluaciones, eliminarEvaluacionPorId, cargarEvaluaciones, cargando, error } = useContext(EvaluacionesContext);

  // --- 👇 Añade useEffect para cargar las evaluaciones cuando el componente se monta 👇 ---
  useEffect(() => {
    console.log("Dashboard.js montado. Llamando a cargarEvaluaciones...");
    cargarEvaluaciones();
  }, [cargarEvaluaciones]); // La dependencia asegura que se llame si la función cambia (poco probable aquí)
  // --- 👆 ---

  const handleEliminar = (id) => {
    if (window.confirm("¿Seguro quieres eliminar esta evaluación?")) {
      eliminarEvaluacionPorId(id);
    }
  };

  // --- Manejo de estados de carga y error ---
  if (cargando) return <p>Cargando evaluaciones...</p>;
  if (error) return <p style={{ color: 'red' }}>Error al cargar evaluaciones: {error}</p>;
  // --- Fin del manejo de estados ---

  return (
    <div className="dashboard-box">
      <h2>Evaluaciones Registradas</h2>
      {evaluaciones.length === 0 ? (
        <p>No hay evaluaciones registradas.</p>
      ) : (
        <div className="table-container">
          <table className="styled-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Ingresos (USD)</th>
                <th>Deudas (USD)</th>
                <th>Historial Crediticio</th>
                <th>Antigüedad Laboral</th>
                <th>Resultado IA</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {evaluaciones.map((ev) => (
                <tr key={ev.id}>
                  <td>{ev.id}</td>
                  <td>${ev.ingresos?.toFixed(2) || 'N/A'}</td>
                  <td>${ev.deudas?.toFixed(2) || 'N/A'}</td>
                  <td>{ev.historialCrediticio || 'N/A'}</td>
                  <td>{ev.antiguedadLaboral ? `${ev.antiguedadLaboral} años` : 'N/A'}</td>
                  <td>
                    {/* --- 👇 CORRECCIÓN: Usa ev.riesgo en lugar de ev.resultado y ponlo en mayúsculas 👇 --- */}
                    <span className="pill">
                      {ev.riesgo ? ev.riesgo.toUpperCase() : "Pendiente"}
                    </span>
                    {/* --- 👆 --- */}
                  </td>
                  <td>
                    <button className="delete-btn" onClick={() => handleEliminar(ev.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mantén tus estilos como los tenías */}
      <style>{`
        .dashboard-box {
          background: #fff;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        .table-container {
          overflow-x: auto;
        }
        .styled-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
          margin-top: 16px;
        }
        .styled-table th,
        .styled-table td {
          padding: 12px;
          border-bottom: 1px solid #ddd;
          text-align: left;
        }
        .styled-table thead tr {
          background-color: #f3f4f6;
        }
        .styled-table tbody tr:hover {
          background-color: #f9fafb;
        }
        .pill {
          display: inline-block;
          padding: 4px 8px;
          font-size: 12px;
          border-radius: 9999px;
          font-weight: bold;
        }
        .delete-btn {
          color: #dc2626;
          background: none;
          border: none;
          cursor: pointer;
          font-weight: bold;
        }
        .delete-btn:hover {
          text-decoration: underline;
        }
        body.dark-mode .dashboard-box {
          background: #1f2937;
          color: #f9fafb;
        }
        body.dark-mode .styled-table th,
        body.dark-mode .styled-table td {
          border-bottom: 1px solid #374151;
          color: #d1d5db;
        }
        body.dark-mode .styled-table thead tr {
          background-color: #374151;
        }
        body.dark-mode .styled-table tbody tr:hover {
          background-color: #2d3748;
        }
        body.dark-mode .pill {
          background-color: #2563eb30;
          color: #93c5fd;
        }
        body:not(.dark-mode) .pill { /* Estilo para modo claro */
            background-color: #e0f2fe;
            color: #0369a1;
        }
        body.dark-mode .delete-btn {
          color: #f87171;
        }
      `}</style>
    </div>
  );
}

export default Dashboard;