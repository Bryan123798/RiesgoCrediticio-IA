import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      welcome: "Welcome",
      select_language_region: "Select a language",
      language: "Language",
      save: "Save",
      panel: "Dashboard",
      new_evaluation: "New Evaluation",
      analytics: "Analytics",
      history: "History",
      settings: "Settings",
      help_support: "Help & Support",
      logout: "Log Out",
      search_evaluations: "Search evaluations...",
      login: "Log In",
      register: "Register",
      full_name: "Full Name",
      email: "Email",
      phone: "Phone",
      age: "Age",
      password: "Password",
      create_account: "Create account",
      already_have_account: "I already have an account",
      accept_privacy_cookies: "By continuing, you accept our Privacy Policy and Cookie Policy.",
      privacy_policy: "Privacy Policy",
      cookie_policy: "Cookie Policy"
    }
  },
  es: {
    translation: {
      welcome: "Bienvenido",
      select_language_region: "Selecciona un idioma",
      language: "Idioma",
      save: "Guardar",
      panel: "Panel",
      new_evaluation: "Nueva Evaluación",
      analytics: "Analítica",
      history: "Historial",
      settings: "Ajustes",
      help_support: "Ayuda y Soporte",
      logout: "Cerrar Sesión",
      search_evaluations: "Buscar evaluaciones...",
      login: "Iniciar Sesión",
      register: "Registrarse",
      full_name: "Nombre completo",
      email: "Correo",
      phone: "Teléfono",
      age: "Edad",
      password: "Contraseña",
      create_account: "Crear cuenta",
      already_have_account: "Ya tengo una cuenta",
      accept_privacy_cookies: "Al continuar, aceptas nuestra Política de Privacidad y Política de Cookies.",
      privacy_policy: "Política de Privacidad",
      cookie_policy: "Política de Cookies"
    }
  },
  fr: {
    translation: {
      welcome: "Bienvenue",
      select_language_region: "Sélectionnez une langue",
      language: "Langue",
      save: "Enregistrer",
      panel: "Tableau de bord",
      new_evaluation: "Nouvelle Évaluation",
      analytics: "Analytique",
      history: "Historique",
      settings: "Paramètres",
      help_support: "Aide et Support",
      logout: "Se Déconnecter",
      search_evaluations: "Rechercher des évaluations...",
      login: "Connexion",
      register: "S'inscrire",
      full_name: "Nom complet",
      email: "E-mail",
      phone: "Téléphone",
      age: "Âge",
      password: "Mot de passe",
      create_account: "Créer un compte",
      already_have_account: "J'ai déjà un compte",
      accept_privacy_cookies: "En continuant, vous acceptez notre Politique de Confidentialité et notre Politique de Cookies.",
      privacy_policy: "Politique de Confidentialité",
      cookie_policy: "Politique de Cookies"
    }
  },
  de: {
    translation: {
      welcome: "Willkommen",
      select_language_region: "Sprache auswählen",
      language: "Sprache",
      save: "Speichern",
      panel: "Dashboard",
      new_evaluation: "Neue Bewertung",
      analytics: "Analytik",
      history: "Verlauf",
      settings: "Einstellungen",
      help_support: "Hilfe & Support",
      logout: "Abmelden",
      search_evaluations: "Bewertungen suchen...",
      login: "Anmelden",
      register: "Registrieren",
      full_name: "Vollständiger Name",
      email: "E-Mail",
      phone: "Telefon",
      age: "Alter",
      password: "Passwort",
      create_account: "Konto erstellen",
      already_have_account: "Ich habe bereits ein Konto",
      accept_privacy_cookies: "Durch die Fortsetzung akzeptieren Sie unsere Datenschutz- und Cookie-Richtlinien.",
      privacy_policy: "Datenschutzrichtlinie",
      cookie_policy: "Cookie-Richtlinie"
    }
  },
  zh: {
    translation: {
      welcome: "欢迎",
      select_language_region: "选择语言",
      language: "语言",
      save: "保存",
      panel: "仪表板",
      new_evaluation: "新评估",
      analytics: "分析",
      history: "历史记录",
      settings: "设置",
      help_support: "帮助与支持",
      logout: "登出",
      search_evaluations: "搜索评估...",
      login: "登录",
      register: "注册",
      full_name: "全名",
      email: "电子邮件",
      phone: "电话",
      age: "年龄",
      password: "密码",
      create_account: "创建账户",
      already_have_account: "我已有账户",
      accept_privacy_cookies: "继续表示您接受我们的隐私政策和Cookie政策。",
      privacy_policy: "隐私政策",
      cookie_policy: "Cookie政策"
    }
  },
  ar: {
    translation: {
      welcome: "أهلاً بك",
      select_language_region: "اختر اللغة",
      language: "اللغة",
      save: "حفظ",
      panel: "لوحة التحكم",
      new_evaluation: "تقييم جديد",
      analytics: "تحليلات",
      history: "السجل",
      settings: "الإعدادات",
      help_support: "المساعدة والدعم",
      logout: "تسجيل الخروج",
      search_evaluations: "ابحث عن التقييمات...",
      login: "تسجيل الدخول",
      register: "إنشاء حساب",
      full_name: "الاسم الكامل",
      email: "البريد الإلكتروني",
      phone: "الهاتف",
      age: "العمر",
      password: "كلمة المرور",
      create_account: "إنشاء حساب",
      already_have_account: "لدي حساب بالفعل",
      accept_privacy_cookies: "بالمتابعة، فإنك تقبل سياسة الخصوصية وسياسة ملفات تعريف الارتباط.",
      privacy_policy: "سياسة الخصوصية",
      cookie_policy: "سياسة ملفات تعريف الارتباط"
    }
  },
  ru: {
    translation: {
      welcome: "Добро пожаловать",
      select_language_region: "Выберите язык",
      language: "Язык",
      save: "Сохранить",
      panel: "Панель управления",
      new_evaluation: "Новая оценка",
      analytics: "Аналитика",
      history: "История",
      settings: "Настройки",
      help_support: "Помощь и поддержка",
      logout: "Выйти",
      search_evaluations: "Поиск оценок...",
      login: "Войти",
      register: "Зарегистрироваться",
      full_name: "Полное имя",
      email: "Эл. почта",
      phone: "Телефон",
      age: "Возраст",
      password: "Пароль",
      create_account: "Создать аккаунт",
      already_have_account: "У меня уже есть аккаунт",
      accept_privacy_cookies: "Продолжая, вы принимаете нашу Политику конфиденциальности и Политику использования файлов cookie.",
      privacy_policy: "Политика конфиденциальности",
      cookie_policy: "Политика использования файлов cookie"
    }
  },
  hi: {
    translation: {
      welcome: "स्वागत है",
      select_language_region: "भाषा चुनें",
      language: "भाषा",
      save: "सहेजें",
      panel: "डैशबोर्ड",
      new_evaluation: "नई मूल्यांकन",
      analytics: "विश्लेषण",
      history: "इतिहास",
      settings: "सेटिंग्स",
      help_support: "मदद और समर्थन",
      logout: "लॉग आउट",
      search_evaluations: "मूल्यांकनों की खोज करें...",
      login: "लॉगिन",
      register: "पंजीकरण करें",
      full_name: "पूरा नाम",
      email: "ईमेल",
      phone: "फ़ोन",
      age: "आयु",
      password: "पासवर्ड",
      create_account: "खाता बनाएँ",
      already_have_account: "मेरे पास पहले से एक खाता है",
      accept_privacy_cookies: "जारी रखने से, आप हमारी गोपनीयता नीति और कुकी नीति को स्वीकार करते हैं।",
      privacy_policy: "गोपनीयता नीति",
      cookie_policy: "कुकी नीति"
    }
  },
  ja: {
    translation: {
      welcome: "ようこそ",
      select_language_region: "言語を選択",
      language: "言語",
      save: "保存する",
      panel: "ダッシュボード",
      new_evaluation: "新しい評価",
      analytics: "分析",
      history: "履歴",
      settings: "設定",
      help_support: "ヘルプとサポート",
      logout: "ログアウト",
      search_evaluations: "評価を検索...",
      login: "ログイン",
      register: "登録",
      full_name: "氏名",
      email: "メールアドレス",
      phone: "電話番号",
      age: "年齢",
      password: "パスワード",
      create_account: "アカウント作成",
      already_have_account: "すでにアカウントをお持ちの方",
      accept_privacy_cookies: "続行することで、当社のプライバシーポリシーおよびクッキーポリシーに同意したことになります。",
      privacy_policy: "プライバシーポリシー",
      cookie_policy: "クッキーポリシー"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'es',
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      caches: ['localStorage']
    }
  });

export default i18n;
