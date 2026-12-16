# Apollo Google OAuth Setup — Browser Prompt for Aaron
**Date:** 2026-10-28

## What Apollo needs
Gmail Send-As / Google Chat file attachment delivery requires user OAuth (not just the service account).
Apollo built the entire OAuth flow, tested it synthetically, but needs one admin action: creating the OAuth Web Client in Google Cloud Console.

## Browser Agent Prompt (paste this)

---

**Set up a Google OAuth Web Client for the Hermes/Apollo agent on project hermes-omni247. Do every step in order. Do NOT stop between steps.**

**STEP 1: Confirm project**
Go to https://console.cloud.google.com/home/dashboard?project=528468520607
Confirm this is project "hermes-omni247". Note the project name and number.

**STEP 2: Check Chat API is enabled**
Go to https://console.cloud.google.com/apis/library/chat.googleapis.com?project=528468520607
If Chat API is not enabled, enable it.

**STEP 3: Set up OAuth consent/branding**
Go to https://console.cloud.google.com/auth/branding?project=528468520607
- App name: Hermes
- Support email: aaron@omnipoolbuilders.com
- Developer contact: aaron@omnipoolbuilders.com
- Save if changes needed

**STEP 4: Set audience**
Go to https://console.cloud.google.com/auth/audience?project=528468520607
- If this is a Google Workspace org, choose Internal
- If not, choose External and add michael@omnipoolbuilders.com as a test user
- Save

**STEP 5: Set scopes/data access**
Go to https://console.cloud.google.com/auth/scopes?project=528468520607
Add these scopes ONLY:
- https://www.googleapis.com/auth/chat.messages.create
- openid
- email
Do NOT add Drive, Gmail, Calendar, or any other scopes. Save.

**STEP 6: Create the OAuth Web Client**
Go to https://console.cloud.google.com/auth/clients?project=528468520607
Click "Create Client" or "+ Create OAuth client ID"
- Application type: Web application
- Name: hermes-user-oauth
- Authorized redirect URIs: add exactly: https://omni247.tail2ccb03.ts.net/google-user-oauth/callback
- Do NOT add any Authorized JavaScript origins
- Click Create
- Download the JSON file (it will be named something like client_secret_*.json)
- Save it somewhere you can access it

**STEP 7: Report**
Tell me:
- The Client ID (looks like: 123456789-abc.apps.googleusercontent.com)
- Whether the JSON was downloaded
- Any errors you encountered

Do NOT paste the client secret in chat. The JSON file needs to be securely transferred to OMNI247.

---

## After browser agent completes
1. Aaron transfers the downloaded JSON to OMNI247 (I can do this via SSH if Aaron puts it in C:\anitw\)
2. I place it at C:\Users\info\.clawdbot\credentials\google-user-oauth\client.json on OMNI247
3. Apollo runs the consent flow and sends Michael a consent link
4. Michael approves on his phone
5. Apollo activates the connector and delivers the PDF
