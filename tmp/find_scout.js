const {execSync} = require('child_process');
try { console.log(execSync('dir C:\\Users\\Aaron\\clawd-scout', {encoding:'utf8'})) } catch(e) { console.log('no clawd-scout') }
try { console.log(execSync('dir C:\\Users\\Aaron\\.clawdbot-scout', {encoding:'utf8'})) } catch(e) { console.log('no .clawdbot-scout') }
try { console.log(execSync('dir C:\\clawd-scout', {encoding:'utf8'})) } catch(e) { console.log('no C:\\clawd-scout') }
