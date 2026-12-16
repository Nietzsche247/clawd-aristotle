#!/bin/bash
set -e

TOKEN="7e2f60e94627aee2277e87b103e429cb629d6508b6624b4e"
BASE="http://localhost:3000"
AUTH="Authorization: Bearer $TOKEN"
CT="Content-Type: application/json"
AGENT="X-Agent-Id: test-harness"

OK=0
FAIL=0

test_endpoint() {
  local desc="$1"
  local expected_status="$2"
  shift 2
  local actual_status
  local body
  
  body=$(curl -s -w "\n%{http_code}" "$@" 2>/dev/null)
  actual_status=$(echo "$body" | tail -1)
  body=$(echo "$body" | sed '$d')
  
  if [ "$actual_status" = "$expected_status" ]; then
    echo "✅ $desc (HTTP $actual_status)"
    OK=$((OK + 1))
  else
    echo "❌ $desc — expected $expected_status, got $actual_status"
    echo "   Body: $(echo "$body" | head -c 200)"
    FAIL=$((FAIL + 1))
  fi
  echo "$body"
  echo "---"
}

echo "════════════════════════════════════════"
echo "  STIGMERGY BROWSER v1 — ENDPOINT TESTS"
echo "════════════════════════════════════════"
echo ""

echo "▸ 1. Auth rejection"
test_endpoint "No token → 401" "401" "$BASE/health"

echo "▸ 2. Health check"
test_endpoint "Health → 200" "200" "$BASE/health" -H "$AUTH"

echo "▸ 3. Blocked URL (private IP)"
test_endpoint "Private IP → 403" "403" -X POST "$BASE/navigate" -H "$AUTH" -H "$CT" -H "$AGENT" -d '{"url":"http://192.168.1.1"}'

echo "▸ 4. Navigate to example.com (warmup)"
test_endpoint "Navigate example.com → 200" "200" -X POST "$BASE/navigate" -H "$AUTH" -H "$CT" -H "$AGENT" -d '{"url":"https://example.com"}'

echo "▸ 5. GET /url"
test_endpoint "URL → 200" "200" "$BASE/url" -H "$AUTH"

echo "▸ 6. GET /text"
test_endpoint "Text → 200" "200" "$BASE/text" -H "$AUTH"

echo "▸ 7. GET /accessibility"
test_endpoint "Accessibility → 200" "200" "$BASE/accessibility" -H "$AUTH"

echo "▸ 8. GET /screenshot (JPEG)"
SCREENSHOT=$(curl -s -w "\n%{http_code}" -o /tmp/screenshot.jpg "$BASE/screenshot" -H "$AUTH")
SS_STATUS=$(echo "$SCREENSHOT" | tail -1)
SS_SIZE=$(stat -c%s /tmp/screenshot.jpg 2>/dev/null || echo 0)
if [ "$SS_STATUS" = "200" ] && [ "$SS_SIZE" -gt 1000 ]; then
  echo "✅ Screenshot → 200 (${SS_SIZE} bytes)"
  OK=$((OK + 1))
else
  echo "❌ Screenshot — status $SS_STATUS, size $SS_SIZE"
  FAIL=$((FAIL + 1))
fi
echo "---"

echo "▸ 9. GET /screenshot/full"
SCREENSHOT_FULL=$(curl -s -w "\n%{http_code}" -o /tmp/screenshot_full.jpg "$BASE/screenshot/full" -H "$AUTH")
SSF_STATUS=$(echo "$SCREENSHOT_FULL" | tail -1)
SSF_SIZE=$(stat -c%s /tmp/screenshot_full.jpg 2>/dev/null || echo 0)
if [ "$SSF_STATUS" = "200" ] && [ "$SSF_SIZE" -gt 1000 ]; then
  echo "✅ Full screenshot → 200 (${SSF_SIZE} bytes)"
  OK=$((OK + 1))
else
  echo "❌ Full screenshot — status $SSF_STATUS, size $SSF_SIZE"
  FAIL=$((FAIL + 1))
fi
echo "---"

echo "▸ 10. GET /content"
test_endpoint "Content → 200" "200" "$BASE/content" -H "$AUTH"

echo "▸ 11. GET /cookies"
test_endpoint "Cookies → 200" "200" "$BASE/cookies" -H "$AUTH"

echo "▸ 12. POST /scroll"
test_endpoint "Scroll → 200" "200" -X POST "$BASE/scroll" -H "$AUTH" -H "$CT" -H "$AGENT" -d '{"direction":"down","amount":300}'

