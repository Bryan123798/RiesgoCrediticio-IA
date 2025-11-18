from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt, verify_jwt_in_request, get_jwt_identity
from app.models.user import User
from app.models.role import Role
from app.models.evaluacion_riesgo import EvaluacionRiesgo
from app import db
from functools import wraps
import traceback

admin_bp = Blueprint('admin_routes', __name__)

# Decorador para rutas que requieren rol de administrador
def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        claims = get_jwt()
        if claims.get("role") != "admin":
            return jsonify(msg="¡Acceso denegado, rol de administrador requerido!"), 403
        return fn(*args, **kwargs)
    return wrapper

# --- Rutas de Gestión de Usuarios ---

@admin_bp.route('/users', methods=['GET'])
@jwt_required()
@admin_required
def get_all_users():
    """
    [RF3, CA5] Administrador puede ver todos los usuarios y sus roles.
    """
    try:
        users = User.query.order_by(User.id).all()
        user_list = []
        for u in users:
            roles = [role.name for role in u.roles]
            user_list.append({
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "phone": u.phone,
                "age": u.age,
                "roles": roles
            })
        return jsonify(user_list), 200
    except Exception as e:
        print(f"⛔ Error en GET /admin/users: {e}")
        traceback.print_exc()
        return jsonify(msg="Error al obtener usuarios", error=str(e)), 500

@admin_bp.route('/users/<int:user_id>', methods=['PUT'])
@jwt_required()
@admin_required
def update_user_by_admin(user_id):
    """
    [RF3, CA5] Administrador puede modificar datos y roles de un usuario.
    """
    try:
        user_to_update = User.query.get(user_id)
        if not user_to_update:
            return jsonify(msg="Usuario no encontrado"), 404

        data = request.get_json()
        if not data:
            return jsonify(msg="Faltan datos JSON"), 400

        if 'username' in data:
            user_to_update.username = data['username']
        if 'email' in data:
            new_email = data['email']
            if new_email != user_to_update.email: # Solo valida si el email cambia
                existing_user_with_email = User.query.filter(User.email == new_email, User.id != user_id).first()
                if existing_user_with_email:
                    return jsonify(msg="El nuevo correo ya está en uso por otro usuario"), 409
            user_to_update.email = new_email
        if 'phone' in data:
            user_to_update.phone = data['phone']
        if 'age' in data:
            try:
                user_to_update.age = int(data['age']) if data['age'] is not None else None
            except ValueError:
                return jsonify(msg="La edad debe ser un número"), 400
        
        # Actualizar roles si se proporcionan
        if 'roles' in data and isinstance(data['roles'], list):
            new_role_names = set(data['roles'])
            
            # Lógica para evitar que el último admin se quite el rol de admin a sí mismo
            is_editing_self = (str(user_to_update.id) == get_jwt_identity())
            if is_editing_self and user_to_update.has_role('admin') and 'admin' not in new_role_names:
                admin_count = db.session.query(User.id).join(User.roles).filter(Role.name == 'admin').count()
                if admin_count <= 1:
                    return jsonify(msg="No puedes quitarte el rol de administrador si eres el único."), 400

            # Actualizar roles
            user_to_update.roles.clear() # Limpia roles actuales para simplificar
            for role_name in new_role_names:
                role_obj = Role.query.filter_by(name=role_name).first()
                if role_obj:
                    user_to_update.roles.append(role_obj)
                else:
                    print(f"Advertencia: El rol '{role_name}' solicitado para el usuario {user_id} no existe.")
            
        db.session.commit()
        
        # Devolver el usuario actualizado
        updated_roles = [role.name for role in user_to_update.roles]
        return jsonify({
            "id": user_to_update.id, "username": user_to_update.username,
            "email": user_to_update.email, "phone": user_to_update.phone,
            "age": user_to_update.age, "roles": updated_roles
        }), 200

    except Exception as e:
        db.session.rollback()
        print(f"⛔ Error en PUT /admin/users/{user_id}: {e}")
        traceback.print_exc()
        return jsonify(msg="Error al actualizar usuario", error=str(e)), 500

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
@admin_required
def delete_user_by_admin(user_id):
    """
    [CA5] Administrador puede eliminar usuarios.
    """
    try:
        # Prevenir que un admin se elimine a sí mismo
        current_admin_id = get_jwt_identity()
        if str(user_id) == current_admin_id:
            return jsonify(msg="No puedes eliminar tu propia cuenta de administrador."), 403

        user_to_delete = User.query.get(user_id)
        if not user_to_delete:
            return jsonify(msg="Usuario no encontrado"), 404

        # Opcional: Prevenir eliminar a otros administradores (más seguro)
        if user_to_delete.has_role('admin'):
             admin_count = db.session.query(User.id).join(User.roles).filter(Role.name == 'admin').count()
             if admin_count <=1:
                return jsonify(msg="No se puede eliminar al único administrador."), 403
        
        # Considerar qué hacer con las evaluaciones y datos financieros del usuario:
        # - Opción 1: Borrarlos en cascada (configurar en el modelo con cascade="all, delete-orphan")
        # - Opción 2: Poner user_id a NULL si es posible (requiere que user_id sea nullable en esas tablas)
        # - Opción 3: Impedir borrar si tiene datos asociados.
        # Por ahora, solo borramos el usuario. Flask-SQLAlchemy podría fallar si hay FK constraints.
        # Es más seguro borrar los datos dependientes primero o configurar la cascada.

        # Ejemplo de borrado de datos dependientes (si no hay cascada en el modelo):
        # DatosFinancieros.query.filter_by(user_id=user_id).delete()
        # EvaluacionRiesgo.query.filter_by(user_id=user_id).delete()
        # RegistroActividad.query.filter_by(user_id=user_id).delete()
        # db.session.commit() # Commit de los borrados dependientes

        db.session.delete(user_to_delete)
        db.session.commit()
        return jsonify(msg=f"Usuario {user_id} ('{user_to_delete.username}') eliminado exitosamente."), 200
    except Exception as e:
        db.session.rollback()
        print(f"⛔ Error en DELETE /admin/users/{user_id}: {e}")
        traceback.print_exc()
        return jsonify(msg="Error al eliminar usuario", error=str(e)), 500

