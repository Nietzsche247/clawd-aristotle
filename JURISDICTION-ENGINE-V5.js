// =============================================================================
// JURISDICTION DETECTION v5 — HYBRID API + BOUNDING BOX
// Omni Pool Builders & Design LLC — 2026-02-25
// 12 jurisdictions | Pima dual-API | Benson added | Cochise setback flagged
//
// USAGE:
//   const result = await JurisdictionEngine.detect(lat, lng);
//   JurisdictionEngine.updateUI(result);
//   JurisdictionEngine.store(result);
// =============================================================================

const JurisdictionEngine = (() => {

    const PIMA_SUBDIVISIONS_URL = 'https://gisdata.pima.gov/arcgis1/rest/services/GISOpenData/LandRecords/MapServer/15/query';
    const PIMA_BOUNDARIES_URL  = 'https://gisdata.pima.gov/arcgis1/rest/services/GISOpenData/Boundaries2/MapServer/4/query';

    const JURIS_CODE_MAP = {
        'OV': 'Oro Valley', 'TU': 'Tucson', 'TUC': 'Tucson',
        'MA': 'Marana', 'MAR': 'Marana', 'SA': 'Sahuarita', 'SAH': 'Sahuarita',
        'PC': 'Pima County', 'ST': 'Pima County', 'STUC': 'Pima County',
        'GV': 'Pima County', 'AJ': 'Pima County'
    };

    const JURIS_TEXT_MAP = {
        'CITY OF TUCSON': 'Tucson', 'TOWN OF ORO VALLEY': 'Oro Valley',
        'TOWN OF MARANA': 'Marana', 'TOWN OF SAHUARITA': 'Sahuarita',
        'PIMA COUNTY': 'Pima County', 'CITY OF SOUTH TUCSON': 'Pima County'
    };

    const COUNTY_BOUNDS = {
        santaCruz: { name: 'Santa Cruz', minLat: 31.332, maxLat: 31.730, minLng: -111.370, maxLng: -110.450 },
        cochise:   { name: 'Cochise',    minLat: 31.332, maxLat: 32.430, minLng: -110.460, maxLng: -109.050 },
        pima:      { name: 'Pima',       minLat: 31.730, maxLat: 32.510, minLng: -112.190, maxLng: -110.450 },
        pinal:     { name: 'Pinal',      minLat: 32.510, maxLat: 33.470, minLng: -112.190, maxLng: -110.450 }
    };

    function detectCounty(lat, lng) {
        for (const key of ['santaCruz', 'cochise', 'pima', 'pinal']) {
            const b = COUNTY_BOUNDS[key];
            if (lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng) return b.name;
        }
        return 'Unknown';
    }

    function detectCochiseCity(lat, lng) {
        if (lat >= 31.490 && lat <= 31.610 && lng >= -110.400 && lng <= -110.200) return 'Sierra Vista';
        if (lat >= 31.920 && lat <= 31.990 && lng >= -110.340 && lng <= -110.250) return 'Benson';
        if (lat >= 31.420 && lat <= 31.470 && lng >= -109.950 && lng <= -109.870) return 'Bisbee';
        if (lat >= 31.340 && lat <= 31.380 && lng >= -109.580 && lng <= -109.520) return 'Douglas';
        return null;
    }

    function detectSantaCruzCity(lat, lng) {
        if (lat >= 31.310 && lat <= 31.400 && lng >= -111.000 && lng <= -110.870) return 'Nogales';
        if (lat >= 31.530 && lat <= 31.560 && lng >= -110.770 && lng <= -110.730) return 'Patagonia';
        return null;
    }

    function detectPimaCityFallback(lat, lng) {
        if (lat >= 32.350 && lat <= 32.470 && lng >= -111.060 && lng <= -110.880) return 'Oro Valley';
        if (lat >= 32.330 && lat <= 32.510 && lng >= -111.350 && lng <= -111.050) return 'Marana';
        if (lat >= 31.890 && lat <= 31.990 && lng >= -111.050 && lng <= -110.880) return 'Sahuarita';
        if (lat >= 32.050 && lat <= 32.350 && lng >= -111.100 && lng <= -110.750) return 'Tucson';
        return 'Pima County';
    }

    async function queryPimaSubdivisions(lat, lng) {
        const params = new URLSearchParams({
            geometry: `${lng},${lat}`, geometryType: 'esriGeometryPoint',
            inSR: '4326', spatialRel: 'esriSpatialRelIntersects',
            outFields: 'JURIS,SUB_NAME,SEQ_NUM,LOT_COUNT', returnGeometry: 'false', f: 'json'
        });
        const resp = await fetch(`${PIMA_SUBDIVISIONS_URL}?${params}`);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return resp.json();
    }

    async function queryPimaBoundaries(lat, lng) {
        const params = new URLSearchParams({
            geometry: `${lng},${lat}`, geometryType: 'esriGeometryPoint',
            inSR: '4326', spatialRel: 'esriSpatialRelIntersects',
            outFields: 'JURISDICTION,ZONING,ZONE', returnGeometry: 'false', f: 'json'
        });
        const resp = await fetch(`${PIMA_BOUNDARIES_URL}?${params}`);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return resp.json();
    }

    // =========================================================================
    // MAIN DETECTION
    // =========================================================================
    async function detect(lat, lng) {
        const county = detectCounty(lat, lng);
        const result = {
            county, jurisdiction: null, jurisdictionCode: null,
            subdivision: null, zoning: null, source: null,
            confidence: 'NONE',
            apiResults: { subdivisions: null, boundaries: null },
            alerts: []
        };

        if (county === 'Pima') {
            try {
                const [subResult, b2Result] = await Promise.allSettled([
                    queryPimaSubdivisions(lat, lng),
                    queryPimaBoundaries(lat, lng)
                ]);
                let subAttrs = null, b2Attrs = null;
                if (subResult.status === 'fulfilled' && subResult.value?.features?.length > 0) {
                    subAttrs = subResult.value.features[0].attributes;
                    result.apiResults.subdivisions = subAttrs;
                }
                if (b2Result.status === 'fulfilled' && b2Result.value?.features?.length > 0) {
                    b2Attrs = b2Result.value.features[0].attributes;
                    result.apiResults.boundaries = b2Attrs;
                }
                if (subAttrs?.JURIS?.trim()) {
                    const code = subAttrs.JURIS.trim();
                    result.jurisdictionCode = code;
                    result.jurisdiction = JURIS_CODE_MAP[code] || code;
                    result.source = 'Pima GIS Subdivisions API';
                    result.confidence = 'HIGH';
                } else if (b2Attrs?.JURISDICTION?.trim()) {
                    const text = b2Attrs.JURISDICTION.trim();
                    result.jurisdiction = JURIS_TEXT_MAP[text] || text;
                    result.source = 'Pima GIS Boundaries2 API';
                    result.confidence = 'HIGH';
                } else {
                    result.jurisdiction = detectPimaCityFallback(lat, lng);
                    result.source = 'Bounding box fallback (both APIs empty)';
                    result.confidence = 'LOW';
                    result.alerts.push({ severity: 'WARNING', message: 'Both Pima GIS APIs returned empty. Jurisdiction from bounding box — VERIFY manually.', action: 'Check gis.pima.gov/maps/landbase/parsrch.htm' });
                }
                if (subAttrs?.SUB_NAME?.trim()) result.subdivision = subAttrs.SUB_NAME.trim();
                if (b2Attrs?.ZONING?.trim()) result.zoning = b2Attrs.ZONING.trim();
            } catch (err) {
                console.warn('[Jurisdiction] Pima API error:', err.message);
                result.jurisdiction = detectPimaCityFallback(lat, lng);
                result.source = 'Bounding box fallback (API error: ' + err.message + ')';
                result.confidence = 'LOW';
                result.alerts.push({ severity: 'WARNING', message: 'Pima GIS API failed. Using bounding box — VERIFY manually.', action: 'Check gis.pima.gov/maps/landbase/parsrch.htm' });
            }
        }
        else if (county === 'Pinal') {
            result.jurisdiction = 'Pinal County';
            result.source = 'Default (most Pinal pool builds are unincorporated)';
            result.confidence = 'MEDIUM';
            result.alerts.push({ severity: 'INFO', message: 'No Pinal GIS jurisdiction API. Verify if near Casa Grande or Coolidge.' });
        }
        else if (county === 'Cochise') {
            const city = detectCochiseCity(lat, lng);
            result.jurisdiction = city || 'Cochise County';
            result.source = 'Bounding box (no Cochise GIS API)';
            result.confidence = city ? 'MEDIUM' : 'HIGH';
            if (city) result.alerts.push({
                severity: 'WARNING',
                message: `Detected ${city} by bounding box — verify city limits.`,
                action: city === 'Sierra Vista' ? 'Call (520) 458-3315' : city === 'Benson' ? 'Call (520) 720-6328' : 'Call Cochise County (520) 432-9200'
            });
        }
        else if (county === 'Santa Cruz') {
            const city = detectSantaCruzCity(lat, lng);
            result.jurisdiction = city || 'Santa Cruz County';
            result.source = 'Bounding box (no Santa Cruz parcel API)';
            result.confidence = city ? 'MEDIUM' : 'HIGH';
        }

        result.alerts.push(...getJurisdictionAlerts(result.jurisdiction, result.subdivision));
        return result;
    }

    // =========================================================================
    // JURISDICTION-SPECIFIC ALERTS
    // =========================================================================
    function getJurisdictionAlerts(jurisdiction, subdivision) {
        const alerts = [];

        if (jurisdiction === 'Oro Valley') {
            alerts.push({ severity: 'CRITICAL', field: 'autoCloser', message: 'AUTO-CLOSER required on ALL exterior doors — UNIQUE to OV', costEstimate: '$200-$800', competitorMiss: true });
            alerts.push({ severity: 'CRITICAL', field: 'autoSlider', message: 'AUTO-SLIDER required on ALL sliding glass doors — UNIQUE to OV', costEstimate: '$150-$400/door', competitorMiss: true });
            alerts.push({ severity: 'WARNING', field: 'windowFilm', message: 'Window film required (spec sheet needed)', costEstimate: '$200-$600', competitorMiss: true });
            if (subdivision) {
                const sb = getOroValleySubdivisionSetback(subdivision);
                if (!sb.matched) {
                    alerts.push({ severity: 'CRITICAL', field: 'subdivisionSetback', message: `Subdivision "${subdivision}" not in DB — CALL OV (520) 229-4800`, competitorMiss: true });
                } else {
                    alerts.push({ severity: 'INFO', field: 'subdivisionSetback', message: `${subdivision}: Side=${sb.side}, Rear=${sb.rear}` });
                }
            } else {
                alerts.push({ severity: 'WARNING', field: 'subdivisionSetback', message: "OV subdivision not detected — setback varies 5' to 20'. Call (520) 229-4800.", competitorMiss: true });
            }
        }

        if (jurisdiction === 'Tucson') {
            alerts.push({ severity: 'WARNING', field: 'setback', message: 'Tucson measures 20" from WATERLINE (not property line)', competitorMiss: true });
            alerts.push({ severity: 'WARNING', field: 'windowFilm', message: 'Window film required (spec sheet needed)', costEstimate: '$200-$600', competitorMiss: true });
        }

        if (jurisdiction === 'Sahuarita') {
            alerts.push({ severity: 'INFO', field: 'barrierElectric', message: 'Barrier CANNOT serve as electric cover (unique Sahuarita restriction)', competitorMiss: true });
            alerts.push({ severity: 'INFO', field: 'windowLatch', message: 'Window latch 54" above finished floor (highest in service area)' });
        }

        if (jurisdiction === 'Sierra Vista') {
            alerts.push({ severity: 'WARNING', field: 'enclosureHeight', message: "ISPSC requires 48\" but ARS 36-1681 requires 5' — BUILD TO 5'", competitorMiss: true });
            alerts.push({ severity: 'INFO', field: 'buildingCode', message: 'Sierra Vista uses 2018 ISPSC directly — different code base from Pima jurisdictions' });
            alerts.push({ severity: 'INFO', field: 'dischargePermit', message: 'Pool water discharge permit required through Public Works (not Building Dept). Applies when draining pool for maintenance, repairs, or replaster. Note: cartridge filter systems do not backwash, but full pool drains still require this permit.', competitorMiss: true });
        }

        if (jurisdiction === 'Benson') {
            alerts.push({ severity: 'INFO', field: 'buildingCode', message: 'Benson uses 2015 ISPSC + 2014 NEC — different code cycle from Sierra Vista (2018) and Cochise County (2015 IRC)' });
            alerts.push({ severity: 'INFO', field: 'setback', message: "48\" (4') from rear and side property lines — confirmed from field build" });
        }

        if (jurisdiction === 'Cochise County') {
            alerts.push({ severity: 'CRITICAL', field: 'setback', message: "Cochise County setback UNVERIFIED — varies by zoning district (34 districts). Call (520) 432-9240 to confirm for specific parcel.", competitorMiss: true });
        }

        if (jurisdiction === 'Pinal County') {
            alerts.push({ severity: 'INFO', field: 'doorAlarms', message: 'Door alarms are ALTERNATIVE to barrier (not required alongside)' });
        }

        if (jurisdiction === 'Santa Cruz County') {
            alerts.push({ severity: 'WARNING', field: 'frontSetback', message: "Front setback 15' — variance required (rarely granted)" });
        }

        return alerts;
    }

    // =========================================================================
    // ORO VALLEY SUBDIVISION SETBACK DATABASE
    // =========================================================================
    const OV_SUBDIVISION_SETBACKS = {
        'SUN CITY ORO VALLEY': { side: "5'", rear: "5'" },
        'SUN CITY': { side: "5'", rear: "5'" },
        'LA CANADA HILLS': { side: "5'", rear: "5'" },
        'STEAM PUMP VILLAGE': { side: "5'", rear: "5'" },
        'CATALINA SHADOWS': { side: "8'", rear: "5'" },
        'RANCHO VISTOSO': { side: "10'", rear: "5'" },
        'COUNTRYSIDE': { side: "10'", rear: "5'" },
        'LA CHOLLA HILLS': { side: "10'", rear: "5'" },
        'ORO VALLEY COUNTRY CLUB': { side: "10'", rear: "5'" },
        'OV COUNTRY CLUB': { side: "10'", rear: "5'" },
        'PUSCH RIDGE VISTAS': { side: "10'", rear: "5'" },
        'CANADA DEL ORO': { side: "10'", rear: "5'" },
        'WESTWARD LOOK': { side: "10'", rear: "5'" },
        'MOUNTAIN VISTAS': { side: "10'", rear: "5'" },
        'VILLAGE AT ORO VALLEY': { side: "10'", rear: "5'" },
        'CAMPO BELLO': { side: "10'", rear: "5'" },
        'SHADOW MOUNTAIN ESTATES': { side: "10'", rear: "5'" },
        'LA RESERVE': { side: "15'", rear: "5'" },
        'ARROYO GRANDE': { side: "15'", rear: "5'" },
        'STONE CANYON': { side: "20'", rear: "5'" }
    };

    function getOroValleySubdivisionSetback(subdivisionName) {
        if (!subdivisionName) return { side: 'VERIFY', rear: "5'", matched: false, notes: 'No subdivision name' };
        const upper = subdivisionName.toUpperCase().trim();
        if (OV_SUBDIVISION_SETBACKS[upper]) return { ...OV_SUBDIVISION_SETBACKS[upper], matched: true, matchedName: upper };
        for (const [known, setback] of Object.entries(OV_SUBDIVISION_SETBACKS)) {
            if (upper.includes(known) || known.includes(upper)) return { ...setback, matched: true, matchedName: known, fuzzy: true };
        }
        return { side: 'VERIFY', rear: "5'", matched: false, notes: `"${subdivisionName}" not in DB. Call OV (520) 229-4800` };
    }

    // =========================================================================
    // FULL JURISDICTIONS REQUIREMENTS — 12 JURISDICTIONS
    // =========================================================================
    const JURISDICTIONS = {
        'Pima County': {
            county: 'Pima', name: 'Pima County (Unincorporated)',
            setback: "4' PL to Water", enclosure: "4' (48\")",
            barriers: "4' W/I, SCSL, Door Alarms", equipment: 'None',
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: null,
            doorAlarms: true, barrierAsElectricCover: true,
            code: '2018 ISPSC Ch.3', phone: null
        },
        'Tucson': {
            county: 'Pima', name: 'City of Tucson',
            setback: '20" min from WATERLINE', enclosure: "5'",
            barriers: "5' W/I, SCSL, Door Alarms", equipment: 'None',
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: true, windowLatch: null,
            doorAlarms: true, barrierAsElectricCover: true,
            code: 'ARS 36-1681 + local', phone: null
        },
        'Marana': {
            county: 'Pima', name: 'Town of Marana',
            setback: "Per subdivision (Continental Ranch: 5')", enclosure: "5'",
            barriers: "5' W/I, SCSL, Door Alarms", equipment: "4' from common wall",
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: null,
            doorAlarms: true, barrierAsElectricCover: true,
            code: 'ARS 36-1681 + local', phone: null
        },
        'Oro Valley': {
            county: 'Pima', name: 'Town of Oro Valley',
            setback: "VARIES BY SUBDIVISION (5'-20' side, 5' rear)", enclosure: "5'",
            barriers: "5' W/I, SCSL (NO door alarms)", equipment: "4' from enclosure OR 4'H screen",
            gateLatch: '54"', autoCloser: true, autoSlider: true,
            windowFilm: true, windowLatch: '42"',
            doorAlarms: false, barrierAsElectricCover: true,
            portableSpa: "Max 8' any direction",
            code: 'ARS 36-1681 + OV local', phone: '(520) 229-4800'
        },
        'Sahuarita': {
            county: 'Pima', name: 'Town of Sahuarita',
            setback: "5'", enclosure: "5'",
            barriers: "5' W/I, SCSL, Door Alarms",
            equipment: "Heater 4' from PL; Pump/Filter 4' from common wall",
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: '54"',
            doorAlarms: true, barrierAsElectricCover: false,
            code: 'ARS 36-1681 + local', phone: null
        },
        'Pinal County': {
            county: 'Pinal', name: 'Pinal County (Unincorporated)',
            setback: "4' PL to Water, 30\" around pool", enclosure: "3' to house, 5' perimeter",
            barriers: "5' W/I, SCSL, OR Door Alarms (alternative)",
            equipment: 'None',
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: 'Case by case', windowLatch: null,
            doorAlarms: 'Alternative to barrier', barrierAsElectricCover: true,
            code: '2006 Fire Code', phone: null
        },
        'Santa Cruz County': {
            county: 'Santa Cruz', name: 'Santa Cruz County (Unincorporated)',
            setback: "R1-R5: 7.5' Side & Rear, 15' Front (variance only)", enclosure: "5'",
            barriers: "5' W/I, SCSL, Solar Blanket", equipment: 'None',
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: null,
            doorAlarms: false, barrierAsElectricCover: true,
            code: 'ARS 36-1681', phone: null
        },
        'Nogales': {
            county: 'Santa Cruz', name: 'City of Nogales',
            setback: "3'", enclosure: "4'",
            barriers: "4' W/I, SCSL, Solar Blanket", equipment: 'None',
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: null,
            doorAlarms: false, barrierAsElectricCover: true,
            code: 'ARS 36-1681', phone: null
        },
        'Cochise County': {
            county: 'Cochise', name: 'Cochise County (Unincorporated)',
            setback: "UNVERIFIED — varies by zoning district. Call (520) 432-9240",
            enclosure: "5' (60\" per local amendment to ISPSC 305.2.1)",
            barriers: "5' W/I, SCSL, Doors, Chain Link, Solar Blanket",
            equipment: "Exhaust 4' from PL",
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: null,
            doorAlarms: true, barrierAsElectricCover: true,
            code: '2015 IRC/IBC + local amendments', phone: '(520) 432-9240',
            verified: false,
            verifyNote: 'Setback varies by zoning district (34 districts). Previous 7\' figure unconfirmed. Confirm per parcel.'
        },
        'Sierra Vista': {
            county: 'Cochise', name: 'City of Sierra Vista',
            setback: "3' (0' if abuts alley/wash)", enclosure: "48\" ISPSC / USE 5' per ARS",
            barriers: "48\" min, no 4\" sphere, SCSL gate",
            equipment: 'Standard code + NEC clearances',
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: null,
            windowAlarm: true, windowAlarmNote: 'If sill < 48"',
            doorAlarms: true, doorAlarmNote: 'UL 2017 per ISPSC 305.4',
            barrierAsElectricCover: true,
            dischargePermit: 'Pool water discharge permit through Public Works. Applies when draining pool for maintenance, repairs, or replaster. Cartridge filters do not backwash, but full pool drains still require this permit.',
            spaFee: '$50 flat fee',
            code: '2018 ISPSC (Resolution 2023-043)', phone: '(520) 458-3315',
            permits: 'CitizenServe online'
        },
        'Benson': {
            county: 'Cochise', name: 'City of Benson',
            setback: "48\" (4') from rear and side property lines",
            enclosure: "5' per ARS 36-1681",
            barriers: "Per 2015 ISPSC + ARS 36-1681",
            equipment: 'Standard code + NEC clearances',
            gateLatch: '54"', autoCloser: false, autoSlider: false,
            windowFilm: false, windowLatch: null,
            doorAlarms: true, barrierAsElectricCover: true,
            code: '2015 ISPSC + 2014 NEC', phone: '(520) 720-6328',
            verified: true,
            verifyNote: 'Setback confirmed from Omni field build.'
        }
    };

    function lookupJurisdiction(jurisdictionKey) {
        const reqs = JURISDICTIONS[jurisdictionKey];
        if (!reqs) return { found: false, key: jurisdictionKey, note: 'Not in requirements database' };
        return { found: true, key: jurisdictionKey, requirements: reqs };
    }

    // =========================================================================
    // UI UPDATE
    // =========================================================================
    function updateUI(result) {
        const el = (id) => document.getElementById(id);
        const badge = el('jurisdiction-badge') || el('jurisdictionResult');
        if (badge) {
            const colors = { HIGH: '#22c55e', MEDIUM: '#eab308', LOW: '#ef4444', NONE: '#6b7280' };
            badge.innerHTML = `<span style="color:${colors[result.confidence]};font-weight:bold;">${result.jurisdiction}</span>` +
                `<span style="font-size:0.8em;color:#888;"> (${result.confidence} — ${result.source})</span>`;
        }
        const subEl = el('subdivision-result') || el('subdivisionResult');
        if (subEl) subEl.textContent = result.subdivision || 'N/A';
        const zoneEl = el('zoning-result') || el('zoningResult');
        if (zoneEl) zoneEl.textContent = result.zoning || 'N/A';
        const alertsEl = el('jurisdiction-alerts') || el('jurisdictionAlerts');
        if (alertsEl && result.alerts.length > 0) {
            const icons = { CRITICAL: '🔴', WARNING: '🟡', INFO: '🔵' };
            alertsEl.innerHTML = result.alerts.map(a =>
                `<div style="padding:4px 8px;margin:2px 0;background:${a.severity === 'CRITICAL' ? '#fef2f2' : a.severity === 'WARNING' ? '#fefce8' : '#eff6ff'};border-radius:4px;font-size:0.9em;">` +
                `${icons[a.severity] || ''} <strong>${a.field || ''}</strong> ${a.message}` +
                `${a.action ? '<br><em style="color:#666;">' + a.action + '</em>' : ''}` +
                `${a.costEstimate ? '<br><span style="color:#059669;">Est: ' + a.costEstimate + '</span>' : ''}</div>`
            ).join('');
        }
    }

    // =========================================================================
    // STORE — localStorage (omni-intake-v1)
    // =========================================================================
    function store(result) {
        try {
            const existing = JSON.parse(localStorage.getItem('omni-intake-v1') || '{}');
            existing.jurisdiction = {
                county: result.county, jurisdiction: result.jurisdiction,
                jurisdictionCode: result.jurisdictionCode, subdivision: result.subdivision,
                zoning: result.zoning, source: result.source, confidence: result.confidence,
                alerts: result.alerts, timestamp: new Date().toISOString()
            };
            localStorage.setItem('omni-intake-v1', JSON.stringify(existing));
            console.log('[Jurisdiction] Stored:', result.jurisdiction, result.subdivision);
        } catch (e) { console.warn('[Jurisdiction] Store error:', e.message); }
    }

    return {
        detect, detectCounty, lookupJurisdiction,
        getOroValleySubdivisionSetback, updateUI, store,
        JURISDICTIONS, OV_SUBDIVISION_SETBACKS
    };
})();
