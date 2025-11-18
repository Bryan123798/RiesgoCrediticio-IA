# seed_admin.py
from app import create_app, db
from app.models.user import User
from app.models.role import Role

app = create_app()

with app.app_context():
    # 1. Crear roles si no existen
    admin_role_name = 'admin'
    user_role_name = 'user'

    admin_role = Role.query.filter_by(name=admin_role_name).first()
    if not admin_role:
        admin_role = Role(name=admin_role_name)
        db.session.add(admin_role)
        print(f"Rol '{admin_role_name}' creado.")
    else:
        print(f"Rol '{admin_role_name}' ya existe.")

    user_role = Role.query.filter_by(name=user_role_name).first()
    if not user_role:
        user_role = Role(name=user_role_name)
        db.session.add(user_role)
        print(f"Rol '{user_role_name}' creado.")
    else:
        print(f"Rol '{user_role_name}' ya existe.")

    db.session.commit() # Guarda los roles para que tengan ID antes de asignarlos

    # 2. Crear o actualizar usuario admin
    admin_email = "admin@sersi.com"  # Tu correo específico para admin
    admin_username = "admin_sersi"   # Tu usuario específico para admin
    # ¡USA UNA CONTRASEÑA FUERTE Y ÚNICA PARA EL ADMIN!
    admin_password = "TuContraseñaSuperSeguraParaAdmin123!" 

    admin_user = User.query.filter_by(email=admin_email).first()

    # Re-obtener el objeto Role desde la sesión actual
    admin_role_from_db = Role.query.filter_by(name=admin_role_name).first()
    if not admin_role_from_db:
        print(f"ERROR CRÍTICO: No se pudo encontrar el rol '{admin_role_name}' después de intentar crearlo.")
    else:
        if not admin_user:
            admin_user = User(
                username=admin_username,
                email=admin_email,
                phone="0000000000", # Opcional o el que desees
                age=99             # Opcional o el que desees
            )
            admin_user.set_password(admin_password)
            admin_user.roles.append(admin_role_from_db)
            db.session.add(admin_user)
            print(f"Usuario admin '{admin_username}' creado y asignado al rol 'admin'.")
        else:
            # Asegurar que el usuario admin existente tenga el rol admin
            if not admin_user.has_role(admin_role_name):
                # Si tiene otros roles y quieres que sea SOLO admin, podrías limpiar admin_user.roles primero
                # admin_user.roles.clear() 
                admin_user.roles.append(admin_role_from_db)
                print(f"Rol 'admin' asignado al usuario existente '{admin_username}'.")
            else:
                print(f"Usuario '{admin_username}' ya es admin.")

        db.session.commit()

    print("Proceso de seed para admin completado.")