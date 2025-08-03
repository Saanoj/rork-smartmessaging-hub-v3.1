import { z } from 'zod';
import { protectedProcedure, createTRPCRouter } from '../../../create-context';
import { HostawayApiService } from '../../../../services/hostaway-api';
import { transformGuest } from '../../../../utils/hostaway-transformers';

export const getGuestsProcedure = protectedProcedure
  .input(z.object({
    limit: z.number().min(1).max(100).default(50),
    offset: z.number().min(0).default(0),
  }))
  .query(async ({ input, ctx }) => {
    const hostawayService = new HostawayApiService(ctx.hostaway);
    
    try {
      console.log(`🔄 Fetching guests with limit: ${input.limit}, offset: ${input.offset}`);
      const response = await hostawayService.getGuests(input.limit, input.offset, true);
      
      console.log(`✅ Retrieved ${response.result.length} guests from Hostaway`);
      console.log('👥 Raw Hostaway guests (first 3):', response.result.slice(0, 3).map(g => ({
        id: g.id,
        firstName: g.firstName,
        lastName: g.lastName,
        email: g.email
      })));
      
      // Transform Hostaway guests to our format
      const transformedGuests = response.result.map((guest, index) => {
        try {
          return transformGuest(guest);
        } catch (transformError: unknown) {
          console.error(`❌ Error transforming guest at index ${index}:`, {
            error: transformError instanceof Error ? transformError.message : String(transformError),
            guest: JSON.stringify(guest, null, 2)
          });
          throw transformError;
        }
      });
      
      console.log(`🔄 Successfully transformed ${transformedGuests.length} guests`);
      console.log('📋 Transformed guests (first 3):', transformedGuests.slice(0, 3).map(g => ({
        id: g.id,
        firstName: g.firstName,
        lastName: g.lastName,
        fullName: g.fullName,
        email: g.email
      })));
      
      return {
        guests: transformedGuests,
        pagination: {
          count: response.count || 0,
          limit: response.limit || input.limit,
          offset: response.offset || input.offset,
          page: response.page || 1,
          totalPages: response.totalPages || 1,
        }
      };
    } catch (error) {
      console.error('Failed to fetch guests:', error);
      throw error;
    }
  });

export const getGuestProcedure = protectedProcedure
  .input(z.object({
    guestId: z.number(),
  }))
  .query(async ({ input, ctx }) => {
    const hostawayService = new HostawayApiService(ctx.hostaway);
    
    try {
      const response = await hostawayService.getGuest(input.guestId, true);
      
      console.log(`Retrieved guest ${input.guestId}`);
      
      // Transform Hostaway guest to our format
      const transformedGuest = transformGuest(response.result);
      
      return {
        guest: transformedGuest,
      };
    } catch (error) {
      console.error(`Failed to fetch guest ${input.guestId}:`, error);
      throw error;
    }
  });

export const guestsRouter = createTRPCRouter({
  list: getGuestsProcedure,
  get: getGuestProcedure,
});

export default guestsRouter;