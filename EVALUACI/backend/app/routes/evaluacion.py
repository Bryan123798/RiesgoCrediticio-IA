# C:\Users\manue\Downloads\EVALUACI\backend\app\routes\evaluacion.py

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.evaluacion_riesgo import EvaluacionRiesgo
from app.models.datos_financieros import DatosFinancieros
from app.ml.predictor import predecir_riesgo  # Importa tu función de predicción
import os
import traceback

# Define el Blueprint
evaluacion_bp = Blueprint('evaluacion', __name__)

# --- Verificación Opcional: Chequea si el modelo existe al arrancar ---
modelo_path = os.path.join(os.path.dirname(__file__), "..", "ml", "modelo_entrenado.pkl")
if not os.path.exists(modelo_path):
    print(f"============================================================")
    print(f"¡ADVERTENCIA! No se encontró el modelo en {modelo_path}.")
    print(f"  Las predicciones fallarán.")
    print(f"  Ejecuta 'python app/ml/train_model.py' para crearlo.")
    print(f"============================================================")
# ---------------------------------------------------------------------

@evaluacion_bp.route('/evaluaciones', methods=['POST'])
@jwt_required()
def crear_evaluacion():
    current_user_id_str = get_jwt_identity()
    print(f"--- DEBUG: POST /evaluaciones - Recibido Token ID: '{current_user_id_str}' ---") # Print en POST
    data = request.get_json()

    if not data:
        return jsonify({"msg": "Faltan datos JSON"}), 400

    ingresos = data.get('ingresos')
    deudas = data.get('deudas')
    historial = data.get('historialCrediticio')
    antiguedad = data.get('antiguedadLaboral')

    if not all([ingresos is not None, deudas is not None, historial, antiguedad is not None]):
         return jsonify({"msg": "Faltan campos requeridos"}), 400

    try:
        current_user_id = int(current_user_id_str)
        f_ingresos = float(ingresos)
        f_deudas = float(deudas)
        f_antiguedad = float(antiguedad)

        riesgo_predicho = predecir_riesgo(f_ingresos, f_deudas, f_antiguedad)

        datos_fin = DatosFinancieros.query.filter_by(user_id=current_user_id).first()
        if not datos_fin:
            datos_fin = DatosFinancieros(user_id=current_user_id)
        datos_fin.ingresos = f_ingresos
        datos_fin.deudas = f_deudas
        datos_fin.patrimonio = datos_fin.patrimonio or 0
        datos_fin.estado_empleo = datos_fin.estado_empleo or "Desconocido"
        db.session.add(datos_fin)

        nueva_evaluacion = EvaluacionRiesgo(
            user_id=current_user_id,
            riesgo=riesgo_predicho,
            puntaje=0,
            ingresos_evaluados = f_ingresos,
            deudas_evaluadas = f_deudas,
            antiguedad_evaluada = f_antiguedad,
            historial_evaluado = historial
        )
        db.session.add(nueva_evaluacion)
        db.session.commit()

        print(f"--- DEBUG: POST /evaluaciones - Guardado exitoso para user_id {current_user_id} ---") # Print en POST

        return jsonify({
            "msg": "Evaluación registrada exitosamente",
            "riesgo": riesgo_predicho,
            "evaluacion_id": nueva_evaluacion.id
        }), 201

    except ValueError:
        return jsonify({"msg": "Error: Ingresos, deudas y antigüedad deben ser números."}), 400
    except Exception as e:
        db.session.rollback()
        print(f"⛔ Error en POST /evaluaciones: {e}")
        traceback.print_exc()
        return jsonify({"msg": f"Error interno al procesar la evaluación"}), 500


@evaluacion_bp.route('/evaluaciones', methods=['GET'])
@jwt_required()
def obtener_mis_evaluaciones():
    current_user_id_str = get_jwt_identity()

    # --- 👇 PRINTS DE DEPURACIÓN AÑADIDOS 👇 ---
    print(f"=====================================")
    print(f"--- DEBUG: INICIO GET /evaluaciones ---")
    print(f"--- DEBUG: ID del Token (str): '{current_user_id_str}' ---")
    # --- 👆 ---

    try:
        current_user_id = int(current_user_id_str)

        # --- 👇 PRINTS DE DEPURACIÓN AÑADIDOS 👇 ---
        print(f"--- DEBUG: Filtrando por user_id (int): {current_user_id} ---")
        # --- 👆 ---

        evaluaciones = EvaluacionRiesgo.query.filter_by(user_id=current_user_id).order_by(EvaluacionRiesgo.created_at.desc()).all()

        # --- 👇 PRINTS DE DEPURACIÓN AÑADIDOS 👇 ---
        print(f"--- DEBUG: Evaluaciones encontradas: {len(evaluaciones)} ---")
        ids_encontrados = [ev.id for ev in evaluaciones]
        print(f"--- DEBUG: IDs encontrados: {ids_encontrados} ---")
        print(f"--- DEBUG: FIN GET /evaluaciones ---")
        print(f"=====================================")
        # --- 👆 ---

        resultado = [
            {
                "id": ev.id,
                "fecha": ev.created_at.isoformat(),
                "riesgo": ev.riesgo,
                "puntaje": ev.puntaje,
                "ingresos": getattr(ev, 'ingresos_evaluados', None),
                "deudas": getattr(ev, 'deudas_evaluadas', None),
                "historialCrediticio": getattr(ev, 'historial_evaluado', None),
                "antiguedadLaboral": getattr(ev, 'antiguedad_evaluada', None),
            } for ev in evaluaciones
        ]
        return jsonify(resultado), 200
    except ValueError:
        print(f"⛔ Error en GET /evaluaciones: ID de usuario inválido en token: {current_user_id_str}")
        return jsonify({"msg": "Error de token inválido"}), 400
    except Exception as e:
        print(f"⛔ Error en GET /evaluaciones: {e}")
        traceback.print_exc()
        return jsonify({"msg": "Error interno al obtener evaluaciones"}), 500


@evaluacion_bp.route('/evaluaciones/<int:evaluacion_id>', methods=['DELETE'])
@jwt_required()
def eliminar_evaluacion_ruta(evaluacion_id):
    current_user_id_str = get_jwt_identity()
    print(f"--- DEBUG: DELETE /evaluaciones/{evaluacion_id} - Token ID: '{current_user_id_str}' ---") # Print en DELETE
    try:
        current_user_id = int(current_user_id_str)
        evaluacion = EvaluacionRiesgo.query.get(evaluacion_id)

        if not evaluacion:
            return jsonify({"msg": "Evaluación no encontrada"}), 404

        if evaluacion.user_id != current_user_id:
            print(f"--- DEBUG: DELETE - Intento de borrado NO autorizado. User {current_user_id} vs Eval User {evaluacion.user_id} ---")
            return jsonify({"msg": "No tienes permiso para eliminar esta evaluación"}), 403

        db.session.delete(evaluacion)
        db.session.commit()
        print(f"--- DEBUG: DELETE - Borrado exitoso ID {evaluacion_id} ---")

        return jsonify({"msg": f"Evaluación {evaluacion_id} eliminada"}), 200

    except Exception as e:
        db.session.rollback()
        print(f"⛔ Error en DELETE /evaluaciones/{evaluacion_id}: {e}")
        traceback.print_exc()
        return jsonify({"msg": "Error interno al eliminar la evaluación"}), 500