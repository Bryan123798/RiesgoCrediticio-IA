from app import db
from datetime import datetime

class RegistroActividad(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    accion = db.Column(db.String(255), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    gravedad = db.Column(db.String(20), default='info')
    detalles = db.Column(db.Text)
    direccion_ip = db.Column(db.String(100))

    __table_args__ = (
        db.CheckConstraint("gravedad IN ('info', 'advertencia', 'error')"),
    )
