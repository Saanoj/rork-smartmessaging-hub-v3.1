import axios from 'axios';

/**
 * Test script for the new Hostaway credentials
 * Tests both HTTP Basic Auth and Body Auth methods
 */
async function testNewCredentials() {
  console.log('🔍 Testing new Hostaway credentials...\n');

  const accountId = '64088';
  const apiKey = 'f87a3aafe680464126ae058031bcab4f37cea07ee10b0a33534abd87e6e79880';

  console.log('📋 Credentials:');
  console.log(`   Account ID: ${accountId}`);
  console.log(`   API Key: ${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 8)}`);
  console.log(`   API Key Length: ${apiKey.length} characters\n`);

  // Method 1: HTTP Basic Authentication (RFC 6749 recommended)
  console.log('🔍 Method 1: HTTP Basic Authentication');
  try {
    const credentials = `${accountId}:${apiKey}`;
    const basicAuth = Buffer.from(credentials).toString('base64');
    
    console.log('📤 Sending Basic Auth request...');
    console.log(`   Authorization: Basic ${basicAuth.substring(0, 20)}...`);
    
    const response1 = await axios.post(
      'https://api.hostaway.com/v1/accessTokens',
      'grant_type=client_credentials&scope=general',
      {
        headers: {
          'Authorization': `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000,
      }
    );

    console.log('✅ HTTP Basic Auth SUCCESS!');
    console.log(`   Token Type: ${response1.data.token_type}`);
    console.log(`   Expires In: ${response1.data.expires_in} seconds`);
    console.log(`   Access Token: ${response1.data.access_token.substring(0, 20)}...\n`);
    
    // Test API call with the token
    console.log('🔍 Testing API call with Basic Auth token...');
    const apiResponse = await axios.get(
      'https://api.hostaway.com/v1/conversations',
      {
        headers: {
          'Authorization': `Bearer ${response1.data.access_token}`,
          'Cache-Control': 'no-cache',
        },
        params: { limit: 1, offset: 0 },
        timeout: 10000,
      }
    );
    
    console.log('✅ API call SUCCESS!');
    console.log(`   Status: ${apiResponse.data.status}`);
    console.log(`   Total conversations: ${apiResponse.data.count || 0}\n`);
    
    return; // Success with Basic Auth, no need to try body auth
    
  } catch (error: any) {
    console.log('❌ HTTP Basic Auth failed');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Error: ${JSON.stringify(error.response.data)}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
    console.log('');
  }

  // Method 2: Body Authentication (fallback)
  console.log('🔍 Method 2: Body Authentication (fallback)');
  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', accountId);
    params.append('client_secret', apiKey);
    params.append('scope', 'general');

    const requestBody = params.toString();
    console.log('📤 Sending Body Auth request...');
    console.log(`   Body: ${requestBody.replace(/client_secret=[^&]+/, 'client_secret=***MASKED***')}`);
    
    const response2 = await axios.post(
      'https://api.hostaway.com/v1/accessTokens',
      requestBody,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000,
      }
    );

    console.log('✅ Body Auth SUCCESS!');
    console.log(`   Token Type: ${response2.data.token_type}`);
    console.log(`   Expires In: ${response2.data.expires_in} seconds`);
    console.log(`   Access Token: ${response2.data.access_token.substring(0, 20)}...\n`);
    
    // Test API call with the token
    console.log('🔍 Testing API call with Body Auth token...');
    const apiResponse = await axios.get(
      'https://api.hostaway.com/v1/conversations',
      {
        headers: {
          'Authorization': `Bearer ${response2.data.access_token}`,
          'Cache-Control': 'no-cache',
        },
        params: { limit: 1, offset: 0 },
        timeout: 10000,
      }
    );
    
    console.log('✅ API call SUCCESS!');
    console.log(`   Status: ${apiResponse.data.status}`);
    console.log(`   Total conversations: ${apiResponse.data.count || 0}\n`);
    
  } catch (error: any) {
    console.log('❌ Body Auth also failed');
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Error: ${JSON.stringify(error.response.data)}`);
    } else {
      console.log(`   Error: ${error.message}`);
    }
    console.log('');
    
    console.log('💡 TROUBLESHOOTING SUGGESTIONS:');
    console.log('   1. Verify the Account ID is correct: 64088');
    console.log('   2. Verify the API Key is complete and correct');
    console.log('   3. Check if the API Key has expired or been revoked');
    console.log('   4. Ensure your Hostaway account has API access enabled');
    console.log('   5. Try regenerating the API Key in Hostaway Dashboard');
  }
}

// Run the test
if (require.main === module) {
  testNewCredentials().catch(console.error);
}

export { testNewCredentials };