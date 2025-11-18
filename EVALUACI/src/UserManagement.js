import React, { useEffect, useState } from 'react';
import { getAllUsersAdmin, deleteUserByAdmin, updateUserByAdmin } from './api';
import Swal from 'sweetalert2';

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUsers = async () => {
      if (!token) {
        setError("No autenticado o token no encontrado.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await getAllUsersAdmin(token);
        setUsers(data);
      } catch (err) {
        console.error("Error obteniendo la lista de usuarios (admin):", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token]);

  const handleDeleteUser = async (userId, username) => {
    Swal.fire({
      title: `¿Seguro que quieres eliminar a ${username}?`,
      text: "¡Esta acción no se puede revertir!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteUserByAdmin(userId, token);
          setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
          Swal.fire('¡Eliminado!', `El usuario ${username} ha sido eliminado.`, 'success');
        } catch (err) {
          Swal.fire('Error', `No se pudo eliminar el usuario: ${err.message}`, 'error');
        }
      }
    });
  };

  const handleChangeRole = async (userId, currentRoles) => {
    const { value: newRole } = await Swal.fire({
      title: 'Seleccionar nuevo rol principal',
      input: 'select',
      inputOptions: {
        'user': 'User',
        'admin': 'Admin'
      },
      inputValue: currentRoles.includes('admin') ? 'admin' : 'user',
      showCancelButton: true,
      inputValidator: (value) => {
        if (!value) {
          return '¡Necesitas elegir un rol!';
        }
      }
    });

    if (newRole) {
      try {
        const userDataToUpdate = { roles: [newRole] };
        await updateUserByAdmin(userId, userDataToUpdate, token);
        // Volver a cargar los usuarios
        const updatedUsers = await getAllUsersAdmin(token);
        setUsers(updatedUsers);
        Swal.fire('¡Rol Actualizado!', `El rol del usuario ha sido cambiado a ${newRole}.`, 'success');
      } catch (err) {
        Swal.fire('Error', `No se pudo actualizar el rol: ${err.message}`, 'error');
      }
    }
  };

  if (loading) return <p>Cargando lista de usuarios...</p>;
  if (error) return <p style={{ color: 'red' }}>Error al cargar usuarios: {error}</p>;

  return (
    <div style={{ padding: '20px', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
      <h2 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Gestión de Usuarios</h2>
      {users.length === 0 ? (
        <p>No hay usuarios registrados en el sistema.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px', fontSize: '0.9em' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <th style={{ padding: '10px', border: '1px solid #dee2e6', textAlign: 'left' }}>ID</th>
              <th style={{ padding: '10px', border: '1px solid #dee2e6', textAlign: 'left' }}>Username</th>
              <th style={{ padding: '10px', border: '1px solid #dee2e6', textAlign: 'left' }}>Email</th>
              <th style={{ padding: '10px', border: '1px solid #dee2e6', textAlign: 'left' }}>Teléfono</th>
              <th style={{ padding: '10px', border: '1px solid #dee2e6', textAlign: 'left' }}>Edad</th>
              <th style={{ padding: '10px', border: '1px solid #dee2e6', textAlign: 'left' }}>Roles</th>
              <th style={{ padding: '10px', border: '1px solid #dee2e6', textAlign: 'left' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td style={{ padding: '10px', border: '1px solid #dee2e6' }}>{user.id}</td>
                <td style={{ padding: '10px', border: '1px solid #dee2e6' }}>{user.username}</td>
                <td style={{ padding: '10px', border: '1px solid #dee2e6' }}>{user.email}</td>
                <td style={{ padding: '10px', border: '1px solid #dee2e6' }}>{user.phone || 'N/A'}</td>
                <td style={{ padding: '10px', border: '1px solid #dee2e6' }}>{user.age || 'N/A'}</td>
                <td style={{ padding: '10px', border: '1px solid #dee2e6' }}>{user.roles && user.roles.join(', ')}</td>
                <td style={{ padding: '10px', border: '1px solid #dee2e6' }}>
                  <button
                    onClick={() => handleChangeRole(user.id, user.roles)}
                    style={{ marginRight: '8px', padding: '5px 10px', cursor: 'pointer' }}
                  >
                    Editar Rol
                  </button>
                  <button
                    style={{ color: 'red', padding: '5px 10px', cursor: 'pointer' }}
                    onClick={() => handleDeleteUser(user.id, user.username)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default UserManagement;
