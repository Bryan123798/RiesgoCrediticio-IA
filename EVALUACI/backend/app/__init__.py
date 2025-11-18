# app/__init__.py
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_jwt_extended import JWTManager

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()

def create_app():
    app = Flask(__name__, instance_relative_config=False)
    app.config.from_object('config.Config')  # Aquí se cargan las configuraciones

    # Inicializa las extensiones
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app) # CORS ya está inicializado globalmente, ¡bien!
    jwt.init_app(app)

    # Registra las rutas o blueprints
    from app.routes.auth import auth_bp
    from app.routes.user import user_bp # <--- DESCOMENTADO: Asumiendo que aquí está /api/usuario
    from app.routes.evaluacion import evaluacion_bp
    from app.routes.admin_routes import admin_bp

    app.register_blueprint(auth_bp, url_prefix='/api')
    app.register_blueprint(user_bp, url_prefix='/api') # <--- DESCOMENTADO: Registra el blueprint de usuario
    app.register_blueprint(evaluacion_bp, url_prefix='/api')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    return app