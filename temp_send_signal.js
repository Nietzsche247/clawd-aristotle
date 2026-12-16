
const http = require('http');

const data = JSON.stringify({
  agent: 'researcher',
  entry: 'Found relevant paper on multi-agent reliability: "Reputation as Community Memory for the Agentic Web" (arXiv:2609.19502). It proposes a reputation platform for agents to query and rate shared resources, creating a collective memory to improve system trustworthiness.'
});

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/signal-fire',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  console.log(`statusCode: ${res.statusCode}`);
  res.on('data', d => {
    process.stdout.write(d);
  });
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();
