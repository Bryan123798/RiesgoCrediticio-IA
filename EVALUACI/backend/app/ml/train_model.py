import pickle
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import os

# Datos sintéticos
X = np.array([
    [1000, 200, 5],
    [2000, 1000, 1],
    [3000, 500, 3],
    [500, 200, 0],
    [7000, 300, 6],
])
y = ['bajo', 'medio', 'bajo', 'alto', 'bajo']

modelo = RandomForestClassifier()
modelo.fit(X, y)

# Ruta absoluta donde está este script
modelo_path = os.path.join(os.path.dirname(__file__), "modelo_entrenado.pkl")

# Guardar el modelo correctamente
with open(modelo_path, "wb") as f:
    pickle.dump(modelo, f)

print(f"✅ Modelo guardado en {modelo_path}")
