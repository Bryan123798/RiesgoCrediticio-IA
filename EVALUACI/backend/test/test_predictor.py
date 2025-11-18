from app.ml.predictor import predecir_riesgo

def test_prediccion_valida():
    riesgo = predecir_riesgo(3000, 500, 2)
    assert riesgo in ['bajo', 'medio', 'alto']
