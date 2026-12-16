| Task | Selected_Model | Test_Metrics | CV_Folds | Train_Test_Split | Target_Definition |
| --- | --- | --- | --- | --- | --- |
| Soil | HistGradientBoostingRegressor | MAE=0.048, RMSE=0.100, R²=0.993; class Acc=0.9977, F1=0.9981 | 5 | 1760 / 440 | Soil checklist score (0-6) regressed from NPK, pH, OM, moisture; rounded score mapped to status Low (0-2) / Moderate (3-4) / Optimal (5-6) |
| Crop | RandomForestClassifier | Acc=1.0000, F1=1.0000 | 5 | 1760 / 440 | 22-class crop label from soil and climatic attributes |
| Irrigation | Ridge | MAE=1.497, RMSE=1.719, R²=-0.014; class Acc=0.3455, F1=0.1712 | 5 | 1760 / 440 | Static-dataset irrigation_frequency regression mapped to need Low (<=2) / Moderate (3-4) / High (>=5); not a physically validated real-time ET/Kc controller |
| Fertilizer | Ridge | MAE=37.933, RMSE=43.379, R²=-0.012 | 5 | 1760 / 440 | Dataset fertilizer_usage regression (kg/ha dataset units); not a field-calibrated quantitative application rate |
