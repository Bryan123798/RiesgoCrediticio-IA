from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
import datetime

def hash_password(password):
    return generate_password_hash(password)

def verify_password(hash, password):
    return check_password_hash(hash, password)

def generate_jwt(identity):
    expires = datetime.timedelta(days=1)
    return create_access_token(identity=identity, expires_delta=expires)
