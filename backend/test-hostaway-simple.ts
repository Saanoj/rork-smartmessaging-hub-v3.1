import axios from 'axios';

async function testHostawayOAuth2() {
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID || '64088';
  const apiKey = process.env.HOSTAWAY_API_KEY || 'e93796785bff5e2c84a2f6e4b9fc1c17183db81aece5529f01a3af392f07556f';
  const baseUrl = 'https://api.hostaway.com/v1';
  
  console.log('🔍 Diagnostic des credentials:');
  console.log(`   Account ID: ${accountId}`);
  console.log(`   API Key: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 10)}`);
  console.log(`   API Key Length: ${apiKey.length} caractères`);
  
  // Vérifications de base
  if (apiKey.length < 50) {
    console.warn('⚠️  ATTENTION: API Key semble courte. Les clés Hostaway font généralement 64+ caractères.');
  }
  
  if (!/^[a-f0-9]+$/.test(apiKey)) {
    console.warn('⚠️  ATTENTION: API Key contient des caractères non-hexadécimaux.');
  }

  console.log('🔐 Test OAuth2 Hostaway...');
  console.log('📋 Configuration:', {
    accountId,
    baseUrl,
    apiKeyLength: apiKey.length
  });

  try {
    // Try with URLSearchParams for proper encoding
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', accountId);
    params.append('client_secret', apiKey);
    params.append('scope', 'general');
    
    const requestBody = params.toString();
    console.log('📤 Request body:', requestBody);
    
    const response = await axios.post(
      `${baseUrl}/accessTokens`,
      requestBody,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
      }
    );

    console.log('✅ OAuth2 réussi!');
    console.log('📊 Réponse:', response.data);
    return response.data.access_token;

  } catch (error: any) {
    console.error('❌ OAuth2 échoué:');
    
    if (error.response) {
      console.error('📋 Détails HTTP:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        url: error.config?.url
      });
    }
    return null;
  }
}

async function testHostawayApiKey() {
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID || '64088';
  const apiKey = process.env.HOSTAWAY_API_KEY || 'e93796785bff5e2c84a2f6e4b9fc1c17183db81aece5529f01a3af392f07556f';
  const baseUrl = 'https://api.hostaway.com/v1';

  console.log('🔑 Test API Key direct...');
  
  try {
    // Try direct API key authentication
    const response = await axios.get(
      `${baseUrl}/conversations`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Cache-Control': 'no-cache',
        },
        params: {
          limit: 1,
          offset: 0
        }
      }
    );

    console.log('✅ API Key direct réussi!');
    console.log('📊 Conversations:', {
      status: response.status,
      count: response.data.count,
      resultLength: response.data.result?.length || 0
    });
    return true;

  } catch (error: any) {
    console.error('❌ API Key direct échoué:');
    
    if (error.response) {
      console.error('📋 Détails HTTP:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    }
    return false;
  }
}

async function testHostawayBasicAuth() {
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID || '64088';
  const apiKey = process.env.HOSTAWAY_API_KEY || 'e93796785bff5e2c84a2f6e4b9fc1c17183db81aece5529f01a3af392f07556f';
  const baseUrl = 'https://api.hostaway.com/v1';

  console.log('🔒 Test Basic Auth...');
  
  try {
    // Try basic auth with account:apikey
    const auth = Buffer.from(`${accountId}:${apiKey}`).toString('base64');
    
    const response = await axios.get(
      `${baseUrl}/conversations`,
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Cache-Control': 'no-cache',
        },
        params: {
          limit: 1,
          offset: 0
        }
      }
    );

    console.log('✅ Basic Auth réussi!');
    console.log('📊 Conversations:', {
      status: response.status,
      count: response.data.count,
      resultLength: response.data.result?.length || 0
    });
    return true;

  } catch (error: any) {
    console.error('❌ Basic Auth échoué:');
    
    if (error.response) {
      console.error('📋 Détails HTTP:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    }
    return false;
  }
}

async function runAllTests() {
  console.log('🧪 Début des tests d\'authentification Hostaway...');
  console.log('📋 Variables d\'environnement:');
  console.log(`   HOSTAWAY_ACCOUNT_ID: ${process.env.HOSTAWAY_ACCOUNT_ID || 'NON DÉFINIE'}`);
  console.log(`   HOSTAWAY_API_KEY: ${process.env.HOSTAWAY_API_KEY ? 'DÉFINIE' : 'NON DÉFINIE'}`);
  console.log('');
  
  // Test 1: OAuth2
  const token = await testHostawayOAuth2();
  
  if (token) {
    console.log('🔄 Test avec le token OAuth2...');
    try {
      const response = await axios.get(
        'https://api.hostaway.com/v1/conversations',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Cache-Control': 'no-cache',
          },
          params: { limit: 1, offset: 0 }
        }
      );
      console.log('✅ Token OAuth2 fonctionne!');
      return;
    } catch (error: any) {
      console.error('❌ Token OAuth2 ne fonctionne pas:', error.response?.status);
    }
  }
  
  // Test 2: API Key direct
  console.log('\n');
  const apiKeyWorks = await testHostawayApiKey();
  if (apiKeyWorks) return;
  
  // Test 3: Basic Auth
  console.log('\n');
  const basicAuthWorks = await testHostawayBasicAuth();
  if (basicAuthWorks) return;
  
  console.log('❌ Aucune méthode d\'authentification n\'a fonctionné');
}

runAllTests();