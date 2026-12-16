#!/bin/bash
# Test CAPTCHA-heavy sites on Stigmergy Browser
# Run from inside the server (localhost:3000)

TOKEN="7e2f60e94627aee2277e87b103e429cb629d6508b6624b4e"
BASE="http://localhost:3000"
RESULTS_DIR="/tmp/captcha-test-results"
mkdir -p "$RESULTS_DIR"

test_site() {
  local num="$1"
  local url="$2"
  local name="$3"
  local outfile="$RESULTS_DIR/site_${num}.txt"
  
  echo "=== Testing site $num: $name ==="
  echo "URL: $url"
  
  # Navigate
  nav_result=$(curl -s -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"url\":\"$url\"}" \
    "$BASE/navigate" --max-time 30 2>&1)
  echo "NAV: $nav_result"
  
  # Wait for page load
  sleep 3
  
  # Get page title and URL
  health=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/health" --max-time 10 2>&1)
  echo "HEALTH: $health"
  
  # Get page text and search for CAPTCHA indicators
  text=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/text" --max-time 15 2>&1)
  echo "TEXT_LENGTH: ${#text}"
  
  # Check for CAPTCHA keywords
  captcha_hits=$(echo "$text" | grep -i -o "captcha\|recaptcha\|hcaptcha\|turnstile\|robot\|verify you\|challenge\|blocked\|access denied\|cloudflare\|security check\|bot detection\|please wait\|checking your browser\|human verification\|just a moment" | sort | uniq -c | sort -rn)
  echo "CAPTCHA_KEYWORDS: $captcha_hits"
  
  # Get accessibility tree (look for iframes, captcha elements)
  a11y=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/accessibility" --max-time 15 2>&1)
  captcha_a11y=$(echo "$a11y" | grep -i "captcha\|recaptcha\|hcaptcha\|turnstile\|challenge\|iframe" | head -20)
  echo "A11Y_CAPTCHA: $captcha_a11y"
  
  # Get HTML to check for captcha iframes/scripts
  html=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE/html" --max-time 15 2>&1)
  html_captcha=$(echo "$html" | grep -i -o 'recaptcha\|hcaptcha\|turnstile\|captcha\|challenge-platform\|cf-challenge\|g-recaptcha\|h-captcha\|data-sitekey="[^"]*"' | sort | uniq -c | sort -rn)
  echo "HTML_CAPTCHA: $html_captcha"
  
  # Get sitekeys if present
  sitekeys=$(echo "$html" | grep -oP 'data-sitekey="[^"]*"' | head -5)
  echo "SITEKEYS: $sitekeys"
  
  # Save screenshot
  curl -s -H "Authorization: Bearer $TOKEN" "$BASE/screenshot" --max-time 15 -o "$RESULTS_DIR/screenshot_${num}.png" 2>&1
  echo "SCREENSHOT: saved to screenshot_${num}.png ($(stat -c%s "$RESULTS_DIR/screenshot_${num}.png" 2>/dev/null || echo 0) bytes)"
  
  # Save all data
  {
    echo "SITE: $num - $name"
    echo "URL: $url"
    echo "NAV: $nav_result"
    echo "HEALTH: $health"
    echo "TEXT_LENGTH: ${#text}"
    echo "CAPTCHA_KEYWORDS: $captcha_hits"
    echo "A11Y_CAPTCHA: $captcha_a11y"
    echo "HTML_CAPTCHA: $html_captcha"
    echo "SITEKEYS: $sitekeys"
    echo "FIRST_500_CHARS_TEXT: ${text:0:500}"
  } > "$outfile"
  
  echo "--- Done with site $num ---"
  echo ""
}

# Test all 13 sites
test_site 1 "https://www.login.gov" "Login.gov"
test_site 2 "https://permits.usgs.gov" "USGS Permits"
test_site 3 "https://www.sam.gov" "SAM.gov"
test_site 4 "https://efts.sec.gov/LATEST/search-index?q=tesla" "SEC EDGAR"
test_site 5 "https://www.medicare.gov" "Medicare"
test_site 6 "https://npiregistry.cms.hhs.gov/" "NPI Registry"
test_site 7 "https://www.census.gov/data.html" "Census Data"
test_site 8 "https://www.mychart.com" "MyChart"
test_site 9 "https://www.zocdoc.com" "Zocdoc"
test_site 10 "https://www.goodrx.com" "GoodRx"
test_site 11 "https://www.google.com/recaptcha/api2/demo" "reCAPTCHA v2 Demo"
test_site 12 "https://accounts.hcaptcha.com/demo" "hCaptcha Demo"
test_site 13 "https://nowsecure.nl" "NowSecure Bot Test"

echo "=== ALL TESTS COMPLETE ==="
echo "Results in $RESULTS_DIR"
ls -la "$RESULTS_DIR"
