#!/usr/bin/env python3
"""Deterministic pool/spa hydraulic and E211 engineering calculator."""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path


DATA_PATH = Path(__file__).resolve().parent.parent / "references" / "hydraulic-data.json"
E211_DATA_PATH = (
    Path(__file__).resolve().parent.parent / "references" / "e211" / "calculation-data.json"
)


def load_data(path: Path = DATA_PATH) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def load_e211_data(path: Path = E211_DATA_PATH) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def normalize_size(value: str) -> str:
    aliases = {
        ".25": "1/4", "0.25": "1/4", ".375": "3/8", "0.375": "3/8",
        ".5": "1/2", "0.5": "1/2", ".75": "3/4", "0.75": "3/4",
        "1.25": "1-1/4", "1 1/4": "1-1/4", "1.5": "1-1/2",
        "1 1/2": "1-1/2", "2.5": "2-1/2", "2 1/2": "2-1/2",
    }
    clean = value.strip().lower().replace('"', "").replace(" in", "")
    return aliases.get(clean, clean)


def velocity_fps(flow_gpm: float, inside_diameter_in: float) -> float:
    return 0.4085 * flow_gpm / inside_diameter_in**2


def friction_head_ft_per_100ft(flow_gpm: float, inside_diameter_in: float, c: float) -> float:
    return (
        0.2083
        * (100.0 / c) ** 1.852
        * flow_gpm**1.852
        / inside_diameter_in**4.8655
    )


def book_inside_diameter(data: dict, schedule: str, size: str) -> float:
    try:
        return data["pipe_schedules"][schedule]["sizes"][size]["actual_inside_diameter_in"]
    except KeyError as exc:
        available = ", ".join(data.get("pipe_schedules", {}).get(schedule, {}).get("sizes", {}))
        raise ValueError(
            f"Unsupported Schedule {schedule} size {size}. Available: {available or 'none'}"
        ) from exc


def pipe_result(
    data: dict,
    schedule: str,
    size: str,
    flow_gpm: float,
    length_ft: float = 100.0,
    c: float = 150.0,
    inside_diameter_in: float | None = None,
    side: str | None = None,
) -> dict:
    size = normalize_size(size)
    diameter = inside_diameter_in or book_inside_diameter(data, schedule, size)
    velocity = velocity_fps(flow_gpm, diameter)
    head_per_100 = friction_head_ft_per_100ft(flow_gpm, diameter, c)
    result = {
        "schedule": schedule,
        "nominal_size": size,
        "flow_gpm": flow_gpm,
        "inside_diameter_in": diameter,
        "inside_diameter_source": "user_override" if inside_diameter_in else "book_table_profile",
        "hazen_williams_c": c,
        "length_ft": length_ft,
        "velocity_fps": velocity,
        "friction_head_ft_per_100ft": head_per_100,
        "friction_pressure_psi_per_100ft": head_per_100 / 2.31,
        "friction_head_ft_for_length": head_per_100 * length_ft / 100.0,
    }
    if side:
        limit = 6.0 if side == "suction" else 8.0
        result["side"] = side
        result["book_velocity_limit_fps"] = limit
        result["velocity_check"] = "PASS" if velocity <= limit else "STOP"
    return result


def parse_items(items: list[str]) -> dict[str, float]:
    result: dict[str, float] = {}
    for item in items:
        if "=" not in item:
            raise ValueError(f"Fitting item must be name=count: {item}")
        name, raw_count = item.split("=", 1)
        count = float(raw_count)
        if count < 0 or not math.isfinite(count):
            raise ValueError(f"Fitting count must be a finite nonnegative number: {item}")
        result[name.strip()] = result.get(name.strip(), 0.0) + count
    return result


