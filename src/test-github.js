// Test the GitHub research tools with real API calls
const { spawn } = require('child_process');

console.log('Testing GitHub research tools...');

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

// Test search issues functionality
setTimeout(() => {
  console.log('Testing github_search_issues...');
  
  const searchRequest = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'github_search_issues',
      arguments: {
        query: 'repo:numpy/numpy is:issue label:regression state:closed polynomial'
      }
    }
  }) + '\n';
  
  server.stdin.write(searchRequest);
  
  setTimeout(() => {
    console.log('Search test completed');
    
    // Test timeline functionality  
    console.log('Testing github_get_issue_timeline...');
    
    const timelineRequest = JSON.stringify({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: {
        name: 'github_get_issue_timeline',
        arguments: {
          owner: 'numpy',
          repo: 'numpy',
          issue_number: 22669
        }
      }
    }) + '\n';
    
    server.stdin.write(timelineRequest);
    
    setTimeout(() => {
      server.kill();
      
      console.log('Timeline test completed');
      console.log('Full output:', output);
      
      if (output.includes('Found') || output.includes('Timeline')) {
        console.log('✅ GitHub tools test passed');
        process.exit(0);
      } else {
        console.log('❌ GitHub tools test failed');
        console.log('Error output:', errorOutput);
        process.exit(1);
      }
    }, 3000);
  }, 3000);
}, 1000);

server.on('error', (error) => {
  console.log('❌ Test failed with error:', error.message);
  process.exit(1);
});
