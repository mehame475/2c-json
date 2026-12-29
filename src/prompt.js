const readline = require('node:readline');
const { Writable } = require('node:stream');

function promptPassword(query) {
  return new Promise((resolve) => {
    let muted = false;
    const mutableStdout = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) process.stdout.write(chunk, encoding);
        callback();
      },
    });

    const rl = readline.createInterface({
      input: process.stdin,
      output: mutableStdout,
      terminal: true,
    });

    rl.question(query, (answer) => {
      rl.close();
      console.log(); // Move to next line after Enter
      resolve(answer);
    });

    muted = true; // Hide subsequent keystrokes
  });
}

module.exports = {
  promptPassword,
};