def fitting_result(data: dict, size: str, fittings: dict[str, float]) -> dict:
    size = normalize_size(size)
    details = []
    total = 0.0
    for name, count in fittings.items():
        try:
            each = data["fitting_equivalent_length_ft"][name][size]
        except KeyError as exc:
            raise ValueError(f"No fitting-grid value for {name!r} at size {size}") from exc
        subtotal = each * count
        total += subtotal
        details.append(
            {"fitting": name, "count": count, "each_equivalent_ft": each, "subtotal_ft": subtotal}
        )
    return {"nominal_size": size, "items": details, "total_equivalent_length_ft": total}


def tdh_result(data: dict, spec: dict) -> dict:
    segments_out = []
    side_totals: dict[str, float] = {}
    for index, segment in enumerate(spec.get("segments", []), 1):
        fittings = fitting_result(data, segment["size"], segment.get("fittings", {}))
        effective_length = float(segment["length_ft"]) + fittings["total_equivalent_length_ft"]
        pipe = pipe_result(
            data=data,
            schedule=str(segment.get("schedule", "40")),
            size=segment["size"],
            flow_gpm=float(segment["flow_gpm"]),
            length_ft=effective_length,
            c=float(segment.get("hazen_williams_c", 150.0)),
            inside_diameter_in=segment.get("inside_diameter_in"),
            side=segment.get("side"),
        )
        loss = pipe["friction_head_ft_for_length"]
        side = segment.get("side", "unassigned")
        side_totals[side] = side_totals.get(side, 0.0) + loss
        segments_out.append(
            {
                "name": segment.get("name", f"segment_{index}"),
                "straight_length_ft": float(segment["length_ft"]),
                "fittings": fittings,
                "effective_length_ft": effective_length,
                "pipe": pipe,
                "segment_head_loss_ft": loss,
            }
        )
    components = {name: float(value) for name, value in spec.get("component_losses_ft", {}).items()}
    component_total = sum(components.values())
    static = float(spec.get("static_head_ft", 0.0))
    total = sum(side_totals.values()) + component_total + static
    return {
        "segments": segments_out,
        "pipe_friction_by_side_ft": side_totals,
        "component_losses_ft": components,
        "component_loss_total_ft": component_total,
        "static_head_ft": static,
        "total_dynamic_head_ft": total,
    }


def turnover_result(
    volume_gallons: float,
    flow_gpm: float | None = None,
    turnover_hours: float | None = None,
) -> dict:
    validate_positive("volume-gallons", volume_gallons)
    if (flow_gpm is None) == (turnover_hours is None):
        raise ValueError("provide exactly one of flow-gpm or turnover-hours")
    if flow_gpm is not None:
        validate_positive("flow-gpm", flow_gpm)
        hours = volume_gallons / (flow_gpm * 60.0)
        required_flow = flow_gpm
        solved_for = "turnover_time"
    else:
        validate_positive("turnover-hours", float(turnover_hours))
        hours = float(turnover_hours)
        required_flow = volume_gallons / (hours * 60.0)
        solved_for = "required_flow"
    return {
        "volume_gallons": volume_gallons,
        "flow_gpm": required_flow,
        "turnover_hours": hours,
        "theoretical_turnovers_per_day": 24.0 / hours,
        "solved_for": solved_for,
        "warning": "Turnover is a design calculation, not proof of water quality or code compliance.",
    }


def affinity_result(
    original_rpm: float,
    new_rpm: float,
    flow_gpm: float | None = None,
    head_ft: float | None = None,
    power_hp: float | None = None,
) -> dict:
    validate_positive("original-rpm", original_rpm)
    validate_positive("new-rpm", new_rpm)
    if flow_gpm is None and head_ft is None and power_hp is None:
        raise ValueError("provide at least one of flow-gpm, head-ft, or power-hp")
    ratio = new_rpm / original_rpm
    result = {
        "original_rpm": original_rpm,
        "new_rpm": new_rpm,
        "speed_ratio": ratio,
        "assumption": "Same centrifugal pump/impeller and comparable hydraulic regime.",
    }
    if flow_gpm is not None:
        validate_positive("flow-gpm", flow_gpm)
        result.update({"original_flow_gpm": flow_gpm, "new_flow_gpm": flow_gpm * ratio})
    if head_ft is not None:
        validate_positive("head-ft", head_ft)
        result.update({"original_head_ft": head_ft, "new_head_ft": head_ft * ratio**2})
    if power_hp is not None:
        validate_positive("power-hp", power_hp)
        result.update({"original_power_hp": power_hp, "new_power_hp": power_hp * ratio**3})
    return result


