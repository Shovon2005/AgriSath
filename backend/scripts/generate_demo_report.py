#!/usr/bin/env python3
"""Generate a PDF advisory report from a farm-input JSON file."""

import argparse
import json
from pathlib import Path

from agrisathi.advisory.engine import run_full_pipeline
from agrisathi.reports.pdf_generator import generate_pdf_advisory_report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="JSON file with farm inputs (the /predict request body)")
    parser.add_argument("-o", "--output", type=Path, default=Path("advisory_report.pdf"))
    args = parser.parse_args()

    payload = json.loads(args.input.read_text(encoding="utf-8"))
    _, prediction, advisory = run_full_pipeline(payload)
    pdf_bytes = generate_pdf_advisory_report(prediction, advisory)
    args.output.write_bytes(pdf_bytes)
    print(f"Wrote {args.output.resolve()} ({len(pdf_bytes)} bytes)")


if __name__ == "__main__":
    main()
