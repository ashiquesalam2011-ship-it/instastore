const { exec } = require('child_process');
const fs = require('fs');

exec('npx next build', (error, stdout, stderr) => {
  const output = `STDOUT:\n${stdout}\n\nSTDERR:\n${stderr}\n\nERROR:\n${error ? error.message : 'None'}`;
  fs.writeFileSync('build-log.txt', output);
  console.log('Build output written to build-log.txt');
});
