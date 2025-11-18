// userService.js

// Obtener usuarios del localStorage
function getUsers() {
  const users = localStorage.getItem("usuarios");
  return users ? JSON.parse(users) : [];
}

// Guardar usuarios en el localStorage
function saveUsers(users) {
  localStorage.setItem("usuarios", JSON.stringify(users));
}

// Registrar un nuevo usuario
export function registerUser(userData) {
  const users = getUsers();

  // Encriptación simple de contraseña (solo demostración)
  const usuarioNuevo = {
    ...userData,
    contraseña: btoa(userData.contraseña), // cifrado base64 (no seguro para producción)
    fechaRegistro: new Date().toISOString()
  };

  users.push(usuarioNuevo);
  saveUsers(users);
}

// Verificar existencia del usuario por correo
export function findUser(correo) {
  const users = getUsers();
  return users.find(user => user.correo === correo);
}

// Iniciar sesión
export function loginUser(correo, contraseña) {
  const users = getUsers();
  const user = users.find(user => user.correo === correo);

  if (user && atob(user.contraseña) === contraseña) {
    return true;
  }

  return false;
}
