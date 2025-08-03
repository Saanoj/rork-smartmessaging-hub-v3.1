// Direct Hostaway API test - run this locally to debug
import axios from 'axios';

const CLIENT_ID = '64088';
const CLIENT_SECRET = 'f87a3aafe680464126ae058031bcab4f37cea07ee10b0a33534abd87e6e79880';

async function testHostawayAuth() {
  console.log('🔍 Testing Hostaway Authentication...');
  console.log('Client ID:', CLIENT_ID);
  console.log('Client Secret:', CLIENT_SECRET.substring(0, 10) + '...');
  
  // Method 1: Body parameters (as per their docs)
  console.log('\n📝 Method 1: Body Parameters');
  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);
    params.append('scope', 'general');
    
    console.log('Request body:', params.toString());
    
    const response1 = await axios.post(
      'https://api.hostaway.com/v1/accessTokens',
      params.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000,
      }
    );
    
    console.log('✅ Method 1 SUCCESS:', response1.data);
    return response1.data.access_token;
  } catch (error: any) {
    console.log('❌ Method 1 FAILED:');
    console.log('Status:', error.response?.status);
    console.log('Data:', error.response?.data);
    console.log('Headers:', error.response?.headers);
  }
  
  // Method 2: HTTP Basic Auth
  console.log('\n🔐 Method 2: HTTP Basic Auth');
  try {
    const auth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    console.log('Basic Auth header:', `Basic ${auth.substring(0, 20)}...`);
    
    const response2 = await axios.post(
      'https://api.hostaway.com/v1/accessTokens',
      'grant_type=client_credentials&scope=general',
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000,
      }
    );
    
    console.log('✅ Method 2 SUCCESS:', response2.data);
    return response2.data.access_token;
  } catch (error: any) {
    console.log('❌ Method 2 FAILED:');
    console.log('Status:', error.response?.status);
    console.log('Data:', error.response?.data);
    console.log('Headers:', error.response?.headers);
  }
  
  // Method 3: Try with axios auth option
  console.log('\n🔑 Method 3: Axios Auth Option');
  try {
    const response3 = await axios.post(
      'https://api.hostaway.com/v1/accessTokens',
      'grant_type=client_credentials&scope=general',
      {
        auth: {
          username: CLIENT_ID,
          password: CLIENT_SECRET,
        },
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000,
      }
    );
    
    console.log('✅ Method 3 SUCCESS:', response3.data);
    return response3.data.access_token;
  } catch (error: any) {
    console.log('❌ Method 3 FAILED:');
    console.log('Status:', error.response?.status);
    console.log('Data:', error.response?.data);
    console.log('Headers:', error.response?.headers);
  }
  
  console.log('\n💥 All methods failed!');
  return null;
}

// Test with a simple API call if auth works
async function testApiCall(accessToken: string) {
  console.log('\n🧪 Testing API call with token...');
  try {
    const response = await axios.get(
      'https://api.hostaway.com/v1/listings',
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Cache-Control': 'no-cache',
        },
        timeout: 10000,
      }
    );
    
    console.log('✅ API call SUCCESS!');
    console.log('Listings count:', response.data?.result?.length || 0);
  } catch (error: any) {
    console.log('❌ API call FAILED:');
    console.log('Status:', error.response?.status);
    console.log('Data:', error.response?.data);
  }
}

// Run the test
testHostawayAuth().then(async (token) => {
  if (token) {
    await testApiCall(token);
  }
}).catch(console.error);