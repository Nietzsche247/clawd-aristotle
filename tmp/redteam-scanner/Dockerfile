FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8

RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl wget unzip jq git \
      nmap nikto sqlmap ffuf gobuster whatweb \
      dnsutils whois traceroute \
      ruby ruby-dev build-essential libcurl4-openssl-dev libxml2-dev libxslt1-dev zlib1g-dev libyaml-dev \
    && gem install wpscan --no-document \
    && apt-get purge -y --auto-remove ruby-dev build-essential libcurl4-openssl-dev libxml2-dev libxslt1-dev zlib1g-dev libyaml-dev \
    && rm -rf /var/lib/apt/lists/* /root/.cache /tmp/*

ARG NUCLEI_VERSION=3.11.1
ARG HTTPX_VERSION=1.12.0
ARG SUBFINDER_VERSION=2.17.0
ARG AMASS_VERSION=5.1.3
RUN set -eux; \
    curl -fsSL -o /tmp/nuclei.zip "https://github.com/projectdiscovery/nuclei/releases/download/v${NUCLEI_VERSION}/nuclei_${NUCLEI_VERSION}_linux_amd64.zip"; \
    unzip -q /tmp/nuclei.zip -d /tmp/nuclei; install -m 0755 /tmp/nuclei/nuclei /usr/local/bin/nuclei; \
    curl -fsSL -o /tmp/httpx.zip "https://github.com/projectdiscovery/httpx/releases/download/v${HTTPX_VERSION}/httpx_${HTTPX_VERSION}_linux_amd64.zip"; \
    unzip -q /tmp/httpx.zip -d /tmp/httpx; install -m 0755 /tmp/httpx/httpx /usr/local/bin/httpx; \
    curl -fsSL -o /tmp/subfinder.zip "https://github.com/projectdiscovery/subfinder/releases/download/v${SUBFINDER_VERSION}/subfinder_${SUBFINDER_VERSION}_linux_amd64.zip"; \
    unzip -q /tmp/subfinder.zip -d /tmp/subfinder; install -m 0755 /tmp/subfinder/subfinder /usr/local/bin/subfinder; \
    curl -fsSL -o /tmp/amass.tar.gz "https://github.com/owasp-amass/amass/releases/download/v${AMASS_VERSION}/amass_linux_amd64.tar.gz"; \
    mkdir -p /tmp/amass && tar -xzf /tmp/amass.tar.gz -C /tmp/amass; install -m 0755 "$(find /tmp/amass -type f -name amass | head -1)" /usr/local/bin/amass; \
    rm -rf /tmp/*

COPY scan.sh /opt/scan.sh
RUN chmod 0755 /opt/scan.sh && mkdir -p /data/scans

VOLUME ["/data"]
WORKDIR /data
CMD ["sleep", "infinity"]
