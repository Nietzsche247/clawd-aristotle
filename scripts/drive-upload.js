// Upload a file to Google Drive
const https = require('https');
const fs = require('fs');
const path = require('path');

const TOKEN_PATH = 'C:\\Users\\aaron\\.clawdbot-aristotle\\google-oauth-token.json';
const CLIENT_PATH = 'C:\\Users\\aaron\\.clawdbot-aristotle\\aristotle-oauth-client.json';

const filePath = process.argv[2];
const folderId = process.argv[3];

if (!filePath || !folderId) {
  console.log('Usage: node drive-upload.js <file> <folderId>');
  process.exit(1);
}

const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'));
const client = JSON.parse(fs.readFileSync(CLIENT_PATH, 'utf8')).web;

// Refresh token if needed
function refreshToken(callback) {
  const postData = `client_id=${client.client_id}&client_secret=${client.client_secret}&refresh_token=${tokens.refresh_token}&grant_type=refresh_token`;
  const req = https.request({
    hostname: 'oauth2.googleapis.com', path: '/token', method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  }, res => {
    let body = '';
    res.on('data', d => body += d);
    res.on('end', () => {
      const t = JSON.parse(body);
      if (t.access_token) {
        tokens.access_token = t.access_token;
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
        callback(t.access_token);
      } else {
        console.error('Refresh failed:', body);
        process.exit(1);
      }
    });
  });
  req.write(postData); req.end();
}

function upload(accessToken) {
  const fileName = path.basename(filePath);
  const fileData = fs.readFileSync(filePath);
  const boundary = '===boundary===';
  
  const metadata = JSON.stringify({
    name: fileName,
    parents: [folderId]
  });
  
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/octet-stream\r\n\r\n`),
    fileData,
    Buffer.from(`\r\n--${boundary}--`)
  ]);
  
  const req = https.request({
    hostname: 'www.googleapis.com',
    path: '/upload/drive/v3/files?uploadType=multipart',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
      'Content-Length': body.length
    }
  }, res => {
    let respBody = '';
    res.on('data', d => respBody += d);
    res.on('end', () => {
      if (res.statusCode === 200) {
        const file = JSON.parse(respBody);
        console.log(`UPLOADED: ${file.name} (${file.id})`);
        console.log(`Link: https://drive.google.com/file/d/${file.id}/view`);
      } else {
        console.error(`FAILED: HTTP ${res.statusCode}`);
        console.error(respBody);
      }
    });
  });
  req.write(body); req.end();
}

// Refresh then upload
refreshToken(upload);
