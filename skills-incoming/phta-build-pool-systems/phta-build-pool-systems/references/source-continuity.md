# Source Continuity and Sharing

The skill combines sources through `source-registry.json`; it does not require the large manuals or figure tree to be copied into the installed skill.

## Runtime states

- **FULL:** bundled knowledge/calculators, at least one verified Builder's Manual visual source, and the verified E211 primary PDF are available.
- **CORE:** bundled knowledge and deterministic calculators work, but one or more external visual sources are unavailable. Do not make a figure-dependent conclusion.
- **STOP:** the requested task explicitly requires a missing source or the bundled core fails validation.

Run:

```powershell
python scripts/source_doctor.py
python scripts/source_doctor.py --require all
python scripts/source_doctor.py --discover --search-root D:\ReferenceLibrary
```

The doctor checks the configured paths, verifies PDF hashes and the Builder's Manual ZIP central-directory signature, reports cached coverage, and can discover a moved source under configured or supplied roots.

## Cache behavior

Requested figures and rendered E211 pages are cached under:

`C:\Users\Aaron\.codex\source-cache\phta-build-pool-systems`

The cache is content-addressed and records source provenance. It is a partial continuity aid, not a replacement for the complete sources.

## Google Drive design

Google Drive is the recovery and controlled-distribution layer. The portable skill ZIP includes `cloud-source-pointer.json`; after cloud setup that file records the observed Drive folder/file IDs and URLs.

A recipient needs both:

1. the installed skill ZIP; and
2. authorized access to the source-vault folder, followed by a local download or Drive-for-Desktop sync.

Do not assume a Drive URL is directly readable by the local Python scripts. Add the synced/downloaded local path to `source-registry.json`, or run the doctor with `--search-root` to locate it.

The skill package can be shared independently. Share the full source vault only with recipients who are authorized to access the underlying publications. Configure the Drive permission explicitly; never infer public or company-wide access from possession of a link.
