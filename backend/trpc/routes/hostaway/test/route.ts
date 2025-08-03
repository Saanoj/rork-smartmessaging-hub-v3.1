import { protectedProcedure } from '../../../create-context';
import { HostawayApiService } from '../../../../services/hostaway-api';

export const testConnectionProcedure = protectedProcedure
  .query(async ({ ctx }) => {
    try {
      console.log('🧪 Début du test de connexion Hostaway...');
      console.log('📋 Configuration reçue:', {
        accountId: ctx.hostaway.accountId,
        hasApiKey: !!ctx.hostaway.apiKey,
        apiKeyLength: ctx.hostaway.apiKey?.length || 0
      });
      
      if (!ctx.hostaway.accountId || !ctx.hostaway.apiKey) {
        throw new Error('Configuration manquante: Account ID ou API Key non définis');
      }
      
      const hostawayService = new HostawayApiService(ctx.hostaway);
      
      console.log('🔄 Tentative de récupération des conversations...');
      
      // Test by fetching a small number of conversations
      const response = await hostawayService.getConversations(1, 0);
      
      console.log('✅ Connexion Hostaway réussie!');
      console.log(`📊 Données reçues:`, {
        count: response.count,
        resultLength: response.result?.length || 0,
        status: response.status
      });
      
      return {
        success: true,
        message: 'Hostaway API connection successful',
        accountId: ctx.hostaway.accountId,
        totalConversations: response.count || 0,
        sampleData: response.result && response.result.length > 0 ? response.result[0] : null,
        apiResponse: {
          status: response.status,
          count: response.count,
          hasResults: (response.result?.length || 0) > 0
        }
      };
    } catch (error: any) {
      console.error('❌ Test de connexion Hostaway échoué:');
      console.error('📋 Détails de l\'erreur:', {
        message: error.message,
        name: error.name,
        stack: error.stack?.split('\n').slice(0, 3).join('\n')
      });
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        accountId: ctx.hostaway.accountId,
        errorDetails: {
          type: error.constructor.name,
          message: error.message,
          hasResponse: !!error.response,
          status: error.response?.status,
          statusText: error.response?.statusText
        }
      };
    }
  });

export default testConnectionProcedure;