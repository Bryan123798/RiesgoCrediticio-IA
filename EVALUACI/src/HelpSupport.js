import React from 'react';
import { FiHelpCircle, FiClock, FiMail, FiPhone } from "react-icons/fi"; // Importar los iconos necesarios

const HelpSupport = () => {
  return (
    <div className="help-container">
      <div className="help-section">
        <h2 className="help-title">
          <FiHelpCircle className="help-icon" />
          Canales de Atención
        </h2>
        <div className="contact-list">
          <div className="contact-item">
            <span className="info-label">🏢 Atención Física:</span>
            <p className="info-content">Oficinas principales en Calle Ficticia 123, Ciudad Ejemplo</p>
          </div>
          <div className="contact-item">
            <span className="info-label">💻 Atención Virtual:</span>
            <p className="info-content">Chat en línea o correo electrónico</p>
          </div>
        </div>
      </div>

      <div className="help-section">
        <h2 className="help-title">
          <FiClock className="help-icon" />
          Horarios de Atención
        </h2>
        <div className="schedule-grid">
          <div className="time-card">
            <span className="time-label">Lunes a Viernes </span>
            <span className="time-hours">8:00 AM - 6:00 PM</span>
          </div>
          <div className="time-card">
            <span className="time-label">Sábados </span>
            <span className="time-hours">9:00 AM - 1:00 PM</span>
          </div>
          <div className="time-card">
            <span className="time-label closed">Domingos y Festivos </span>
            <span className="time-hours closed">Cerrado</span>
          </div>
        </div>
      </div>

      <div className="help-section">
        <h2 className="help-title">
          <FiMail className="help-icon" />
          Medios de Comunicación
        </h2>
        <div className="com-grid">
          <div className="com-card email">
            <span className="com-label">Correo electrónico</span>
            <span className="com-value">soporte@ejemplo.com</span>
          </div>
          <div className="com-card chat">
            <span className="com-label">Chat en línea</span>
            <span className="com-value">Disponible 24/7</span>
          </div>
        </div>
      </div>

      <div className="help-section">
        <h2 className="help-title">
          <FiPhone className="help-icon" />
          Teléfonos de Contacto
        </h2>
        <div className="phone-grid">
          <div className="phone-card">
            <span className="phone-label">Central Telefónica</span>
            <span className="phone-number">+1 (555) 123-4567</span>
          </div>
          <div className="phone-card">
            <span className="phone-label">Atención Clientes</span>
            <span className="phone-number">+1 (555) 987-6543</span>
          </div>
          <div className="phone-card">
            <span className="phone-label">Soporte Técnico</span>
            <span className="phone-number">+1 (555) 222-3333</span>
          </div>
        </div>
      </div>

      <div className="help-cta">
        <p className="cta-text">
          Gracias por confiar en nosotros<br />
          Siempre listos para ayudarte 💙
        </p>
      </div>
    </div>
  );
};

export default HelpSupport;