| model_name | hyperparameters | cv_mae_mean | cv_rmse_mean | cv_r2_mean | test_mae | test_rmse | test_r2 | train_seconds | is_baseline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DummyBaseline | {'strategy': 'mean'} | 37.9891 | 43.6835 | -0.0062 | 37.7794 | 43.2371 | -0.0051 | 0.0264 | True |
| Ridge | {'alpha': 1.0, 'random_state': 42} | 38.1099 | 43.9104 | -0.0167 | 37.9327 | 43.3793 | -0.0117 | 0.0173 | False |
| DecisionTreeRegressor | {'max_depth': 8, 'random_state': 42} | 41.1476 | 48.5177 | -0.2413 | 39.3378 | 46.019 | -0.1386 | 0.0332 | False |
| RandomForestRegressor | {'n_estimators': 200, 'max_depth': 12, 'random_state': 42} | 38.5301 | 44.4835 | -0.0434 | 38.5922 | 44.0165 | -0.0417 | 1.2183 | False |
| HistGradientBoostingRegressor | {'max_iter': 200, 'random_state': 42} | 41.1324 | 48.638 | -0.2473 | 40.7644 | 47.4181 | -0.2089 | 0.8146 | False |
