| model_name | hyperparameters | cv_mae_mean | cv_rmse_mean | cv_r2_mean | test_mae | test_rmse | test_r2 | train_seconds | is_baseline | test_accuracy | test_f1_macro |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DummyBaseline | {'strategy': 'mean'} | 0.9836 | 1.2136 | -0.0044 | 0.9627 | 1.2017 | -0.0004 | 0.6399 | True | 0.5386 | 0.2334 |
| LinearRegression | {} | 0.6571 | 0.825 | 0.5338 | 0.6549 | 0.836 | 0.5159 | 0.4291 | False | 0.7136 | 0.6656 |
| Ridge | {'alpha': 1.0, 'random_state': 42} | 0.6572 | 0.825 | 0.5338 | 0.6548 | 0.8359 | 0.516 | 0.0145 | False | 0.7136 | 0.6656 |
| KNeighborsRegressor | {'n_neighbors': 7} | 0.4494 | 0.5769 | 0.7723 | 0.4321 | 0.5613 | 0.7817 | 0.0382 | False | 0.8136 | 0.7894 |
| DecisionTreeRegressor | {'max_depth': 10, 'random_state': 42} | 0.0455 | 0.2233 | 0.9656 | 0.0205 | 0.143 | 0.9858 | 0.4322 | False | 0.9909 | 0.9891 |
| RandomForestRegressor | {'n_estimators': 200, 'max_depth': 12, 'random_state': 42} | 0.0772 | 0.1994 | 0.9715 | 0.0452 | 0.1321 | 0.9879 | 0.5091 | False | 0.9932 | 0.9909 |
| ExtraTreesRegressor | {'n_estimators': 200, 'max_depth': 12, 'random_state': 42} | 0.2579 | 0.365 | 0.9083 | 0.2355 | 0.3334 | 0.923 | 0.2573 | False | 0.9273 | 0.9051 |
| HistGradientBoostingRegressor | {'max_iter': 200, 'random_state': 42} | 0.0718 | 0.1416 | 0.9858 | 0.0482 | 0.1001 | 0.9931 | 1.0946 | False | 0.9977 | 0.9981 |
