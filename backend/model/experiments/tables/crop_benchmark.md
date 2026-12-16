| model_name | hyperparameters | cv_accuracy_mean | cv_accuracy_std | cv_f1_macro_mean | test_accuracy | test_precision_macro | test_recall_macro | test_f1_macro | test_f1_weighted | train_seconds | is_baseline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DummyBaseline | {'strategy': 'most_frequent'} | 0.0455 | 0.0 | 0.004 | 0.0455 | 0.0021 | 0.0455 | 0.004 | 0.004 | 0.4167 | True |
| LogisticRegression | {'max_iter': 1000, 'random_state': 42} | 0.9415 | 0.0125 | 0.9415 | 0.9568 | 0.958 | 0.9568 | 0.9563 | 0.9563 | 0.0593 | False |
| KNeighborsClassifier | {'n_neighbors': 7} | 0.5892 | 0.0167 | 0.5828 | 0.5682 | 0.5873 | 0.5682 | 0.5529 | 0.5529 | 0.0413 | False |
| DecisionTreeClassifier | {'max_depth': None, 'random_state': 42} | 0.983 | 0.0065 | 0.9829 | 0.9841 | 0.9847 | 0.9841 | 0.9841 | 0.9841 | 0.0787 | False |
| ExtraTreesClassifier | {'n_estimators': 300, 'random_state': 42} | 0.9875 | 0.0064 | 0.9874 | 0.9932 | 0.9937 | 0.9932 | 0.9932 | 0.9932 | 0.4952 | False |
| RandomForestClassifier | {'n_estimators': 300, 'random_state': 42} | 0.9926 | 0.0058 | 0.9926 | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 | 0.7613 | False |
| HistGradientBoostingClassifier | {'max_iter': 200, 'random_state': 42} | 0.9881 | 0.0033 | 0.988 | 0.9909 | 0.9915 | 0.9909 | 0.9909 | 0.9909 | 5.3586 | False |
