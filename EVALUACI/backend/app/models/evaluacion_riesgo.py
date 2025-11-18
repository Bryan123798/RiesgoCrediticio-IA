# app/models/evaluacion_riesgo.py
from app import db
from datetime import datetime

class EvaluacionRiesgo(db.Model):
    __tablename__ = 'evaluacion_riesgo'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    riesgo = db.Column(db.String(50), nullable=False)
    puntaje = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # --- 👇 AÑADE ESTAS COLUMNAS 👇 ---
    ingresos_evaluados = db.Column(db.Float, nullable=True)
    deudas_evaluadas = db.Column(db.Float, nullable=True)
    antiguedad_evaluada = db.Column(db.Float, nullable=True)
    historial_evaluado = db.Column(db.String(50), nullable=True)
    # --- 👆 AÑADE ESTAS COLUMNAS 👆 ---

    def __repr__(self):
        return f'<Evaluacion {self.id} - {self.riesgo}>'