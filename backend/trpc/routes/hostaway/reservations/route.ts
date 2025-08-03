import { z } from 'zod';
import { protectedProcedure, createTRPCRouter } from '../../../create-context';
import { HostawayApiService } from '../../../../services/hostaway-api';
import { transformReservation } from '../../../../utils/hostaway-transformers';

export const getReservationsProcedure = protectedProcedure
  .input(z.object({
    limit: z.number().min(1).max(100).default(50),
    offset: z.number().min(0).default(0),
  }))
  .query(async ({ input, ctx }) => {
    const hostawayService = new HostawayApiService(ctx.hostaway);
    
    try {
      console.log(`🔄 Fetching reservations with limit: ${input.limit}, offset: ${input.offset}`);
      const response = await hostawayService.getReservations(input.limit, input.offset, true);
      
      console.log(`✅ Retrieved ${response.result.length} reservations from Hostaway`);
      console.log('🏨 Raw Hostaway reservations (first 3):', response.result.slice(0, 3).map(r => ({
        id: r.id,
        guestId: r.guestId,
        conversationId: r.conversationId,
        arrivalDate: r.arrivalDate,
        departureDate: r.departureDate
      })));
      
      // Transform Hostaway reservations to our format
      const transformedReservations = response.result.map((reservation, index) => {
        try {
          return transformReservation(reservation);
        } catch (transformError: unknown) {
          console.error(`❌ Error transforming reservation at index ${index}:`, {
            error: transformError instanceof Error ? transformError.message : String(transformError),
            reservation: JSON.stringify(reservation, null, 2)
          });
          throw transformError;
        }
      });
      
      console.log(`🔄 Successfully transformed ${transformedReservations.length} reservations`);
      console.log('📋 Transformed reservations (first 3):', transformedReservations.slice(0, 3).map(r => ({
        id: r.id,
        guestId: r.guestId,
        conversationId: r.conversationId,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        status: r.status
      })));
      
      return {
        reservations: transformedReservations,
        pagination: {
          count: response.count || 0,
          limit: response.limit || input.limit,
          offset: response.offset || input.offset,
          page: response.page || 1,
          totalPages: response.totalPages || 1,
        }
      };
    } catch (error) {
      console.error('Failed to fetch reservations:', error);
      throw error;
    }
  });

export const getReservationProcedure = protectedProcedure
  .input(z.object({
    reservationId: z.number(),
  }))
  .query(async ({ input, ctx }) => {
    const hostawayService = new HostawayApiService(ctx.hostaway);
    
    try {
      const response = await hostawayService.getReservation(input.reservationId, true);
      
      console.log(`Retrieved reservation ${input.reservationId}`);
      
      // Transform Hostaway reservation to our format
      const transformedReservation = transformReservation(response.result);
      
      return {
        reservation: transformedReservation,
      };
    } catch (error) {
      console.error(`Failed to fetch reservation ${input.reservationId}:`, error);
      throw error;
    }
  });

export const reservationsRouter = createTRPCRouter({
  list: getReservationsProcedure,
  get: getReservationProcedure,
});

export default reservationsRouter;