import React, { useState, useEffect, useRef, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import {
  FiSearch, FiBell, FiMoon, FiSun, FiHome, FiFilePlus,
  FiPieChart, FiClock, FiSettings, FiHelpCircle,
  FiChevronsLeft, FiChevronsRight, FiShield // <--- ICONO PARA ADMIN
} from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import Swal from 'sweetalert2';

import Formulario from './Formulario';
import HelpSupport from './HelpSupport';
import LoginForm from './FormLogin';
import UserForm from './UserForm';
import IdiomaRegion from './IdiomaRegion';
import PoliticaPrivacidad from './PoliticaPrivacidad';
import PoliticaCookies from './PoliticaCookies';
import Dashboard from './Dashboard';
import Analitica from './Analitica';
import Historial from './Historial';

// --- Componentes del Panel de Admin (los crearás después) ---
import AdminDashboard from './AdminDashboard';
import UserManagement from './UserManagement';
// import AllEvaluationsAdminView from './AllEvaluationsAdminView'; // Para el futuro

import { EvaluacionesProvider, EvaluacionesContext } from './EvaluacionesContext';

import './App.css';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("token"));
  const [userName, setUserName] = useState(localStorage.getItem("userName") || "");
  const [userRole, setUserRole] = useState(localStorage.getItem("userRole") || "");

  const [notifications, setNotifications] = useState([
    // { id: Date.now(), text: "Bienvenido al sistema.", time: "Recién" },
  ]);
  const { t } = useTranslation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const userMenuRef = useRef(null);
  const notificationRef = useRef(null);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode === "true") {
      setDarkMode(true);
      document.body.classList.add("dark-mode");
    }
    const savedSidebarState = localStorage.getItem("sidebarCollapsed");
    if (savedSidebarState === "true") {
        setIsSidebarCollapsed(true);
    }

    const token = localStorage.getItem("token");
    const storedName = localStorage.getItem("userName");
    const storedRole = localStorage.getItem("userRole");
    const storedId = localStorage.getItem("user_id"); // <--- Verifica si hay ID al cargar

    if (token && storedName && storedRole && storedId) { // <-- Comprueba todo
        setIsAuthenticated(true);
        setUserName(storedName);
        setUserRole(storedRole); 
    } else {
        // Si falta algo, limpia todo para evitar inconsistencias
        localStorage.clear(); // O elimina uno por uno
        setIsAuthenticated(false);
        setUserName("");
        setUserRole("");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("darkMode", darkMode);
    document.body.classList.toggle("dark-mode", darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", isSidebarCollapsed);
  }, [isSidebarCollapsed]);

  useEffect(() => {
      const handleClickOutside = (event) => {
          if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
              setIsMenuOpen(false);
          }
          if (notificationRef.current && !notificationRef.current.contains(event.target)) {
              setIsNotificationOpen(false);
          }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
          document.removeEventListener("mousedown", handleClickOutside);
      };
  }, []);

  const getInitials = (name) => {
      if (!name || typeof name !== 'string') return "?";
      return name.trim().split(' ').filter(w => w.length > 0).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  };

  const toggleMenu = () => {
      setIsMenuOpen(prev => !prev);
      if (isNotificationOpen && !isMenuOpen) setIsNotificationOpen(false);
  };

  const toggleNotifications = () => {
      setIsNotificationOpen(prev => !prev);
      if (isMenuOpen && !isNotificationOpen) setIsMenuOpen(false);
  };

  const toggleSidebar = () => setIsSidebarCollapsed(prev => !prev);

  const LogoutButton = () => {
    const navigate = useNavigate();
    const { limpiarEvaluaciones } = useContext(EvaluacionesContext);

    const handleLogoutClick = async () => {
        setIsMenuOpen(false);
        Swal.fire({
            title: 'Cerrando sesión',
            text: 'Espere un momento, por favor.',
            icon: 'info',
            showConfirmButton: false,
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading(); }
        });
        await delay(500);
        Swal.close();

        // Limpia TODO localStorage al cerrar sesión
        localStorage.removeItem("token");
        localStorage.removeItem("userName");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userLogged");
        localStorage.removeItem("user_id"); // <--- ¡AÑADIDO!
        localStorage.removeItem("evaluaciones"); // Considera limpiar otros datos


        setIsAuthenticated(false);
        setUserName("");
        setUserRole("");

        if (limpiarEvaluaciones) {
            limpiarEvaluaciones();
        }
        navigate('/login');
    };
    return <button onClick={handleLogoutClick}>{t('Cerrar sesión')}</button>;
  }

  // --- FUNCIÓN CORREGIDA ---
  const handleLoginSuccess = (userData) => {
    console.log("App.js - Recibido en handleLoginSuccess:", userData); // Log entrante

    const nameToSet = userData?.nombre || "Usuario"; 
    const token = userData?.access_token;
    const role = userData?.role; 
    const userId = userData?.user_id; // <--- EXTRAER userId

    console.log("App.js - Intentando guardar:", { token, nameToSet, role, userId }); // Log guardado

    // ¡La condición DEBE incluir userId!
    if (token && nameToSet && role && userId) { 
        
        localStorage.setItem("token", token);
        localStorage.setItem("userName", nameToSet);
        localStorage.setItem("userRole", role); 
        localStorage.setItem("user_id", userId); // <--- ¡GUARDAR userId!

        setIsAuthenticated(true);
        setUserName(nameToSet);
        setUserRole(role);
        console.log("App.js: Usuario autenticado. userName:", nameToSet, "Role:", role, "UserID:", userId);

    } else {
        console.error("App.js: Login success pero faltan datos (token, nombre, rol o user_id).", userData);
        localStorage.removeItem("token");
        localStorage.removeItem("userName");
        localStorage.removeItem("userRole");
        localStorage.removeItem("user_id"); // <--- REMOVER userId en error
        setIsAuthenticated(false);
        setUserName("");
        setUserRole("");
    }
  };
  // --- FIN FUNCIÓN CORREGIDA ---

  // --- FUNCIÓN AÑADIDA PARA ACTUALIZAR NOMBRE ---
  const handleUserNameUpdate = (newName) => {
    if (newName && typeof newName === 'string') {
        setUserName(newName); 
        localStorage.setItem("userName", newName); 
        console.log("App.js: Nombre de usuario actualizado a:", newName);
    } else {
        console.warn("App.js: Intento de actualizar nombre con valor inválido:", newName);
    }
  };
  // --- FIN FUNCIÓN AÑADIDA ---


  const clearNotifications = (e) => {
      e.stopPropagation();
      setNotifications([]);
  };

  const PrivateRoute = ({ element }) => (
    isAuthenticated ? element : <Navigate to="/login" replace />
  );

  const AdminRoute = ({ element }) => (
    (isAuthenticated && userRole === 'admin')
      ? element
      : <Navigate to="/" replace />
  );

  return (
    <EvaluacionesProvider isAuthenticated={isAuthenticated} setNotifications={setNotifications}>
      <Router>
        {!isAuthenticated ? (
          <Routes>
            <Route path="/login" element={<LoginForm onLoginSuccess={handleLoginSuccess} />} />
            <Route path="/politica-privacidad" element={<PoliticaPrivacidad />} />
            <Route path="/politica-cookies" element={<PoliticaCookies />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <div className={`app ${isSidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
            <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
              <Link to="/" className="sidebar-logo">
                  <FiHome />
                  {!isSidebarCollapsed && <span className="logo-text">Dash<span>Board</span></span>}
              </Link>
              <div className="sidebar-top">
                  <nav className="menu">
                      <NavLink to="/" className="menu-item" end>
                          <FiHome className="menu-icon" />
                          {!isSidebarCollapsed && <span>{t('Panel')}</span>}
                      </NavLink>
                      <NavLink to="/nueva-evaluacion" className="menu-item">
                          <FiFilePlus className="menu-icon" />
                          {!isSidebarCollapsed && <span>{t('Nueva Evaluación')}</span>}
                      </NavLink>
                      <NavLink to="/analitica" className="menu-item">
                          <FiPieChart className="menu-icon" />
                          {!isSidebarCollapsed && <span>{t('Analítica')}</span>}
                      </NavLink>
                      <NavLink to="/historial" className="menu-item">
                          <FiClock className="menu-icon" />
                          {!isSidebarCollapsed && <span>{t('Historial')}</span>}
                      </NavLink>
                      <NavLink to="/ajustes" className="menu-item">
                          <FiSettings className="menu-icon" />
                          {!isSidebarCollapsed && <span>{t('Ajustes')}</span>}
                      </NavLink>
                      {userRole === 'admin' && (
                        <NavLink to="/admin/dashboard" className="menu-item">
                          <FiShield className="menu-icon" />
                          {!isSidebarCollapsed && <span>{t('Panel Admin')}</span>}
                        </NavLink>
                      )}
                  </nav>
              </div>
              <div className="sidebar-bottom">
                  <NavLink to="/help-support" className="menu-item">
                      <FiHelpCircle className="menu-icon" />
                      {!isSidebarCollapsed && <span>{t('Ayuda y Soporte')}</span>}
                  </NavLink>
                  <button className="sidebar-toggle" onClick={toggleSidebar}>
                      {isSidebarCollapsed ? <FiChevronsRight /> : <FiChevronsLeft />}
                  </button>
              </div>
            </aside>

            <div className="content">
              <header className="header">
                <div className="header-left"></div>
                <div className="header-center">
                 
                </div>
                <div className="header-right">
                    {darkMode ? ( <FiSun className="icon" onClick={() => setDarkMode(false)} /> ) : ( <FiMoon className="icon" onClick={() => setDarkMode(true)} /> )}
                    <div className="notification" ref={notificationRef}>
                      <FiBell className="icon" onClick={toggleNotifications} />
                      {notifications.length > 0 && <span className="dot"></span>}
                      {isNotificationOpen && (
                        <div className="dropdown-menu notification-menu">
                          <h4>{t('Notificaciones')}</h4>
                          {notifications.length === 0 ? (
                            <p className="no-notif">{t('No hay notificaciones')}</p>
                          ) : (
                            <ul>
                              {notifications.map(notif => (
                                <li key={notif.id}> <p>{notif.text}</p> <span>{notif.time}</span> </li>
                              ))}
                            </ul>
                          )}
                          {notifications.length > 0 && (
                             <button className="clear-button" onClick={clearNotifications}> {t('Limpiar todo')} </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="avatar-container" ref={userMenuRef}>
                      <div className="avatar" onClick={toggleMenu}>
                          {getInitials(userName)}
                      </div>
                      {isMenuOpen && (
                        <div className="dropdown-menu">
                          <LogoutButton />
                        </div>
                      )}
                    </div>
                </div>
              </header>

              <Routes>
                  <Route path="/" element={<PrivateRoute element={<Dashboard />} />} />
                  <Route path="/nueva-evaluacion" element={<PrivateRoute element={<Formulario />} />} />
                  <Route path="/analitica" element={<PrivateRoute element={<Analitica />} />} />
                  <Route path="/historial" element={<PrivateRoute element={<Historial />} />} />
                  
                  {/* --- RUTA CORREGIDA --- */}
                  <Route 
                    path="/ajustes" 
                    element={
                        <PrivateRoute 
                            element={<UserForm darkMode={darkMode} onNameUpdate={handleUserNameUpdate} />} 
                        />} 
                  />
                  {/* --- FIN RUTA CORREGIDA --- */}

                  <Route path="/help-support" element={<PrivateRoute element={<HelpSupport />} />} />
                  <Route path="/idioma-region" element={<PrivateRoute element={<IdiomaRegion />} />} />
                  <Route path="/politica-privacidad" element={<PrivateRoute element={<PoliticaPrivacidad />} />} />
                  <Route path="/politica-cookies" element={<PrivateRoute element={<PoliticaCookies />} />} />
                  
                  <Route path="/admin/dashboard" element={<AdminRoute element={<AdminDashboard />} />} />
                  <Route path="/admin/users" element={<AdminRoute element={<UserManagement />} />} />
                  {/* Puedes añadir más rutas como:
                  <Route path="/admin/all-evaluations" element={<AdminRoute element={<AllEvaluationsAdminView />} />} /> 
                  */}

                  <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </div>
        )}
      </Router>
    </EvaluacionesProvider>
  );
}

export default App;