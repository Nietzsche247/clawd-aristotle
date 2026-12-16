#!/usr/bin/env python3
"""Build the deterministic machine-readable hydraulic tables used by this skill."""

from __future__ import annotations

import json
from pathlib import Path


OUTPUT = Path(__file__).resolve().parent.parent / "references" / "hydraulic-data.json"
C_DEFAULT = 150.0
FLOW_GRID_GPM = [
    1, 2, 5, 7, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80,
    90, 100, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500, 750,
    1000, 1250, 1500, 2000, 2500, 3000, 3500, 4000,
]

# Actual/average inside diameters represented by the book tables. Project work must
# use the selected manufacturer's current dimensional data when it differs.
PIPE_IDS = {
    "40": {
        "1/2": 0.602, "3/4": 0.804, "1": 1.029, "1-1/4": 1.360,
        "1-1/2": 1.590, "2": 2.047, "2-1/2": 2.445, "3": 3.042,
        "4": 3.998, "5": 5.016, "6": 6.031, "8": 7.942,
        "10": 9.976, "12": 11.889,
    },
    "80": {
        "1/2": 0.526, "3/4": 0.722, "1": 0.936, "1-1/4": 1.255,
        "1-1/2": 1.476, "2": 1.913, "2-1/2": 2.290, "3": 2.864,
        "4": 3.786, "5": 4.767, "6": 5.709, "8": 7.565,
        "10": 9.493, "12": 11.294,
    },
}

FITTING_SIZES = ["1/4", "3/8", "1/2", "3/4", "1", "1-1/4", "1-1/2", "2", "2-1/2", "3", "4"]
FITTING_ROWS = {
    "regular_90_ell": [2.3, 3.1, 3.6, 4.4, 5.2, 6.6, 7.4, 8.5, 9.3, 11.0, 13.0],
    "long_radius_90_ell": [1.5, 2.0, 2.2, 2.3, 2.7, 3.2, 3.4, 3.6, 4.0, 4.6, 4.6],
    "regular_45_ell": [0.34, 0.52, 0.71, 0.92, 1.3, 1.7, 2.1, 2.7, 3.2, 4.0, 5.5],
    "tee_line_flow": [0.79, 1.2, 1.7, 2.4, 3.2, 4.6, 5.6, 7.7, 9.3, 12.0, 17.0],
    "tee_branch_flow": [2.4, 3.5, 4.2, 5.3, 6.6, 8.7, 9.9, 12.0, 13.0, 17.0, 21.0],
    "return_bend_180": [2.3, 3.1, 3.6, 4.4, 5.2, 6.6, 7.4, 8.5, 9.3, 11.0, 13.0],
    "globe_valve": [21.0, 22.0, 22.0, 24.0, 29.0, 37.0, 42.0, 54.0, 62.0, 79.0, 110.0],
    "gate_valve": [0.32, 0.45, 0.56, 0.67, 0.84, 1.1, 1.2, 1.5, 1.7, 1.9, 2.5],
    "angle_valve": [12.8, 15.0, 15.0, 15.0, 17.0, 18.0, 18.0, 18.0, 18.0, 18.0, 18.0],
    "swing_check_valve": [7.2, 7.3, 8.0, 8.8, 11.0, 13.0, 15.0, 19.0, 22.0, 27.0, 38.0],
    "coupling_or_union": [0.14, 0.18, 0.21, 0.24, 0.29, 0.36, 0.39, 0.45, 0.47, 0.53, 0.65],
}


def velocity_fps(flow_gpm: float, inside_diameter_in: float) -> float:
    return 0.4085 * flow_gpm / inside_diameter_in**2


def friction_head_ft_per_100ft(
    flow_gpm: float, inside_diameter_in: float, c_factor: float = C_DEFAULT
) -> float:
    return (
        0.2083
        * (100.0 / c_factor) ** 1.852
        * flow_gpm**1.852
        / inside_diameter_in**4.8655
    )


def make_table(inside_diameter_in: float) -> list[dict[str, float]]:
    rows = []
    for flow in FLOW_GRID_GPM:
        head = friction_head_ft_per_100ft(flow, inside_diameter_in)
        rows.append(
            {
                "flow_gpm": flow,
                "velocity_fps": round(velocity_fps(flow, inside_diameter_in), 6),
                "friction_head_ft_per_100ft": round(head, 6),
                "friction_pressure_psi_per_100ft": round(head / 2.31, 6),
            }
        )
    return rows


def build_data() -> dict:
    schedules = {}
    for schedule, sizes in PIPE_IDS.items():
        schedules[schedule] = {
            "sizes": {
                size: {
                    "actual_inside_diameter_in": inside_diameter,
                    "table": make_table(inside_diameter),
                }
                for size, inside_diameter in sizes.items()
            }
        }

    fittings = {
        fitting: dict(zip(FITTING_SIZES, values, strict=True))
        for fitting, values in FITTING_ROWS.items()
    }
    return {
        "schema_version": "1.0",
        "source": {
            "manual": "PHTA Builder's Manual, 5th ed. (2025)",
            "schedule_40_figure": "Ch. 5, printed p. 235, Figure 5-45",
            "schedule_80_figure": "Ch. 5, printed p. 236, Figure 5-46",
            "fitting_figure": "Ch. 5, printed p. 236, Figure 5-47",
            "method": "Formula-normalized machine-readable rendering of the image tables using the actual/average inside-diameter profile represented by the figures.",
            "project_override": "For construction, replace a book-profile ID with the selected manufacturer's current actual ID when different.",
        },
        "formula": {
            "hazen_williams_c": C_DEFAULT,
            "head_loss_ft_per_100ft": "0.2083 * (100/C)^1.852 * Q^1.852 / d^4.8655",
            "velocity_fps": "0.4085 * Q / d^2",
            "units": {"Q": "gpm", "d": "inches"},
        },
        "flow_grid_gpm": FLOW_GRID_GPM,
        "pipe_schedules": schedules,
        "fitting_equivalent_length_ft": fittings,
        "book_chart_anchors": [
            {"schedule": "40", "size": "2", "flow_gpm": 20, "friction_head_ft_per_100ft": 0.76},
            {"schedule": "40", "size": "2", "flow_gpm": 40, "friction_head_ft_per_100ft": 2.75},
        ],
    }


def main() -> int:
    data = build_data()
    OUTPUT.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(OUTPUT)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
