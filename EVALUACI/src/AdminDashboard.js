import React from 'react';
import { Link } from 'react-router-dom';

function AdminDashboard() {
  return (
    <div style={{ padding: '20px', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
      <h1 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Panel de Administrador</h1>
      <p>Bienvenido, administrador. Desde aquí puedes gestionar diferentes aspectos del sistema.</p>
      <nav>
        <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
          <li style={{ marginBottom: '10px' }}>
            <Link 
              to="/admin/users" 
              style={{ 
                textDecoration: 'none', 
                color: '#007bff', 
                fontWeight: 'bold',
                padding: '8px 0',
                display: 'inline-block'
              }}
            >
              Gestionar Usuarios
            </Link>
          </li>
          {/* <li style={{ marginBottom: '10px' }}>
            <Link 
              to="/admin/all-evaluations" // Necesitarías crear esta ruta y componente en App.js
              style={{ 
                textDecoration: 'none', 
                color: '#007bff', 
                fontWeight: 'bold',
                padding: '8px 0',
                display: 'inline-block'
              }}
            >
              Ver Todas las Evaluaciones
            </Link>
          </li>
          */}
          {/* Puedes añadir más enlaces a otras secciones del panel de admin aquí */}
        </ul>
      </nav>
    </div>
  );
}

export default AdminDashboard;
