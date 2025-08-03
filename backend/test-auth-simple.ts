import { HostawayAuthService } from './services/hostaway-auth';
import { HostawayApiService } from './services/hostaway-api';

async function testHostawayAuth() {
  console.log('🧪 Test d\'authentification Hostaway simplifié...\n');

  const accountId = process.env.HOSTAWAY_ACCOUNT_ID || '64088';
  const apiKey = process.env.HOSTAWAY_API_KEY || 'f87a3aafe680464126ae058031bcab4f37cea07ee10b0a33534abd87e6e79880';

  console.log('📋 Configuration de test:');
  console.log(`- Account ID: ${accountId}`);
  console.log(`- API Key: ${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 8)}`);
  console.log(`- API Key Length: ${apiKey.length}\n`);

  try {
    // Test 1: Authentification directe
    console.log('🔐 Test 1: Authentification OAuth2...');
    const authService = new HostawayAuthService({
      accountId,
      clientSecret: apiKey,
    });

    const token = await authService.generateAccessToken();
    console.log('✅ Token généré avec succès!');
    console.log(`- Token Type: ${token.token_type}`);
    console.log(`- Expires In: ${token.expires_in} seconds`);
    console.log(`- Access Token: ${token.access_token.substring(0, 20)}...\n`);

    // Test 2: Utilisation du token pour une requête API
    console.log('🌐 Test 2: Requête API avec le token...');
    const apiService = new HostawayApiService({
      accountId,
      apiKey,
    });

    const conversations = await apiService.getConversations(1, 0, false);
    console.log('✅ Requête API réussie!');
    console.log(`- Status: ${conversations.status}`);
    console.log(`- Count: ${conversations.count}`);
    console.log(`- Result Count: ${conversations.result?.length || 0}\n`);

    console.log('🎉 Tous les tests ont réussi!');
    
  } catch (error: any) {
    console.error('❌ Erreur lors des tests:', error);
    
    if (error.response) {
      console.error('📋 Détails de l\'erreur HTTP:');
      console.error(`- Status: ${error.response.status}`);
      console.error(`- Status Text: ${error.response.statusText}`);
      console.error(`- Data:`, error.response.data);
    }
    
    throw new Error(`Test de connexion échoué: ${error.message}`);
  }
}

// Exécuter le test si ce fichier est appelé directement
if (require.main === module) {
  testHostawayAuth()
    .then(() => {
      console.log('\n✅ Test terminé avec succès');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Test échoué:', error.message);
      process.exit(1);
    });
}

export { testHostawayAuth };