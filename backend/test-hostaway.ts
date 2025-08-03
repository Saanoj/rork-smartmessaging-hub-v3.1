/**
 * Script de test pour valider l'intégration Hostaway
 * 
 * Usage:
 * 1. Configurer les variables d'environnement HOSTAWAY_ACCOUNT_ID et HOSTAWAY_API_KEY
 * 2. Exécuter: npx tsx backend/test-hostaway.ts
 */

import { HostawayApiService } from './services/hostaway-api';

async function testHostawayIntegration() {
  console.log('🚀 Début du test d\'intégration Hostaway...\n');

  // Vérifier les variables d'environnement
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID;
  const apiKey = process.env.HOSTAWAY_API_KEY;

  if (!accountId || !apiKey) {
    console.error('❌ Variables d\'environnement manquantes:');
    console.error('   HOSTAWAY_ACCOUNT_ID:', accountId ? '✅' : '❌');
    console.error('   HOSTAWAY_API_KEY:', apiKey ? '✅' : '❌');
    console.error('\\nVeuillez configurer ces variables dans votre fichier .env');
    return;
  }

  console.log('✅ Variables d\'environnement configurées');
  console.log(`   Account ID: ${accountId}`);
  console.log(`   API Key: ${apiKey.substring(0, 8)}...\\n`);

  try {
    // Initialiser le service API
    const config = { accountId, apiKey };
    const api = new HostawayApiService(config);

    // Test 1: Récupérer les conversations
    console.log('📋 Test 1: Récupération des conversations...');
    const conversations = await api.getConversations(5, 0);
    console.log(`✅ ${conversations.result.length} conversations récupérées (total: ${conversations.count})`);
    
    if (conversations.result.length > 0) {
      const firstConv = conversations.result[0];
      console.log(`   Première conversation: ID ${firstConv.id}, Guest: ${firstConv.guestName}`);
      
      // Test 2: Récupérer les messages de la première conversation
      console.log('\\n💬 Test 2: Récupération des messages...');
      const messages = await api.getConversationMessages(firstConv.id, 10, 0, true);
      console.log(`✅ ${messages.result.length} messages récupérés pour la conversation ${firstConv.id}`);
      
      if (messages.result.length > 0) {
        const lastMessage = messages.result[0];
        console.log(`   Dernier message: "${lastMessage.body.substring(0, 50)}..." (${lastMessage.isIncoming ? 'Guest' : 'Host'})`);
      }
    }

    // Test 3: Récupérer les réservations
    console.log('\\n🏠 Test 3: Récupération des réservations...');
    const reservations = await api.getReservations(5, 0, true);
    console.log(`✅ ${reservations.result.length} réservations récupérées (total: ${reservations.count})`);
    
    if (reservations.result.length > 0) {
      const firstRes = reservations.result[0];
      console.log(`   Première réservation: ID ${firstRes.id}, ${firstRes.arrivalDate} → ${firstRes.departureDate}`);
    }

    // Test 4: Récupérer les guests
    console.log('\\n👥 Test 4: Récupération des guests...');
    const guests = await api.getGuests(5, 0, true);
    console.log(`✅ ${guests.result.length} guests récupérés (total: ${guests.count})`);
    
    if (guests.result.length > 0) {
      const firstGuest = guests.result[0];
      console.log(`   Premier guest: ${firstGuest.firstName} ${firstGuest.lastName} (${firstGuest.email})`);
    }

    console.log('\\n🎉 Tous les tests sont passés avec succès !');
    console.log('\\n📊 Résumé:');
    console.log(`   • Conversations: ${conversations.count || 0}`);
    console.log(`   • Réservations: ${reservations.count || 0}`);
    console.log(`   • Guests: ${guests.count || 0}`);

  } catch (error) {
    console.error('\\n❌ Erreur lors du test:', error);
    
    if (error instanceof Error) {
      console.error('   Message:', error.message);
      
      // Conseils de dépannage
      if (error.message.includes('403') || error.message.includes('Accès refusé')) {
        console.error('\\n💡 Conseils de dépannage:');
        console.error('   • Vérifiez que votre HOSTAWAY_API_KEY est correct');
        console.error('   • Vérifiez que votre compte Hostaway a les bonnes permissions');
        console.error('   • Contactez le support Hostaway si le problème persiste');
      }
      
      if (error.message.includes('401') || error.message.includes('Non autorisé')) {
        console.error('\\n💡 Conseils de dépannage:');
        console.error('   • Vérifiez que votre HOSTAWAY_ACCOUNT_ID est correct');
        console.error('   • Vérifiez que votre HOSTAWAY_API_KEY est correct');
      }
    }
  }
}

// Exécuter le test si ce fichier est appelé directement
if (require.main === module) {
  testHostawayIntegration();
}

export { testHostawayIntegration };