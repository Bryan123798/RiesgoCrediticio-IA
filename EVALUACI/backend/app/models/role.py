from app import db

# Tabla intermedia
roles_usuarios = db.Table('roles_usuarios',
    db.Column('id_usuario', db.Integer, db.ForeignKey('user.id'), primary_key=True),
    db.Column('id_rol', db.Integer, db.ForeignKey('role.id'), primary_key=True)
)

class Role(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
