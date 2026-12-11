"""
CLI script to run Stage 1 & Stage 2 Dataset Audit and Preprocessing Report.
"""

import json
import sys
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

from agrisathi.config import Config
from agrisathi.data.audit import run_full_dataset_audit
from agrisathi.ml.preprocessing import save_preprocessing_artifacts


def main():
    audit = run_full_dataset_audit()
    n_rows = audit["schema_and_missingness"]["n_rows"]
    test_records = int(round(n_rows * 0.20))
    train_records = n_rows - test_records
    contract = save_preprocessing_artifacts(
        audit_report=audit,
        train_records=train_records,
        test_records=test_records,
    )
    print(f"Dataset audit saved to {Config.DATASET_AUDIT_PATH}")
    print(f"Preprocessing report saved to {Config.PREPROCESSING_REPORT_PATH}")
    print(json.dumps(contract.model_dump(), indent=2))


if __name__ == "__main__":
    main()