def filter_size_result(
    e211_data: dict,
    flow_gpm: float,
    media: str,
    rate_override: float | None = None,
) -> dict:
    validate_positive("flow-gpm", flow_gpm)
    rates = e211_data["filter_max_loading_rates_gpm_per_sqft"]
    if media not in rates:
        raise ValueError(f"Unsupported filter media {media!r}. Available: {', '.join(rates)}")
    rate = rate_override if rate_override is not None else float(rates[media])
    validate_positive("loading-rate", rate)
    return {
        "flow_gpm": flow_gpm,
        "media": media,
        "loading_rate_gpm_per_sqft": rate,
        "rate_source": "user_override" if rate_override is not None else "E211_printed_p71_baseline",
        "minimum_filter_area_sqft": flow_gpm / rate,
        "warning": "Use the lowest controlling adopted-code, listing, and manufacturer loading rate.",
    }


def minor_loss_result(
    flow_gpm: float,
    inside_diameter_in: float,
    k: float | None = None,
    cv: float | None = None,
    count: float = 1.0,
    specific_gravity: float = 1.0,
    gravity_ft_per_s2: float = 32.174,
) -> dict:
    for name, value in (
        ("flow-gpm", flow_gpm),
        ("inside-diameter", inside_diameter_in),
        ("count", count),
        ("specific-gravity", specific_gravity),
        ("gravity", gravity_ft_per_s2),
    ):
        validate_positive(name, value)
    if (k is None) == (cv is None):
        raise ValueError("provide exactly one of K or Cv")
    velocity = velocity_fps(flow_gpm, inside_diameter_in)
    velocity_head = velocity**2 / (2.0 * gravity_ft_per_s2)
    result = {
        "flow_gpm": flow_gpm,
        "inside_diameter_in": inside_diameter_in,
        "velocity_fps": velocity,
        "velocity_head_ft": velocity_head,
        "count": count,
    }
    if k is not None:
        if k < 0 or not math.isfinite(k):
            raise ValueError("K must be a finite nonnegative number")
        result.update({"method": "K", "k": k, "head_loss_ft": k * velocity_head * count})
    else:
        validate_positive("Cv", float(cv))
        pressure_loss_psi = specific_gravity * (flow_gpm / float(cv)) ** 2 * count
        result.update(
            {
                "method": "Cv",
                "cv": float(cv),
                "specific_gravity": specific_gravity,
                "pressure_loss_psi": pressure_loss_psi,
                "head_loss_ft": pressure_loss_psi * 2.31 / specific_gravity,
            }
        )
    return result


