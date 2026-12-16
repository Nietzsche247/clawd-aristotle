#!/usr/bin/env bash
set +e
check() {
  name="$1"; shift
  out="$("$@" 2>&1)"; rc=$?
  first="$(printf '%s\n' "$out" | sed '/^[[:space:]]*$/d' | head -1)"
  printf '%-12s rc=%-3s %s\n' "$name" "$rc" "$first"
}
check nmap nmap --version
check nuclei nuclei -version
check nikto nikto -Version
check sqlmap sqlmap --version
check ffuf ffuf -V
check gobuster gobuster version
check amass amass -version
check httpx httpx -version
check subfinder subfinder -version
check whatweb whatweb --version
check wpscan wpscan --version
check curl curl --version
check wget wget --version
check dig dig -v
check whois whois --version
check traceroute traceroute --version