# --- Rutas de Visualización de Evaluaciones ---

@admin_bp.route('/evaluations/all', methods=['GET'])
@jwt_required()
@admin_required
def get_all_evaluations_admin():
    """
    [CA22] Administrador puede ver todas las evaluaciones de riesgo de los usuarios.
    """
    try:
        evaluaciones = EvaluacionRiesgo.query.order_by(EvaluacionRiesgo.user_id, EvaluacionRiesgo.created_at.desc()).all()
        resultado = []
        for ev in evaluaciones:
            user_obj = User.query.get(ev.user_id)
            username = user_obj.username if user_obj else "Usuario Desconocido"
            resultado.append({
                "id": ev.id,
                "user_id": ev.user_id,
                "username": username,
                "fecha": ev.created_at.isoformat(),
                "riesgo": ev.riesgo,
                "puntaje": ev.puntaje,
                "ingresos": ev.ingresos_evaluados,
                "deudas": ev.deudas_evaluadas,
                "historialCrediticio": ev.historial_evaluado,
                "antiguedadLaboral": ev.antiguedad_evaluada,
            })
        return jsonify(resultado), 200
    except Exception as e:
        print(f"⛔ Error en GET /admin/evaluations/all: {e}")
        traceback.print_exc()
        return jsonify(msg="Error al obtener todas las evaluaciones", error=str(e)), 500

# Aquí puedes añadir más rutas de administrador en el futuro, como:
# - Ruta para configurar notificaciones (RF9, CA13)
# - Ruta para obtener datos para estadísticas y reportes (RF13)