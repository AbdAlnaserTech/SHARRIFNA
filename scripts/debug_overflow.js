const { execFile } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

// We can run a small script inside edge by evaluating or running a script in page.
// Or we can fetch the HTML and examine min-width or overflow classes.
console.log('Inspecting page for overflow elements...');
