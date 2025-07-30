// Basic test to verify the MCP server works
const { spawn } = require('child_process');

console.log('Testing mcp-github-research...');

// Test if the server starts without errors
const server = spawn('node', ['src/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

let output = '';
let errorOutput = '';

server.stdout.on('data', (data) => {
  output += data.toString();
});

server.stderr.on('data', (data) => {
  errorOutput += data.toString();
});

// Send a test request
setTimeout(() => {
  const listToolsRequest = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/list'
  }) + '\n';
  
  server.stdin.write(listToolsRequest);
  
  setTimeout(() => {
    server.kill();
    
    console.log('stderr output:', errorOutput);
    
    if (errorOutput.includes('mcp-github-research MCP server running on stdio')) {
      console.log('✅ Test passed: Server started successfully');
      process.exit(0);
    } else {
      console.log('❌ Test failed: Server did not start properly');
      console.log('stdout:', output);
      process.exit(1);
    }
  }, 1000);
}, 500);

server.on('error', (error) => {
  console.log('❌ Test failed with error:', error.message);
  process.exit(1);
});