def npsh_result(
    atmospheric_head_ft: float,
    static_suction_head_ft: float,
    suction_friction_loss_ft: float,
    vapor_pressure_head_ft: float,
    npshr_ft: float | None = None,
    required_margin_ft: float | None = None,
) -> dict:
    validate_positive("atmospheric-head", atmospheric_head_ft)
    for name, value in (
        ("suction-friction-loss", suction_friction_loss_ft),
        ("vapor-pressure-head", vapor_pressure_head_ft),
    ):
        if value < 0 or not math.isfinite(value):
            raise ValueError(f"{name} must be a finite nonnegative number")
    npsha = (
        atmospheric_head_ft
        + static_suction_head_ft
        - suction_friction_loss_ft
        - vapor_pressure_head_ft
    )
    result = {
        "atmospheric_head_ft": atmospheric_head_ft,
        "static_suction_head_ft": static_suction_head_ft,
        "suction_friction_loss_ft": suction_friction_loss_ft,
        "vapor_pressure_head_ft": vapor_pressure_head_ft,
        "npsha_ft": npsha,
        "static_head_sign_convention": "positive for flooded suction; negative for suction lift",
    }
    if npshr_ft is not None:
        validate_positive("NPSHr", npshr_ft)
        margin = npsha - npshr_ft
        result.update({"npshr_ft": npshr_ft, "margin_ft": margin})
        if required_margin_ft is None:
            result["status"] = "STOP" if margin <= 0 else "MARGIN_POSITIVE_VERIFY_REQUIRED_MARGIN"
        else:
            if required_margin_ft < 0 or not math.isfinite(required_margin_ft):
                raise ValueError("required-margin must be a finite nonnegative number")
            result.update(
                {
                    "required_margin_ft": required_margin_ft,
                    "status": "PASS" if margin >= required_margin_ft else "STOP",
                }
            )
    elif required_margin_ft is not None:
        raise ValueError("required-margin requires NPSHr")
    return result


def surge_drawdown_result(
    surface_area_sqft: float,
    gallons_per_cuft: float,
    drawdown_ft: float | None = None,
    volume_gallons: float | None = None,
) -> dict:
    validate_positive("surface-area", surface_area_sqft)
    validate_positive("gallons-per-cuft", gallons_per_cuft)
    if (drawdown_ft is None) == (volume_gallons is None):
        raise ValueError("provide exactly one of drawdown-ft or volume-gallons")
    if drawdown_ft is not None:
        validate_positive("drawdown-ft", drawdown_ft)
        volume = surface_area_sqft * drawdown_ft * gallons_per_cuft
        drawdown = drawdown_ft
        solved_for = "usable_volume"
    else:
        validate_positive("volume-gallons", float(volume_gallons))
        volume = float(volume_gallons)
        drawdown = volume / (surface_area_sqft * gallons_per_cuft)
        solved_for = "required_drawdown"
    return {
        "surface_area_sqft": surface_area_sqft,
        "drawdown_ft": drawdown,
        "usable_volume_gallons": volume,
        "solved_for": solved_for,
        "warning": "Usable drawdown is only one term; also resolve water in transit, surge, operating depth, freeboard, and anti-siphon behavior.",
    }


def manning_result(
    area_sqft: float,
    hydraulic_radius_ft: float,
    slope_ft_per_ft: float,
    roughness_n: float,
    coefficient: float = 1.486,
) -> dict:
    for name, value in (
        ("area", area_sqft),
        ("hydraulic-radius", hydraulic_radius_ft),
        ("slope", slope_ft_per_ft),
        ("roughness-n", roughness_n),
        ("coefficient", coefficient),
    ):
        validate_positive(name, value)
    flow_cfs = (
        coefficient
        / roughness_n
        * area_sqft
        * hydraulic_radius_ft ** (2.0 / 3.0)
        * slope_ft_per_ft**0.5
    )
    return {
        "area_sqft": area_sqft,
        "hydraulic_radius_ft": hydraulic_radius_ft,
        "slope_ft_per_ft": slope_ft_per_ft,
        "roughness_n": roughness_n,
        "coefficient_us": coefficient,
        "flow_cfs": flow_cfs,
        "flow_gpm": flow_cfs * 448.831,
    }


def weir_result(length_ft: float, head_ft: float, coefficient: float = 3.33) -> dict:
    for name, value in (("length", length_ft), ("head", head_ft), ("coefficient", coefficient)):
        validate_positive(name, value)
    flow_cfs = coefficient * length_ft * head_ft**1.5
    return {
        "length_ft": length_ft,
        "head_ft": head_ft,
        "coefficient": coefficient,
        "flow_cfs": flow_cfs,
        "flow_gpm": flow_cfs * 448.831,
        "warning": "Confirm weir geometry, contractions/submergence, coefficient, and downstream conditions for the actual design.",
    }


