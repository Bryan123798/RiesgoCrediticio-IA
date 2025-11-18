from app import db, create_app
from app.models.role import Role
from app.models.user import User

app = create_app()

with app.app_context():
    db.drop_all()
    db.create_all()

    rol_admin = Role(name='admin')
    rol_user = Role(name='user')
    db.session.add_all([rol_admin, rol_user])
    db.session.commit()

    admin_user = User(
        username='admin',
        email='admin@example.com',
        is_active=True,
    )
    admin_user.set_password('admin123')
    admin_user.roles.append(rol_admin)

    db.session.add(admin_user)
    db.session.commit()

    print("Base de datos reiniciada y usuario admin creado")
