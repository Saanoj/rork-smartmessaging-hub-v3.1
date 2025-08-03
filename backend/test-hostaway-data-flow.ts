import { HostawayApiService } from './services/hostaway-api';
import { transformConversation, transformGuest, transformReservation } from './utils/hostaway-transformers';
import { normalizeId } from './utils/normalize';

// Test configuration
const config = {
  accountId: process.env.HOSTAWAY_ACCOUNT_ID || '',
  apiKey: process.env.HOSTAWAY_API_KEY || '',
};

async function testCompleteDataFlow() {
  console.log('🚀 Starting comprehensive Hostaway data flow test...\n');

  if (!config.accountId || !config.apiKey) {
    console.error('❌ Missing Hostaway credentials. Set HOSTAWAY_ACCOUNT_ID and HOSTAWAY_API_KEY');
    return;
  }

  const hostawayService = new HostawayApiService(config);

  try {
    // Step 1: Fetch raw data from Hostaway
    console.log('📡 Step 1: Fetching raw data from Hostaway API...');
    
    const conversationsResponse = await hostawayService.getConversations(10, 0, true, true, true, true);
    const guestsResponse = await hostawayService.getGuests(50, 0, true);
    const reservationsResponse = await hostawayService.getReservations(50, 0, true);

    console.log(`✅ Fetched ${conversationsResponse.result.length} conversations`);
    console.log(`✅ Fetched ${guestsResponse.result.length} guests`);
    console.log(`✅ Fetched ${reservationsResponse.result.length} reservations\n`);

    // Step 2: Transform data
    console.log('🔄 Step 2: Transforming data...');
    
    const transformedConversations = conversationsResponse.result.map(conv => transformConversation(conv));
    const transformedGuests = guestsResponse.result.map(guest => transformGuest(guest));
    const transformedReservations = reservationsResponse.result.map(res => transformReservation(res));

    console.log(`✅ Transformed ${transformedConversations.length} conversations`);
    console.log(`✅ Transformed ${transformedGuests.length} guests`);
    console.log(`✅ Transformed ${transformedReservations.length} reservations\n`);

    // Step 3: Create lookup maps (simulating frontend logic)
    console.log('🗺️ Step 3: Creating lookup maps...');
    
    const guestMap = new Map<string, any>();
    transformedGuests.forEach(guest => {
      const normalizedId = guest.id.toString().trim();
      if (normalizedId && normalizedId !== '0') {
        guestMap.set(normalizedId, guest);
        // Add variations for better matching
        const withoutZeros = normalizedId.replace(/^0+/, '') || '0';
        if (withoutZeros !== normalizedId && withoutZeros !== '0') {
          guestMap.set(withoutZeros, guest);
        }
        const withZeros = normalizedId.padStart(3, '0');
        if (withZeros !== normalizedId) {
          guestMap.set(withZeros, guest);
        }
      }
    });

    const reservationMap = new Map<string, any>();
    transformedReservations.forEach(reservation => {
      const normalizedId = reservation.id.toString().trim();
      if (normalizedId && normalizedId !== '0') {
        reservationMap.set(normalizedId, reservation);
        // Add variations for better matching
        const withoutZeros = normalizedId.replace(/^0+/, '') || '0';
        if (withoutZeros !== normalizedId && withoutZeros !== '0') {
          reservationMap.set(withoutZeros, reservation);
        }
        const withZeros = normalizedId.padStart(3, '0');
        if (withZeros !== normalizedId) {
          reservationMap.set(withZeros, reservation);
        }
      }
    });

    console.log(`✅ Created guest map with ${guestMap.size} entries`);
    console.log(`✅ Created reservation map with ${reservationMap.size} entries\n`);

    // Step 4: Join data (simulating frontend logic)
    console.log('🔗 Step 4: Joining data...');
    
    const joinedConversations = transformedConversations.map((conv, index) => {
      // Try multiple lookup strategies for guest
      let guest = guestMap.get(conv.guestId);
      if (!guest && conv.guestId) {
        guest = guestMap.get(String(conv.guestId));
      }
      if (!guest && conv.guestId) {
        guest = guestMap.get(String(conv.guestId).trim());
      }
      if (!guest && conv.guestId) {
        const normalizedId = String(conv.guestId).trim().replace(/^0+/, '') || '0';
        guest = guestMap.get(normalizedId);
      }
      if (!guest && conv.guestId) {
        const withZeros = String(conv.guestId).trim().padStart(3, '0');
        guest = guestMap.get(withZeros);
      }

      // Try multiple lookup strategies for reservation
      let reservation = conv.reservationId ? reservationMap.get(conv.reservationId) : undefined;
      if (!reservation && conv.reservationId) {
        reservation = reservationMap.get(String(conv.reservationId));
      }
      if (!reservation && conv.reservationId) {
        reservation = reservationMap.get(String(conv.reservationId).trim());
      }
      if (!reservation && conv.reservationId) {
        const normalizedId = String(conv.reservationId).trim().replace(/^0+/, '') || '0';
        reservation = reservationMap.get(normalizedId);
      }
      if (!reservation && conv.reservationId) {
        const withZeros = String(conv.reservationId).trim().padStart(3, '0');
        reservation = reservationMap.get(withZeros);
      }

      return {
        ...conv,
        guest,
        reservation,
        guestName: guest?.fullName ?? conv.guestName ?? 'Guest',
      };
    });

    console.log(`✅ Joined ${joinedConversations.length} conversations\n`);

    // Step 5: Analyze results
    console.log('📊 Step 5: Analyzing results...');
    
    const totalConversations = joinedConversations.length;
    const conversationsWithGuests = joinedConversations.filter(c => c.guest).length;
    const conversationsWithReservations = joinedConversations.filter(c => c.reservation).length;
    const conversationsWithRealNames = joinedConversations.filter(c => 
      c.guestName && c.guestName !== 'Guest' && c.guestName !== 'null'
    ).length;
    const conversationsWithLastMessage = joinedConversations.filter(c => 
      c.lastMessage && c.lastMessage !== 'No messages yet'
    ).length;

    console.log('📈 Results Summary:');
    console.log(`  • Total conversations: ${totalConversations}`);
    console.log(`  • Conversations with guests: ${conversationsWithGuests} (${Math.round((conversationsWithGuests / totalConversations) * 100)}%)`);
    console.log(`  • Conversations with reservations: ${conversationsWithReservations} (${Math.round((conversationsWithReservations / totalConversations) * 100)}%)`);
    console.log(`  • Conversations with real names: ${conversationsWithRealNames} (${Math.round((conversationsWithRealNames / totalConversations) * 100)}%)`);
    console.log(`  • Conversations with last message: ${conversationsWithLastMessage} (${Math.round((conversationsWithLastMessage / totalConversations) * 100)}%)\n`);

    // Step 6: Detailed analysis of first few conversations
    console.log('🔍 Step 6: Detailed analysis of first 3 conversations...');
    
    joinedConversations.slice(0, 3).forEach((conv, index) => {
      console.log(`\n📋 Conversation ${index + 1}:`);
      console.log(`  ID: ${conv.id}`);
      console.log(`  Guest ID: ${conv.guestId}`);
      console.log(`  Guest Name: ${conv.guestName}`);
      console.log(`  Has Guest Data: ${conv.guest ? '✅' : '❌'}`);
      console.log(`  Has Reservation Data: ${conv.reservation ? '✅' : '❌'}`);
      console.log(`  Platform: ${conv.platform}`);
      console.log(`  Last Message: ${conv.lastMessage?.substring(0, 50)}...`);
      
      if (conv.guest) {
        console.log(`  Guest Details:`);
        console.log(`    • Full Name: ${conv.guest.fullName}`);
        console.log(`    • Email: ${conv.guest.email}`);
        console.log(`    • Phone: ${conv.guest.phone || 'N/A'}`);
      }
      
      if (conv.reservation) {
        console.log(`  Reservation Details:`);
        console.log(`    • Check-in: ${conv.reservation.checkIn}`);
        console.log(`    • Check-out: ${conv.reservation.checkOut}`);
        console.log(`    • Status: ${conv.reservation.status}`);
        console.log(`    • Guests: ${conv.reservation.guests.adults} adults, ${conv.reservation.guests.children} children`);
      }
    });

    // Step 7: ID analysis
    console.log('\n🔑 Step 7: ID Analysis...');
    
    const guestIdAnalysis = joinedConversations.slice(0, 5).map(c => ({
      conversationId: c.id,
      guestId: c.guestId,
      guestIdType: typeof c.guestId,
      guestIdString: String(c.guestId),
      hasGuest: !!c.guest,
      guestName: c.guestName
    }));

    guestIdAnalysis.forEach((analysis, index) => {
      console.log(`\n  Conversation ${index + 1}:`);
      console.log(`    Guest ID: ${analysis.guestId} (${analysis.guestIdType})`);
      console.log(`    Guest ID String: "${analysis.guestIdString}"`);
      console.log(`    Has Guest: ${analysis.hasGuest ? '✅' : '❌'}`);
      console.log(`    Name: ${analysis.guestName}`);
    });

    console.log('\n✅ Data flow test completed successfully!');

  } catch (error) {
    console.error('❌ Error during data flow test:', error);
  }
}

// Run the test
testCompleteDataFlow(); 