| model_name | hyperparameters | cv_accuracy_mean | cv_accuracy_std | cv_f1_macro_mean | test_accuracy | test_precision_macro | test_recall_macro | test_f1_macro | test_f1_weighted | train_seconds | is_baseline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DummyBaseline | {'strategy': 'most_frequent'} | 0.5381 | 0.0014 | 0.2332 | 0.5386 | 0.1795 | 0.3333 | 0.2334 | 0.3771 | 0.6123 | True |
| LogisticRegression | {'max_iter': 1000, 'random_state': 42} | 0.7034 | 0.0124 | 0.6475 | 0.7136 | 0.7121 | 0.6671 | 0.6856 | 0.7112 | 0.4118 | False |
| DecisionTreeClassifier | {'max_depth': 10, 'random_state': 42} | 0.9574 | 0.0219 | 0.9478 | 0.9864 | 0.9908 | 0.9768 | 0.9835 | 0.9863 | 0.4308 | False |
| RandomForestClassifier | {'n_estimators': 200, 'max_depth': 12, 'random_state': 42} | 0.9597 | 0.0094 | 0.9473 | 0.9773 | 0.9757 | 0.959 | 0.9669 | 0.977 | 0.7113 | False |
| HistGradientBoostingClassifier | {'max_iter': 200, 'random_state': 42} | 0.979 | 0.0082 | 0.9708 | 0.9864 | 0.987 | 0.9733 | 0.9799 | 0.9863 | 1.7132 | False |
