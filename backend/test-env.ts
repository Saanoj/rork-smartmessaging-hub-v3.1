// Simple test to verify environment variables are loaded
console.log('🔍 Testing environment variables...');

console.log('Environment check:', {
  hasAccountId: !!process.env.HOSTAWAY_ACCOUNT_ID,
  hasApiKey: !!process.env.HOSTAWAY_API_KEY,
  accountId: process.env.HOSTAWAY_ACCOUNT_ID,
  apiKeyLength: process.env.HOSTAWAY_API_KEY?.length || 0,
  allEnvKeys: Object.keys(process.env).filter(key => key.startsWith('HOSTAWAY')),
  nodeEnv: process.env.NODE_ENV,
});

// Test the configuration
if (!process.env.HOSTAWAY_ACCOUNT_ID) {
  console.error('❌ HOSTAWAY_ACCOUNT_ID is missing');
} else {
  console.log('✅ HOSTAWAY_ACCOUNT_ID is present');
}

if (!process.env.HOSTAWAY_API_KEY) {
  console.error('❌ HOSTAWAY_API_KEY is missing');
} else {
  console.log('✅ HOSTAWAY_API_KEY is present');
}

// Test the Hostaway API service
import { HostawayApiService } from './services/hostaway-api';

async function testHostawayConnection() {
  try {
    const config = {
      accountId: process.env.HOSTAWAY_ACCOUNT_ID!,
      apiKey: process.env.HOSTAWAY_API_KEY!,
    };

    console.log('🧪 Testing Hostaway API connection...');
    const api = new HostawayApiService(config);
    
    const response = await api.getConversations(1, 0);
    console.log('✅ Hostaway API connection successful!');
    console.log('Response:', {
      status: response.status,
      count: response.count,
      hasResults: response.result?.length > 0,
    });
  } catch (error) {
    console.error('❌ Hostaway API connection failed:', error);
  }
}

// Run the test
testHostawayConnection();