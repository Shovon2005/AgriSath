| model_name | hyperparameters | cv_mae_mean | cv_rmse_mean | cv_r2_mean | test_mae | test_rmse | test_r2 | train_seconds | is_baseline | test_accuracy | test_f1_macro |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DummyBaseline | {'strategy': 'mean'} | 1.4837 | 1.6947 | -0.0012 | 1.4921 | 1.707 | -0.0001 | 0.0389 | True | 0.3455 | 0.1712 |
| LinearRegression | {} | 1.4812 | 1.6985 | -0.0057 | 1.4968 | 1.7187 | -0.0138 | 0.0273 | False | 0.3455 | 0.1712 |
| Ridge | {'alpha': 1.0, 'random_state': 42} | 1.4812 | 1.6984 | -0.0057 | 1.4968 | 1.7186 | -0.0138 | 0.0158 | False | 0.3455 | 0.1712 |
| KNeighborsRegressor | {'n_neighbors': 7} | 1.5636 | 1.8481 | -0.1908 | 1.5591 | 1.8311 | -0.1508 | 0.0281 | False | 0.3318 | 0.2463 |
| DecisionTreeRegressor | {'max_depth': 10, 'random_state': 42} | 1.7294 | 2.0797 | -0.5173 | 1.6319 | 1.9463 | -0.3002 | 0.0328 | False | 0.3364 | 0.2756 |
| RandomForestRegressor | {'n_estimators': 200, 'max_depth': 12, 'random_state': 42} | 1.5053 | 1.7414 | -0.058 | 1.5154 | 1.7455 | -0.0457 | 1.0129 | False | 0.3432 | 0.1928 |
| ExtraTreesRegressor | {'n_estimators': 200, 'max_depth': 12, 'random_state': 42} | 1.5188 | 1.7681 | -0.0906 | 1.5279 | 1.7742 | -0.0804 | 0.3698 | False | 0.3341 | 0.2113 |
| HistGradientBoostingRegressor | {'max_iter': 200, 'random_state': 42} | 1.6045 | 1.9014 | -0.2633 | 1.5673 | 1.8615 | -0.1893 | 0.7723 | False | 0.3545 | 0.2717 |
