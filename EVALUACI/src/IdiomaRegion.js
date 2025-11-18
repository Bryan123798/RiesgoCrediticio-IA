// src/IdiomaRegion.js
import React from 'react';
import { useTranslation } from 'react-i18next';

const IdiomaRegion = () => {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (e) => {
    const selectedLang = e.target.value;
    i18n.changeLanguage(selectedLang);
    console.log(i18n); // Debería mostrar un objeto con changeLanguage()
    localStorage.setItem('i18nextLng', selectedLang); // persistencia
  };

  return (
    <div className="main-content">
      <h2>🌍 {t('welcome')}</h2>
      <p>{t('select_language_region')}</p>

      <form className="settings-form">
        <div className="form-group">
          <label htmlFor="language">{t('language')}:</label>
          <select id="language" onChange={handleLanguageChange} defaultValue={i18n.language}>
            <option value="es">Español</option>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="zh">中文 (Chinese)</option>
            <option value="ar">العربية (Arabic)</option>
            <option value="ru">Русский (Russian)</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="ja">日本語 (Japanese)</option>
            {/* Puedes seguir agregando todos los idiomas que quieras */}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="region">{t('region')}:</label>
          <select id="region">
            <option value="colombia">Colombia</option>
            <option value="usa">Estados Unidos</option>
            <option value="spain">España</option>
          </select>
        </div>

        <button className="btn-save">{t('save')}</button>
      </form>
    </div>
  );
};

export default IdiomaRegion;
