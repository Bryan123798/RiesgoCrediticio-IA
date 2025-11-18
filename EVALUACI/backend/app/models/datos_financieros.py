from app import db

class DatosFinancieros(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), unique=True, nullable=False)
    ingresos = db.Column(db.Float, nullable=False)
    deudas = db.Column(db.Float, nullable=False)
    patrimonio = db.Column(db.Float, nullable=False)
    puntuacion_crediticia = db.Column(db.Integer)
    estado_empleo = db.Column(db.String(100), nullable=False)
    dependientes = db.Column(db.Integer, default=0)
    monto_prestamo = db.Column(db.Float)
