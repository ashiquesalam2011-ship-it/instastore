const { exec } = require('child_process');

exec('git add . && git commit -m "fix type errors for vercel build" && git push', (error, stdout, stderr) => {
  if (error) {
    console.error(`exec error: ${error}`);
    return;
  }
  console.log(`stdout: ${stdout}`);
  console.error(`stderr: ${stderr}`);
});