def table_result(data: dict, schedule: str, size: str, flows: list[float] | None) -> dict:
    size = normalize_size(size)
    profile = data["pipe_schedules"][schedule]["sizes"][size]
    rows = profile["table"]
    if flows:
        wanted = set(flows)
        rows = [row for row in rows if float(row["flow_gpm"]) in wanted]
    return {
        "schedule": schedule,
        "nominal_size": size,
        "actual_inside_diameter_in": profile["actual_inside_diameter_in"],
        "rows": rows,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=DATA_PATH)
    parser.add_argument("--e211-data", type=Path, default=E211_DATA_PATH)
    subparsers = parser.add_subparsers(dest="command", required=True)

    pipe = subparsers.add_parser("pipe", help="Calculate one straight-pipe condition")
    pipe.add_argument("--schedule", choices=["40", "80"], required=True)
    pipe.add_argument("--size", required=True)
    pipe.add_argument("--gpm", type=float, required=True)
    pipe.add_argument("--length-ft", type=float, default=100.0)
    pipe.add_argument("--c", type=float, default=150.0)
    pipe.add_argument("--inside-diameter", type=float)
    pipe.add_argument("--side", choices=["suction", "discharge"])

    fittings = subparsers.add_parser("fittings", help="Sum equivalent fitting length")
    fittings.add_argument("--size", required=True)
    fittings.add_argument("--item", action="append", default=[], required=True, help="name=count")

    table = subparsers.add_parser("table", help="Read the normalized image-table rows")
    table.add_argument("--schedule", choices=["40", "80"], required=True)
    table.add_argument("--size", required=True)
    table.add_argument("--gpm", type=float, action="append")

    tdh = subparsers.add_parser("tdh", help="Calculate a complete path from a JSON spec")
    tdh.add_argument("--spec", type=Path, required=True)

    turnover = subparsers.add_parser("turnover", help="Solve turnover time or required flow")
    turnover.add_argument("--volume-gallons", type=float, required=True)
    turnover_group = turnover.add_mutually_exclusive_group(required=True)
    turnover_group.add_argument("--flow-gpm", type=float)
    turnover_group.add_argument("--turnover-hours", type=float)

    affinity = subparsers.add_parser("affinity", help="Apply centrifugal-pump affinity laws")
    affinity.add_argument("--original-rpm", type=float, required=True)
    affinity.add_argument("--new-rpm", type=float, required=True)
    affinity.add_argument("--flow-gpm", type=float)
    affinity.add_argument("--head-ft", type=float)
    affinity.add_argument("--power-hp", type=float)

    filter_size = subparsers.add_parser("filter-size", help="Size filter area from loading rate")
    filter_size.add_argument("--flow-gpm", type=float, required=True)
    filter_size.add_argument(
        "--media", choices=["high_rate_sand", "cartridge", "diatomaceous_earth"], required=True
    )
    filter_size.add_argument("--rate-override", type=float)

    minor = subparsers.add_parser("minor-loss", help="Calculate a K- or Cv-based minor loss")
    minor.add_argument("--flow-gpm", type=float, required=True)
    minor.add_argument("--inside-diameter", type=float, required=True)
    minor_group = minor.add_mutually_exclusive_group(required=True)
    minor_group.add_argument("--k", type=float)
    minor_group.add_argument("--cv", type=float)
    minor.add_argument("--count", type=float, default=1.0)
    minor.add_argument("--specific-gravity", type=float, default=1.0)

    npsh = subparsers.add_parser("npsh", help="Calculate NPSH available and margin")
    npsh.add_argument("--atmospheric-head-ft", type=float, required=True)
    npsh.add_argument("--static-suction-head-ft", type=float, required=True)
    npsh.add_argument("--suction-friction-loss-ft", type=float, required=True)
    npsh.add_argument("--vapor-pressure-head-ft", type=float, required=True)
    npsh.add_argument("--npshr-ft", type=float)
    npsh.add_argument("--required-margin-ft", type=float)

    surge = subparsers.add_parser("surge-drawdown", help="Solve tank usable volume or drawdown")
    surge.add_argument("--surface-area-sqft", type=float, required=True)
    surge_group = surge.add_mutually_exclusive_group(required=True)
    surge_group.add_argument("--drawdown-ft", type=float)
    surge_group.add_argument("--volume-gallons", type=float)

    manning = subparsers.add_parser("manning", help="Calculate US-unit open-channel flow")
    manning.add_argument("--area-sqft", type=float, required=True)
    manning.add_argument("--hydraulic-radius-ft", type=float, required=True)
    manning.add_argument("--slope-ft-per-ft", type=float, required=True)
    manning.add_argument("--roughness-n", type=float, required=True)
    manning.add_argument("--coefficient", type=float, default=1.486)

    weir = subparsers.add_parser("weir", help="Calculate free rectangular-weir flow")
    weir.add_argument("--length-ft", type=float, required=True)
    weir.add_argument("--head-ft", type=float, required=True)
    weir.add_argument("--coefficient", type=float, default=3.33)
    return parser.parse_args()


