from flask import Blueprint, request, jsonify
from app import db # Asegúrate que 'app' se pueda importar así, o ajusta según tu estructura
from app.models.user import User # Asegúrate que la ruta a tu modelo User sea correcta
from flask_jwt_extended import jwt_required, get_jwt_identity

# --- CORRECCIÓN 1: __name__ en lugar de _name_ ---
user_bp = Blueprint('user', __name__)

@user_bp.route('/usuario/<int:id>', methods=['GET'])
@jwt_required()
def get_user(id):
    current_user_id_str = get_jwt_identity() # get_jwt_identity() devuelve lo que hayas puesto como identity
    
    # Es más seguro convertir current_user_id a int si sabes que es un número
    # o si tu token guarda el ID como string, compara como strings.
    # Asumiendo que el ID en el token es el mismo tipo que el 'id' de la ruta.
    try:
        current_user_id = int(current_user_id_str)
    except ValueError:
        return jsonify({'message': 'Formato de ID de usuario en token inválido'}), 400

    if current_user_id != id:
        return jsonify({'message': 'Acceso denegado. No puedes ver perfiles de otros usuarios.'}), 403

    user = User.query.get_or_404(id)
    return jsonify({
        'id': user.id,
        'nombre': user.username, # Si tu modelo User tiene 'username' pero quieres devolver 'nombre'
        'email': user.email
        # Añade otros campos que quieras devolver
    }), 200

# --- CORRECCIÓN 2: Añadir 'OPTIONS' a los métodos ---
@user_bp.route('/usuario/<int:id>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_user(id):
    # Flask-CORS (configurado globalmente en __init__.py) debería manejar
    # la respuesta a OPTIONS automáticamente si está en la lista de methods.
    # Si por alguna razón no lo hace, puedes añadir un manejo explícito:
    if request.method == 'OPTIONS':
        # Esta respuesta es mínima, Flask-CORS debería añadir las cabeceras correctas
        response = jsonify({})
        # Opcional: Si necesitas añadir cabeceras manualmente (aunque CORS(app) debería bastar)
        # response.headers.add('Access-Control-Allow-Origin', '*') # O tu origen específico
        # response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        # response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
        return response, 200 # Respuesta OK para preflight

    # Si es PUT, procede con la lógica de actualización
    if request.method == 'PUT':
        current_user_id_str = get_jwt_identity()
        try:
            current_user_id = int(current_user_id_str)
        except ValueError:
            return jsonify({'message': 'Formato de ID de usuario en token inválido'}), 400

        print(f"DEBUG: Intentando actualizar. ID de token: {current_user_id}, ID de ruta: {id}") # Log para depurar

        if current_user_id != id:
            print(f"DEBUG: Acceso denegado. ID de token {current_user_id} != ID de ruta {id}")
            return jsonify({'message': 'Acceso denegado. No puedes actualizar perfiles de otros usuarios.'}), 403

        data = request.get_json()
        if not data:
            return jsonify({'message': 'No se recibieron datos JSON'}), 400

        user = User.query.get_or_404(id)

        # --- CORRECCIÓN 3 (Menor): Usar 'nombre' si eso envía el frontend ---
        # Asumiendo que tu modelo User tiene un campo 'username' para el nombre
        # y que tu frontend envía 'nombre' para actualizarlo.
        if 'nombre' in data:
            user.username = data.get('nombre') # O el campo que corresponda en tu modelo User
        
        if 'email' in data:
            user.email = data.get('email')
        
        if 'password' in data and data['password']: # Asegúrate que la contraseña no esté vacía
            user.set_password(data['password']) # Asumiendo que tienes un método set_password en tu modelo User

        try:
            db.session.commit()
            print(f"DEBUG: Usuario {id} actualizado exitosamente.")
            return jsonify({'message': 'Usuario actualizado exitosamente'}), 200
        except Exception as e:
            db.session.rollback()
            print(f"DEBUG: Error al hacer commit en la BD: {str(e)}")
            return jsonify({'message': f'Error al guardar en la base de datos: {str(e)}'}), 500
            
    # No debería llegar aquí si OPTIONS y PUT están definidos y manejados
    return jsonify({"error": "Método no manejado"}), 405
