| model_name | hyperparameters | cv_accuracy_mean | cv_accuracy_std | cv_f1_macro_mean | test_accuracy | test_precision_macro | test_recall_macro | test_f1_macro | test_f1_weighted | train_seconds | is_baseline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DummyBaseline | {'strategy': 'most_frequent'} | 0.3449 | 0.0014 | 0.171 | 0.3455 | 0.1152 | 0.3333 | 0.1712 | 0.1774 | 0.0374 | True |
| LogisticRegression | {'max_iter': 1000, 'random_state': 42} | 0.3386 | 0.0094 | 0.3335 | 0.3295 | 0.3273 | 0.3282 | 0.3271 | 0.328 | 0.0321 | False |
| KNeighborsClassifier | {'n_neighbors': 7} | 0.3182 | 0.0131 | 0.3161 | 0.325 | 0.3258 | 0.3248 | 0.3247 | 0.325 | 0.0288 | False |
| DecisionTreeClassifier | {'max_depth': 10, 'random_state': 42} | 0.3466 | 0.0224 | 0.3316 | 0.3636 | 0.3656 | 0.3638 | 0.3624 | 0.3624 | 0.0378 | False |
| RandomForestClassifier | {'n_estimators': 200, 'max_depth': 12, 'random_state': 42} | 0.3307 | 0.015 | 0.3291 | 0.3409 | 0.3381 | 0.3396 | 0.3381 | 0.339 | 0.4027 | False |
| HistGradientBoostingClassifier | {'max_iter': 200, 'random_state': 42} | 0.3165 | 0.0135 | 0.316 | 0.3114 | 0.3111 | 0.311 | 0.311 | 0.3114 | 2.2621 | False |