echo "▸ 13. POST /type (on search — will fail on example.com, testing error handling)"
test_endpoint "Type no-selector → 400" "400" -X POST "$BASE/type" -H "$AUTH" -H "$CT" -H "$AGENT" -d '{"selector":"input[name=q]","text":"hello"}'

echo "▸ 14. POST /click (x,y)"
test_endpoint "Click x,y → 200" "200" -X POST "$BASE/click" -H "$AUTH" -H "$CT" -H "$AGENT" -d '{"x":100,"y":100}'

echo "▸ 15. POST /context/new"
test_endpoint "New context → 201" "201" -X POST "$BASE/context/new" -H "$AUTH" -H "$CT" -d '{"name":"agent-alpha"}'

echo "▸ 16. POST /context/switch"
test_endpoint "Switch context → 200" "200" -X POST "$BASE/context/switch" -H "$AUTH" -H "$CT" -d '{"name":"agent-alpha"}'

echo "▸ 17. GET /contexts"
test_endpoint "List contexts → 200" "200" "$BASE/contexts" -H "$AUTH"

echo "▸ 18. Input validation — empty URL"
test_endpoint "Empty URL → 400" "400" -X POST "$BASE/navigate" -H "$AUTH" -H "$CT" -H "$AGENT" -d '{"url":""}'

echo "▸ 19. Input validation — invalid JSON"
test_endpoint "Invalid JSON → 400" "400" -X POST "$BASE/navigate" -H "$AUTH" -H "$CT" -H "$AGENT" -d 'not-json'

echo "▸ 20. 404 for unknown endpoint"
test_endpoint "Unknown route → 404" "404" "$BASE/nonexistent" -H "$AUTH"

echo ""
echo "════════════════════════════════════════"
echo "  RESULTS: $OK passed, $FAIL failed"
echo "════════════════════════════════════════"

echo ""
echo "▸ .GOV SITE NAVIGATION TESTS"
echo "════════════════════════════════════════"

# Switch back to default context
curl -s -X POST "$BASE/context/switch" -H "$AUTH" -H "$CT" -d '{"name":"default"}' > /dev/null

GOV_SITES=("https://www.usgs.gov" "https://www.epa.gov" "https://www.fda.gov" "https://data.gov" "https://www.recreation.gov")

for site in "${GOV_SITES[@]}"; do
  echo ""
  echo "▸ Navigating to: $site"
  START=$(date +%s%N)
  RESULT=$(curl -s -X POST "$BASE/navigate" -H "$AUTH" -H "$CT" -H "$AGENT" -d "{\"url\":\"$site\",\"waitUntil\":\"domcontentloaded\",\"timeout\":30000}")
  END=$(date +%s%N)
  ELAPSED=$(( (END - START) / 1000000 ))
  
  STATUS=$(echo "$RESULT" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('status','ERR'))" 2>/dev/null || echo "ERR")
  TITLE=$(echo "$RESULT" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('title','')[:80])" 2>/dev/null || echo "")
  URL=$(echo "$RESULT" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('url',''))" 2>/dev/null || echo "")
  ERROR=$(echo "$RESULT" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('error',''))" 2>/dev/null || echo "")
  
  if [ -n "$ERROR" ]; then
    echo "  ❌ ERROR: $ERROR"
    echo "  Time: ${ELAPSED}ms"
  else
    echo "  ✅ Status: $STATUS | Title: $TITLE"
    echo "  URL: $URL"
    echo "  Time: ${ELAPSED}ms"
  fi
  
  # Get text length to verify page loaded
  TEXT_LEN=$(curl -s "$BASE/text" -H "$AUTH" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('textLength',0))" 2>/dev/null || echo 0)
  echo "  Text length: $TEXT_LEN chars"
  
  # Take screenshot
  SCREENSHOT_FILE="/tmp/gov_$(echo $site | sed 's|https://||;s|www.||;s|/||g').jpg"
  curl -s -o "$SCREENSHOT_FILE" "$BASE/screenshot" -H "$AUTH"
  SS_SIZE=$(stat -c%s "$SCREENSHOT_FILE" 2>/dev/null || echo 0)
  echo "  Screenshot: $SS_SIZE bytes"
done

echo ""
echo "▸ MEMORY USAGE AFTER ALL TESTS"
curl -s "$BASE/health" -H "$AUTH" | python3 -m json.tool
echo ""
echo "▸ DOCKER STATS"
docker stats --no-stream stigmergy-browser 2>/dev/null
