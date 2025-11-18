# app/routes/auth.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from werkzeug.security import generate_password_hash, check_password_hash
from app import db
from app.models.user import User
from app.models.role import Role
import traceback

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        nombre = data.get('nombre')
        correo = data.get('correo')
        telefono = data.get('telefono')
        edad = data.get('edad')
        contraseña = data.get('contraseña')

        if not all([nombre, correo, contraseña]):
            return jsonify({"msg": "Faltan campos obligatorios (nombre, correo, contraseña)"}), 400

        if User.query.filter_by(email=correo).first():
            return jsonify({"msg": "Ya existe un usuario con ese correo"}), 409

        try:
            edad_int = int(edad) if edad else None
        except ValueError:
            return jsonify({"msg": "La edad debe ser un número"}), 400

        nuevo_usuario = User(
            username=nombre,
            email=correo,
            phone=telefono,
            age=edad_int
        )
        nuevo_usuario.is_active = True
        nuevo_usuario.set_password(contraseña)

        user_role = Role.query.filter_by(name='user').first()
        if user_role:
            nuevo_usuario.roles.append(user_role)
        else:
            print("ADVERTENCIA: No se encontró el rol 'user' para asignar al nuevo usuario.")

        db.session.add(nuevo_usuario)
        db.session.commit()

        return jsonify({"msg": "Usuario registrado exitosamente"}), 201

    except Exception as e:
        db.session.rollback()
        print("⛔ Error en /register:")
        traceback.print_exc()
        return jsonify({"msg": "Error en el servidor al registrar", "error": str(e)}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        correo = data.get('correo')
        contraseña = data.get('contraseña')

        if not correo or not contraseña:
            return jsonify({"msg": "Correo y contraseña son requeridos"}), 400

        usuario = User.query.filter_by(email=correo).first()
        if not usuario or not usuario.check_password(contraseña):
            return jsonify({"msg": "Credenciales inválidas"}), 401

        if not usuario.is_active:
            return jsonify({"msg": "Usuario inactivo. No puede iniciar sesión."}), 403

        user_role_name = 'admin' if usuario.has_role('admin') else \
                         (usuario.roles[0].name if usuario.roles else 'user')

        additional_claims = {"role": user_role_name}
        access_token = create_access_token(identity=str(usuario.id), additional_claims=additional_claims)

        return jsonify({
            "access_token": access_token,
            "user_id": usuario.id,
            "nombre": usuario.username,
            "role": user_role_name
        }), 200

    except Exception as e:
        print("⛔ Error en /login:")
        traceback.print_exc()
        return jsonify({"msg": "Error en el servidor al iniciar sesión", "error": str(e)}), 500
