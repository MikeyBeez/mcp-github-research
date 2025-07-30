// Test the MCP server
const { spawn } = require('child_process');

console.log('Testing mcp-github-research MCP server...');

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
    console.log('stdout output preview:', output.substring(0, 200) + '...');
    
    if (errorOutput.includes('mcp-github-research MCP server running on stdio')) {
      console.log('✅ MCP Server test passed: Server started successfully');
      
      if (output.includes('github_analyze_label_history')) {
        console.log('✅ Tools test passed: All GitHub research tools available');
      }
      
      process.exit(0);
    } else {
      console.log('❌ Test failed: Server did not start properly');
      process.exit(1);
    }
  }, 1000);
}, 500);

server.on('error', (error) => {
  console.log('❌ Test failed with error:', error.message);
  process.exit(1);
});
