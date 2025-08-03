import axios from 'axios';

// Test direct de l'API Hostaway avec vos nouvelles credentials
const CLIENT_ID = '64088';
const CLIENT_SECRET = 'f87a3aafe680464126ae058031bcab4f37cea07ee10b0a33534abd87e6e79880';
const BASE_URL = 'https://api.hostaway.com/v1';

async function testHostawayAuth() {
  console.log('🔐 Test d\'authentification Hostaway...');
  console.log('📋 Credentials:', {
    client_id: CLIENT_ID,
    client_secret_length: CLIENT_SECRET.length,
    base_url: BASE_URL
  });

  // Test 1: Body parameters (comme dans leur doc)
  console.log('\n🔄 Test 1: Body parameters...');
  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);
    params.append('scope', 'general');
    
    const bodyString = params.toString();
    console.log('📤 Request body:', bodyString.replace(/client_secret=[^&]+/, 'client_secret=***MASKED***'));
    
    const response1 = await axios.post(
      `${BASE_URL}/accessTokens`,
      bodyString,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000
      }
    );
    
    console.log('✅ Body auth SUCCESS!');
    console.log('📥 Response:', {
      status: response1.status,
      data: response1.data
    });
    return response1.data;
    
  } catch (error: any) {
    console.log('❌ Body auth FAILED');
    console.log('📥 Error response:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
  }

  // Test 2: HTTP Basic Auth
  console.log('\n🔄 Test 2: HTTP Basic Auth...');
  try {
    const credentials = `${CLIENT_ID}:${CLIENT_SECRET}`;
    const basicAuth = Buffer.from(credentials).toString('base64');
    
    console.log('📤 Basic auth header length:', basicAuth.length);
    
    const response2 = await axios.post(
      `${BASE_URL}/accessTokens`,
      'grant_type=client_credentials&scope=general',
      {
        headers: {
          'Authorization': `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000
      }
    );
    
    console.log('✅ Basic auth SUCCESS!');
    console.log('📥 Response:', {
      status: response2.status,
      data: response2.data
    });
    return response2.data;
    
  } catch (error: any) {
    console.log('❌ Basic auth FAILED');
    console.log('📥 Error response:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
  }

  // Test 3: Raw curl equivalent
  console.log('\n🔄 Test 3: Raw request (exact curl equivalent)...');
  try {
    const rawBody = `grant_type=client_credentials&client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}&scope=general`;
    
    const response3 = await axios({
      method: 'POST',
      url: `${BASE_URL}/accessTokens`,
      data: rawBody,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cache-Control': 'no-cache',
        'User-Agent': 'axios/1.0.0'
      },
      timeout: 10000
    });
    
    console.log('✅ Raw request SUCCESS!');
    console.log('📥 Response:', {
      status: response3.status,
      data: response3.data
    });
    return response3.data;
    
  } catch (error: any) {
    console.log('❌ Raw request FAILED');
    console.log('📥 Error response:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
      headers: error.response?.headers
    });
  }

  throw new Error('Toutes les méthodes d\'authentification ont échoué');
}

// Test avec gestion d'erreur complète
testHostawayAuth()
  .then((token) => {
    console.log('\n🎉 SUCCÈS! Token obtenu:', {
      token_type: token.token_type,
      expires_in: token.expires_in,
      access_token_preview: token.access_token?.substring(0, 50) + '...'
    });
  })
  .catch((error) => {
    console.error('\n💥 ÉCHEC TOTAL:', error.message);
    process.exit(1);
  });