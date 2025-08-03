import axios from 'axios';

/**
 * Script de debug pour afficher exactement le payload envoyé à Hostaway
 */
async function debugAuthPayload() {
  console.log('🔍 DEBUG: Payload d\'authentification Hostaway\n');

  // Récupérer les variables d'environnement avec fallback
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID || '64088';
  const apiKey = process.env.HOSTAWAY_API_KEY || 'f87a3aafe680464126ae058031bcab4f37cea07ee10b0a33534abd87e6e79880';

  console.log('📋 Variables d\'environnement:');
  console.log(`   HOSTAWAY_ACCOUNT_ID: "${accountId}"`);
  console.log(`   HOSTAWAY_API_KEY: "${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 8)}"`);
  console.log(`   API Key Length: ${apiKey?.length || 0} caractères\n`);

  // Créer le payload exactement comme dans le code
  const params = new URLSearchParams();
  params.append('grant_type', 'client_credentials');
  params.append('client_id', accountId);
  params.append('client_secret', apiKey);
  params.append('scope', 'general');

  const requestBody = params.toString();
  const maskedBody = requestBody.replace(/client_secret=[^&]+/, 'client_secret=***MASKED***');

  console.log('📤 PAYLOAD EXACT envoyé à Hostaway:');
  console.log('─'.repeat(50));
  console.log(`URL: https://api.hostaway.com/v1/accessTokens`);
  console.log(`Method: POST`);
  console.log(`Content-Type: application/x-www-form-urlencoded`);
  console.log(`Cache-Control: no-cache`);
  console.log('');
  console.log('Body (URL-encoded, masked):');
  console.log(`"${maskedBody}"`);
  console.log('');
  console.log('Body décodé:');
  console.log(`  grant_type: "${params.get('grant_type')}"`);
  console.log(`  client_id: "${params.get('client_id')}"`);
  console.log(`  client_secret: "***MASKED***"`);
  console.log(`  scope: "${params.get('scope')}"`);
  console.log('─'.repeat(50));

  // Vérifications
  console.log('\n🔍 Vérifications:');
  
  if (!accountId) {
    console.log('❌ HOSTAWAY_ACCOUNT_ID est vide ou non défini');
  } else if (!/^\d+$/.test(accountId)) {
    console.log('❌ HOSTAWAY_ACCOUNT_ID n\'est pas numérique');
  } else {
    console.log('✅ HOSTAWAY_ACCOUNT_ID format OK');
  }

  if (!apiKey) {
    console.log('❌ HOSTAWAY_API_KEY est vide ou non défini');
  } else if (apiKey.length < 32) {
    console.log('⚠️  HOSTAWAY_API_KEY semble courte (< 32 caractères)');
  } else {
    console.log('✅ HOSTAWAY_API_KEY longueur OK');
  }

  console.log(`\n📊 Statistiques du payload:`);
  console.log(`   - Longueur totale: ${requestBody.length} caractères`);
  console.log(`   - Nombre de paramètres: 4`);
  console.log(`   - Format: application/x-www-form-urlencoded`);

  // Test de la requête avec logging détaillé
  console.log('\n🚀 Test de la requête...');
  
  try {
    // Intercepter la requête pour voir exactement ce qui est envoyé
    const axiosInstance = axios.create();
    
    axiosInstance.interceptors.request.use(request => {
      console.log('\n📤 Requête interceptée:');
      console.log(`   URL: ${request.url}`);
      console.log(`   Method: ${request.method?.toUpperCase()}`);
      console.log(`   Headers:`, JSON.stringify(request.headers, null, 2));
      console.log(`   Data (masked): "${typeof request.data === 'string' ? request.data.replace(/client_secret=[^&]+/, 'client_secret=***MASKED***') : request.data}"`);
      return request;
    });

    axiosInstance.interceptors.response.use(
      response => {
        console.log('\n📥 Réponse reçue:');
        console.log(`   Status: ${response.status} ${response.statusText}`);
        console.log(`   Headers:`, JSON.stringify(response.headers, null, 2));
        console.log(`   Data:`, JSON.stringify(response.data, null, 2));
        return response;
      },
      error => {
        console.log('\n❌ Erreur interceptée:');
        if (error.response) {
          console.log(`   Status: ${error.response.status} ${error.response.statusText}`);
          console.log(`   Headers:`, JSON.stringify(error.response.headers, null, 2));
          console.log(`   Data:`, JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
          console.log(`   Request Error:`, error.request);
        } else {
          console.log(`   Error:`, error.message);
        }
        return Promise.reject(error);
      }
    );

    const response = await axiosInstance.post(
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

    console.log('\n✅ SUCCÈS! Token d\'authentification obtenu.');
    return response.data;
    
  } catch (error: any) {
    console.log('\n❌ ÉCHEC - voir les détails ci-dessus');
    throw error;
  }
}

// Exécuter le debug si ce fichier est lancé directement
if (require.main === module) {
  debugAuthPayload()
    .then((token) => {
      console.log('\n🎉 Debug terminé avec succès!');
      console.log('Token obtenu:', token ? 'Oui' : 'Non');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Debug échoué:', error.message);
      process.exit(1);
    });
}

export { debugAuthPayload };