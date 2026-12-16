# Deterministic Hydraulic Data and Calculator

Use this reference when pipe size, velocity, friction, fittings, TDH, turnover, filter loading, minor loss, NPSH, affinity laws, surge drawdown, open-channel flow, or a weir calculation affects the answer.

## Data basis

`hydraulic-data.json` is the machine-readable rendering of:

- Schedule 40 carrying-capacity/friction table, Ch. 5 printed p. 235, Figure 5-45;
- Schedule 80 carrying-capacity/friction table, Ch. 5 printed p. 236, Figure 5-46;
- fitting equivalent-length grid, Ch. 5 printed p. 236, Figure 5-47.

It contains the 38-flow book grid, 14 nominal sizes for each schedule, the actual/average inside-diameter profile represented by the figures, full formula-normalized velocity/head/pressure rows, the 11-by-11 fitting grid, and book-chart anchors. `build_hydraulic_data.py` regenerates the JSON deterministically.

The book figures round chart cells and can differ slightly from the unrounded equation. Preserve both where that distinction matters: for example, Schedule 40 2-inch at 40 gpm is approximately 2.79 ft/100 ft by equation and 2.75 ft/100 ft in the printed chart.

For an actual project, current dimensional data for the selected manufacturer, material, schedule, and product controls. Pass `--inside-diameter` when it differs from the book profile.

`e211/calculation-data.json` adds a compact `[E211]` layer from *Engineering 211: Fluid Hydraulics for Pools & Spas*, Third Edition (March 2025). It stores constants, printed-p.71 filter loading-rate baselines, and verified numeric anchors. It does not import the local generated chapter summaries, generic construction setpoints, or project-readiness claims.

## Commands

```bash
python scripts/hydraulic_calculator.py pipe --schedule 40 --size 2 --gpm 40 --side discharge
python scripts/hydraulic_calculator.py table --schedule 80 --size 2 --gpm 20 --gpm 40
python scripts/hydraulic_calculator.py fittings --size 2 --item regular_90_ell=4 --item tee_line_flow=1
python scripts/hydraulic_calculator.py tdh --spec C:\path\to\hydraulic-path.json
python scripts/hydraulic_calculator.py turnover --volume-gallons 20000 --flow-gpm 42
python scripts/hydraulic_calculator.py affinity --original-rpm 3450 --new-rpm 2450 --power-hp 3
python scripts/hydraulic_calculator.py filter-size --flow-gpm 150 --media cartridge
python scripts/hydraulic_calculator.py minor-loss --flow-gpm 42 --inside-diameter 2.047 --k 2
python scripts/hydraulic_calculator.py npsh --atmospheric-head-ft 33.9 --static-suction-head-ft -3 --suction-friction-loss-ft 2 --vapor-pressure-head-ft 0.8 --npshr-ft 12 --required-margin-ft 3
python scripts/hydraulic_calculator.py surge-drawdown --surface-area-sqft 75 --volume-gallons 1616.54
python scripts/hydraulic_calculator.py manning --area-sqft 2 --hydraulic-radius-ft 0.5 --slope-ft-per-ft 0.01 --roughness-n 0.013
python scripts/hydraulic_calculator.py weir --length-ft 10 --head-ft 0.25
```

The calculator emits JSON with unrounded values so later calculations do not compound display rounding.

For `minor-loss`, supply one method only: a verified `K` value or a manufacturer `Cv`. The calculator does not invent a coefficient. For `npsh`, use positive static suction head for a flooded suction and negative head for lift. A positive `NPSHa - NPSHr` result is not automatically acceptable unless the required manufacturer/project margin has also been supplied and passed.

## TDH specification

```json
{
  "segments": [
    {
      "name": "main suction trunk",
      "side": "suction",
      "schedule": "40",
      "size": "2",
      "flow_gpm": 40,
      "length_ft": 50,
      "fittings": {"regular_90_ell": 4}
    },
    {
      "name": "split return branch",
      "side": "discharge",
      "schedule": "40",
      "size": "2",
      "flow_gpm": 20,
      "length_ft": 38,
      "fittings": {"regular_90_ell": 2, "tee_line_flow": 1}
    }
  ],
  "component_losses_ft": {
    "filter": 2.5,
    "multiport": 11.0,
    "eyeball": 2.0
  },
  "static_head_ft": 0
}
```

Use the actual flow in each segment after splits/merges. Add manufacturer equipment losses at that same operating flow. The resulting flow/TDH point still has to be intersected with the selected pump curve; TDH alone is not pump selection.

## Safety and validity checks

- The CLI's 6-fps suction and 8-fps discharge comparison is the book baseline, not proof of current code compliance.
- E211 filter rates are maximum baseline loading rates, not automatic product selections. Use the lowest controlling adopted-code, listing, and manufacturer value and evaluate clean/dirty filter loss.
- A fitting equivalent length is valid only for the listed nominal sizes and fitting path; tee-line and tee-branch are not interchangeable.
- Sum each operating mode separately. Pool, spa, feature, cleaning, and overflow modes can have different segment flows and TDH.
- Record assumptions, component curves/losses, valve positions, water levels, clean/dirty filter basis, and selected manufacturer IDs.
- Manning and Francis-type weir outputs require verified geometry, roughness/coefficient, boundary conditions, submergence/contraction checks, and a coupled storage/air-path review.
