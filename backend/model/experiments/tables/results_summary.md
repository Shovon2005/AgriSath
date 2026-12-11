| Task | Selected_Model | Test_Metrics | CV_Folds | Train_Test_Split | Target_Definition |
| --- | --- | --- | --- | --- | --- |
| Soil | DecisionTreeClassifier | Acc=0.9864, F1=0.9835 | 5 | 1760 / 440 | Indicator-based soil status (Low/Moderate/Optimal) from NPK, pH, OM, moisture |
| Crop | RandomForestClassifier | Acc=1.0000, F1=1.0000 | 5 | 1760 / 440 | 22-class crop label from soil and climatic attributes |
| Irrigation | DecisionTreeClassifier | Acc=0.3636, F1=0.3624 | 5 | 1760 / 440 | Static-dataset irrigation need class (Low/Moderate/High) from irrigation_frequency; not a physically validated real-time ET/Kc controller |
| Fertilizer | Ridge | MAE=37.933, RMSE=43.379, R²=-0.012 | 5 | 1760 / 440 | Dataset fertilizer_usage regression (kg/ha dataset units); not a field-calibrated quantitative application rate |
