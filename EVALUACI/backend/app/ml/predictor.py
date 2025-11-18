import pickle
import numpy as np
import os

# Ruta relativa al modelo
modelo_path = os.path.join(os.path.dirname(__file__), "modelo_entrenado.pkl")

with open(modelo_path, "rb") as f:
    modelo = pickle.load(f)

def predecir_riesgo(ingresos, deudas, antiguedad):
    datos = np.array([[ingresos, deudas, antiguedad]])
    prediccion = modelo.predict(datos)[0]
    return prediccion  # Retorna 'bajo', 'medio' o 'alto'
