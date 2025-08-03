import axios from 'axios';

/**
 * Script de test simple pour vérifier les credentials Hostaway
 * Utilise directement l'API sans passer par nos services
 */
async function testHostawayCredentials() {
  console.log('🔍 Test des credentials Hostaway...\n');

  // Récupérer les variables d'environnement
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID;
  const apiKey = process.env.HOSTAWAY_API_KEY;

  console.log('📋 Configuration détectée:');
  console.log(`   Account ID: ${accountId}`);
  console.log(`   API Key: ${apiKey ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 8)}` : 'NON DÉFINIE'}`);
  console.log(`   API Key Length: ${apiKey?.length || 0} caractères\n`);

  if (!accountId || !apiKey) {
    console.error('❌ ERREUR: Variables d\'environnement manquantes');
    console.log('   Vérifiez que HOSTAWAY_ACCOUNT_ID et HOSTAWAY_API_KEY sont définis dans .env');
    return;
  }

  // Test 1: Vérifier le format des credentials
  console.log('🔍 Test 1: Validation du format des credentials');
  
  if (!/^\d+$/.test(accountId)) {
    console.warn('⚠️  ATTENTION: Account ID devrait être numérique');
  } else {
    console.log('✅ Account ID format OK');
  }

  if (apiKey.length < 32) {
    console.warn('⚠️  ATTENTION: API Key semble courte (< 32 caractères)');
    console.log('   Les API Keys Hostaway sont généralement plus longues');
  } else {
    console.log('✅ API Key longueur OK');
  }

  // Test 2: Tentative d'authentification
  console.log('\n🔍 Test 2: Tentative d\'authentification OAuth2');
  
  try {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', accountId);
    params.append('client_secret', apiKey);
    params.append('scope', 'general');

    console.log('📤 Envoi de la requête d\'authentification...');
    
    const response = await axios.post(
      'https://api.hostaway.com/v1/accessTokens',
      params.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
        timeout: 10000, // 10 secondes de timeout
      }
    );

    console.log('✅ SUCCÈS! Authentification réussie');
    console.log(`   Token Type: ${response.data.token_type}`);
    console.log(`   Expires In: ${response.data.expires_in} secondes (${Math.round(response.data.expires_in / (24 * 3600))} jours)`);
    console.log(`   Access Token: ${response.data.access_token.substring(0, 20)}...`);

    // Test 3: Test d'une requête API simple
    console.log('\n🔍 Test 3: Test d\'une requête API simple');
    
    const apiResponse = await axios.get(
      'https://api.hostaway.com/v1/conversations',
      {
        headers: {
          'Authorization': `Bearer ${response.data.access_token}`,
          'Cache-Control': 'no-cache',
        },
        params: {
          limit: 1,
          offset: 0,
        },
        timeout: 10000,
      }
    );

    console.log('✅ SUCCÈS! Requête API réussie');
    console.log(`   Status: ${apiResponse.data.status}`);
    console.log(`   Total conversations: ${apiResponse.data.count || 0}`);
    
    if (apiResponse.data.result && apiResponse.data.result.length > 0) {
      console.log(`   Première conversation ID: ${apiResponse.data.result[0].id}`);
    }

    console.log('\n🎉 TOUS LES TESTS RÉUSSIS!');
    console.log('   Vos credentials Hostaway sont valides et fonctionnels.');

  } catch (error: any) {
    console.error('\n❌ ÉCHEC de l\'authentification');
    
    if (error.response) {
      console.error(`   Status HTTP: ${error.response.status}`);
      console.error(`   Status Text: ${error.response.statusText}`);
      console.error(`   Error Data:`, JSON.stringify(error.response.data, null, 2));
      
      if (error.response.status === 401 || error.response.status === 403) {
        console.log('\n💡 SUGGESTIONS:');
        console.log('   1. Vérifiez que votre Account ID est correct (doit être numérique)');
        console.log('   2. Vérifiez que votre API Key est complète et correcte');
        console.log('   3. Connectez-vous à votre dashboard Hostaway pour vérifier/régénérer l\'API Key');
        console.log('   4. Assurez-vous que l\'API Key n\'a pas expiré');
        console.log('   5. Vérifiez que votre compte Hostaway a les permissions API activées');
      }
    } else if (error.request) {
      console.error('   Erreur de réseau:', error.message);
      console.log('\n💡 SUGGESTIONS:');
      console.log('   1. Vérifiez votre connexion internet');
      console.log('   2. Vérifiez que l\'URL de l\'API Hostaway est accessible');
    } else {
      console.error('   Erreur:', error.message);
    }
  }
}

// Exécuter le test si ce fichier est lancé directement
if (require.main === module) {
  testHostawayCredentials().catch(console.error);
}

export { testHostawayCredentials };