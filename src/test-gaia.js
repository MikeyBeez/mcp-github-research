// Test GAIA Question 3 specifically
const { spawn } = require('child_process');

console.log('Testing GAIA Question 3: NumPy regression label history...');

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

// Test the specific functionality needed for GAIA Question 3
setTimeout(() => {
  console.log('Testing github_analyze_label_history for numpy polynomial regression...');
  
  const labelHistoryRequest = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'github_analyze_label_history',
      arguments: {
        owner: 'numpy',
        repo: 'numpy',
        label_name: '06 - Regression',
        state: 'closed',
        limit: 10
      }
    }
  }) + '\n';
  
  server.stdin.write(labelHistoryRequest);
  
  setTimeout(() => {
    server.kill();
    
    console.log('Test completed');
    console.log('Output:', output);
    
    if (output.includes('OLDEST ISSUE') && output.includes('Label')) {
      console.log('✅ GAIA Question 3 test passed - can analyze label history');
      
      // Extract the date from output to verify format
      const dateMatch = output.match(/Label added: (\d{2}\/\d{2}\/\d{2})/);
      if (dateMatch) {
        console.log(`✅ Date format correct: ${dateMatch[1]} (MM/DD/YY)`);
      }
      
      process.exit(0);
    } else {
      console.log('❌ GAIA Question 3 test failed');
      console.log('Error output:', errorOutput);
      process.exit(1);
    }
  }, 10000); // Give more time for API calls
}, 1000);

server.on('error', (error) => {
  console.log('❌ Test failed with error:', error.message);
  process.exit(1);
});
