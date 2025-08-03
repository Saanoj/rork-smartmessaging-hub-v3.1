import { z } from 'zod';
import { protectedProcedure, createTRPCRouter } from '../../../create-context';
import { HostawayApiService } from '../../../../services/hostaway-api';
import { transformConversation, transformMessage } from '../../../../utils/hostaway-transformers';

export const getConversationsProcedure = protectedProcedure
  .input(z.object({
    limit: z.number().min(1).max(100).default(50),
    offset: z.number().min(0).default(0),
  }))
  .query(async ({ input, ctx }) => {
    const hostawayService = new HostawayApiService(ctx.hostaway);
    
    try {
      console.log(`🔄 Fetching conversations with limit: ${input.limit}, offset: ${input.offset}`);
      const response = await hostawayService.getConversations(input.limit, input.offset);
      
      console.log(`✅ Retrieved ${response.result.length} conversations from Hostaway`);
      console.log('🔍 Raw Hostaway conversations (first 2):', response.result.slice(0, 2).map(c => ({
        id: c.id,
        guestId: c.guestId,
        guestName: c.guestName,
        reservationId: c.reservationId,
        lastMessage: c.lastMessage,
        updatedOn: c.updatedOn,
        insertedOn: c.insertedOn
      })));
      
      // Transform Hostaway conversations to our format
      const transformedConversations = response.result.map((conv, index) => {
        try {
          return transformConversation(conv);
        } catch (transformError: unknown) {
          console.error(`❌ Error transforming conversation at index ${index}:`, {
            error: transformError instanceof Error ? transformError.message : String(transformError),
            conversation: JSON.stringify(conv, null, 2)
          });
          throw transformError;
        }
      });
      
      console.log(`🔄 Successfully transformed ${transformedConversations.length} conversations`);
      console.log('📋 Transformed conversations (first 2):', transformedConversations.slice(0, 2).map(c => ({
        id: c.id,
        guestId: c.guestId,
        guestName: c.guestName,
        reservationId: c.reservationId,
        lastMessage: c.lastMessage,
        lastMessageDate: c.lastMessageDate,
        platform: c.platform
      })));
      
      return {
        conversations: transformedConversations,
        pagination: {
          count: response.count || 0,
          limit: response.limit || input.limit,
          offset: response.offset || input.offset,
          page: response.page || 1,
          totalPages: response.totalPages || 1,
        }
      };
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      throw error;
    }
  });

export const getConversationMessagesProcedure = protectedProcedure
  .input(z.object({
    conversationId: z.number(),
    limit: z.number().min(1).max(100).default(50),
    offset: z.number().min(0).default(0),
  }))
  .query(async ({ input, ctx }) => {
    const hostawayService = new HostawayApiService(ctx.hostaway);
    
    try {
      // Récupérer les messages avec includeScheduledMessages=true par défaut
      const response = await hostawayService.getConversationMessages(
        input.conversationId, 
        input.limit, 
        input.offset,
        true // CRITICAL: toujours inclure les messages schedulés
      );
      
      console.log(`Retrieved ${response.result.length} messages for conversation ${input.conversationId}`);
      
      // Récupérer les détails de la conversation pour avoir le channel
      const convResponse = await hostawayService.getConversations(1, 0);
      const conversation = convResponse.result.find(c => c.id === input.conversationId);
      const platform = conversation ? (conversation.channelName || 'direct') : 'direct';
      
      const transformedMessages = response.result.map(msg => 
        transformMessage(msg, platform as any)
      );
      
      return {
        messages: transformedMessages,
        pagination: {
          count: response.count || 0,
          limit: response.limit || input.limit,
          offset: response.offset || input.offset,
          page: response.page || 1,
          totalPages: response.totalPages || 1,
        }
      };
    } catch (error) {
      console.error(`Failed to fetch messages for conversation ${input.conversationId}:`, error);
      throw error;
    }
  });

export const sendMessageProcedure = protectedProcedure
  .input(z.object({
    conversationId: z.number(),
    message: z.string().min(1),
  }))
  .mutation(async ({ input, ctx }) => {
    const hostawayService = new HostawayApiService(ctx.hostaway);
    
    try {
      const response = await hostawayService.sendMessage(
        input.conversationId,
        input.message
      );
      
      console.log(`Message sent to conversation ${input.conversationId}`);
      
      return {
        success: true,
        messageId: response.result.id,
      };
    } catch (error) {
      console.error(`Failed to send message to conversation ${input.conversationId}:`, error);
      throw error;
    }
  });

export const conversationsRouter = createTRPCRouter({
  list: getConversationsProcedure,
  messages: getConversationMessagesProcedure,
  sendMessage: sendMessageProcedure,
});

export default conversationsRouter;