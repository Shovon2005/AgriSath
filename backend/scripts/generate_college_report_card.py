#!/usr/bin/env python3
"""
CLI script to generate the formal College Project Report Card PDF
from live verified repository metrics and experimental results.
"""

import argparse
import sys
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

from agrisathi.reports.college_report_card import generate_college_report_card_pdf


def main():
    parser = argparse.ArgumentParser(description="Generate AgriSathi College Report Card PDF")
    parser.add_argument("--institution", default="[Institution Name]")
    parser.add_argument("--department", default="Department of Computer Science and Engineering")
    parser.add_argument("--students", default="Sayan Ghosh, Shovon Kundu")
    parser.add_argument("--roll", default="[University Roll No(s).]")
    parser.add_argument("--guide", default="[Faculty Guide Name]")
    parser.add_argument("--year", default="2025-2026")
    parser.add_argument(
        "--output",
        default=str(_BACKEND_DIR.parent / "docs" / "AgriSathi_College_Project_Report_Card.pdf"),
    )
    args = parser.parse_args()

    pdf_bytes = generate_college_report_card_pdf(
        institution=args.institution,
        department=args.department,
        student_names=args.students,
        roll_numbers=args.roll,
        guide_name=args.guide,
        academic_year=args.year,
    )
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(pdf_bytes)
    print(f"Generated College Report Card PDF: {out_path} ({len(pdf_bytes)} bytes)")


if __name__ == "__main__":
    main()
