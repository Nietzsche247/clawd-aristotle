# The design interview (curiosity mode)

The user says something like: "I need a spa with 6 jets, a 36 inch sheer descent, infloor
cleaning, IntelliFlo VSF 3HP, equipment pad about 45 ft from the pool, here is the plan."
Your job: map that to a one-line drawing with TDH and wattage solved, asking only the few
easy questions that actually remain.

## The iron rules

1. COMPUTE FIRST, ASK SECOND. Run the feature demand table, pick line sizes, run solve.py
   with stated planning defaults. Come back with a nearly-finished design plus the short
   question list. Never open with a questionnaire.
2. RECOMMEND, do not ask open-ended. Wrong: "What line size do you want?" Right: "What line
   size? I recommend a 2.5 inch trunk to the 3 sheer inlets per the manufacturer: 50 GPM at
   3.4 fps. OK, or is the trench already cut at 2 inch?"
3. Every question is multiple choice with a recommended default, 2-4 options, batched in ONE
   round of at most 4 questions. (In a Claude app session, use the AskUserQuestion tool.)
4. Never ask what you can derive: pipe size, velocities, TDH, RPM, watts, turnover GPM,
   whether an aux pump is needed. Never ask what the plan already shows.
5. If the pump is not in assets/pump_curves.json, that IS a blocking question: ask for the
   model or its curve sheet. Never guess a curve.

## Question bank

BLOCKING (cannot finish without):
- Runtime: "How long do you plan to run this per day? 1 hour / 3 hours / 8-10 hours?"
  Recommend by feature: circulation from turnover target (gallons/GPM/60, aim 5-6 hr);
  infloor cleaning 3-4 hr; water features 4-6 evening hours; spa on demand.
- Pool volume in gallons (or dimensions to estimate it), if circulation is in scope.
- Pump model, if not stated and not inferable from the plan.

TRIM (improves accuracy, ask only if the answer would change a recommendation):
- Pad-to-pool distance and elevation difference, if no plan. Offer bands: "under 30 ft /
  30-60 ft / over 60 ft?"
- Electric rate: "What do you pay per kWh? Using $0.14 until you tell me otherwise."
- Filter model and whether to design on dirty (default: yes, always).
- Trench status: new construction (free choice of pipe) vs re-plumb (sizes fixed).

VERIFY (manufacturer confirmations, fold into the draft note if unanswered):
- Sheer descent model, so the GPM-per-inch and inlet count come from its sheet.
- Floor head model and activation PSI.
- Salt cell present? (Adds the 25-80 GPM window constraint to every mode.)

## Interview output contract

One reply containing, in order:
1. The mapped design: features -> GPM per mode, recommended line sizes with velocities,
   TDH / RPM / watts per mode from solve.py, flagged constraint checks (heater min flow,
   salt window, velocity limits, aux pump triggers).
2. The question batch (max 4, multiple choice, defaults marked).
3. The sheet: generate DRAFT-badged technical + homeowner one-lines immediately with the
   defaults, so there is something to react to. Regenerate verified once answers land.
   Do not hold the drawing hostage to the questions.
