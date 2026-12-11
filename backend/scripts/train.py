#!/usr/bin/env python3
"""
CLI script to train all 4 AgriSathi ML modules (Soil, Crop, Irrigation, Fertilizer).
"""

import sys
from agrisathi.ml.modules.soil import train_and_benchmark_soil
from agrisathi.ml.modules.crop import train_and_benchmark_crop
from agrisathi.ml.modules.irrigation import train_and_benchmark_irrigation
from agrisathi.ml.modules.fertilizer import train_and_benchmark_fertilizer


def main():
    print("=== AgriSathi 4-Module ML Training ===")
    _, soil_m, _ = train_and_benchmark_soil()
    print(f"Soil Assessment ({soil_m['selected_model']}): Acc={soil_m['accuracy']*100:.2f}%, F1={soil_m['f1_macro']:.4f}")
    _, crop_m, _ = train_and_benchmark_crop()
    print(f"Crop Recommendation ({crop_m['selected_model']}): Acc={crop_m['accuracy']*100:.2f}%, F1={crop_m['f1_macro']:.4f}")
    _, irr_m, _ = train_and_benchmark_irrigation()
    print(f"Smart Irrigation ({irr_m['selected_model']}): Acc={irr_m['accuracy']*100:.2f}%, F1={irr_m['f1_macro']:.4f}")
    _, fert_m, _ = train_and_benchmark_fertilizer()
    print(f"Fertilizer Usage ({fert_m['selected_model']}): MAE={fert_m['mae']:.2f}, RMSE={fert_m['rmse']:.2f}, R2={fert_m['r2']:.4f}")
    sys.exit(0)


if __name__ == "__main__":
    main()