def validate_positive(name: str, value: float) -> None:
    if value <= 0 or not math.isfinite(value):
        raise ValueError(f"{name} must be a finite positive number")


def main() -> int:
    args = parse_args()
    data = load_data(args.data)
    e211_data = load_e211_data(args.e211_data)
    try:
        if args.command == "pipe":
            for name, value in (("gpm", args.gpm), ("length-ft", args.length_ft), ("C", args.c)):
                validate_positive(name, value)
            if args.inside_diameter is not None:
                validate_positive("inside-diameter", args.inside_diameter)
            result = pipe_result(
                data, args.schedule, args.size, args.gpm, args.length_ft,
                args.c, args.inside_diameter, args.side,
            )
        elif args.command == "fittings":
            result = fitting_result(data, args.size, parse_items(args.item))
        elif args.command == "table":
            result = table_result(data, args.schedule, args.size, args.gpm)
        elif args.command == "tdh":
            spec = json.loads(args.spec.read_text(encoding="utf-8"))
            result = tdh_result(data, spec)
        elif args.command == "turnover":
            result = turnover_result(args.volume_gallons, args.flow_gpm, args.turnover_hours)
        elif args.command == "affinity":
            result = affinity_result(
                args.original_rpm, args.new_rpm, args.flow_gpm, args.head_ft, args.power_hp
            )
        elif args.command == "filter-size":
            result = filter_size_result(e211_data, args.flow_gpm, args.media, args.rate_override)
        elif args.command == "minor-loss":
            result = minor_loss_result(
                args.flow_gpm, args.inside_diameter, args.k, args.cv,
                args.count, args.specific_gravity,
            )
        elif args.command == "npsh":
            result = npsh_result(
                args.atmospheric_head_ft, args.static_suction_head_ft,
                args.suction_friction_loss_ft, args.vapor_pressure_head_ft,
                args.npshr_ft, args.required_margin_ft,
            )
        elif args.command == "surge-drawdown":
            result = surge_drawdown_result(
                args.surface_area_sqft,
                float(e211_data["constants"]["gallons_per_cuft"]),
                args.drawdown_ft,
                args.volume_gallons,
            )
        elif args.command == "manning":
            result = manning_result(
                args.area_sqft, args.hydraulic_radius_ft, args.slope_ft_per_ft,
                args.roughness_n, args.coefficient,
            )
        else:
            result = weir_result(args.length_ft, args.head_ft, args.coefficient)
    except (KeyError, ValueError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Error: {exc}") from exc
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
