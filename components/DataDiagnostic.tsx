import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useConversations } from '@/hooks/use-conversations-store';
import { colors } from '@/constants/colors';

export const DataDiagnostic: React.FC = () => {
  const { conversations } = useConversations();

  const diagnosticData = React.useMemo(() => {
    if (!conversations || conversations.length === 0) {
      return {
        status: 'NO_DATA',
        message: 'No conversations loaded',
        details: null
      };
    }

    const totalConversations = conversations.length;
    const conversationsWithGuests = conversations.filter(c => c.guest).length;
    const conversationsWithReservations = conversations.filter(c => c.reservation).length;
    const conversationsWithRealNames = conversations.filter(c => 
      c.guestName && c.guestName !== 'Guest' && c.guestName !== 'null'
    ).length;
    const conversationsWithLastMessage = conversations.filter(c => 
      c.lastMessage && c.lastMessage !== 'No messages yet'
    ).length;

    // Sample data for debugging
    const sampleConversations = conversations.slice(0, 3).map(c => ({
      id: c.id,
      guestId: c.guestId,
      guestName: c.guestName,
      hasGuest: !!c.guest,
      hasReservation: !!c.reservation,
      lastMessage: c.lastMessage,
      platform: c.platform,
      guestData: c.guest ? {
        id: c.guest.id,
        fullName: c.guest.fullName,
        email: c.guest.email
      } : null,
      reservationData: c.reservation ? {
        id: c.reservation.id,
        checkIn: c.reservation.checkIn,
        checkOut: c.reservation.checkOut,
        status: c.reservation.status
      } : null
    }));

    // ID analysis
    const guestIdAnalysis = conversations.slice(0, 10).map(c => ({
      conversationId: c.id,
      guestId: c.guestId,
      guestIdType: typeof c.guestId,
      guestIdString: String(c.guestId),
      hasGuest: !!c.guest,
      guestName: c.guestName
    }));

    return {
      status: 'DATA_LOADED',
      summary: {
        totalConversations,
        conversationsWithGuests,
        conversationsWithReservations,
        conversationsWithRealNames,
        conversationsWithLastMessage,
        guestJoinRate: Math.round((conversationsWithGuests / totalConversations) * 100),
        reservationJoinRate: Math.round((conversationsWithReservations / totalConversations) * 100),
        realNameRate: Math.round((conversationsWithRealNames / totalConversations) * 100),
        lastMessageRate: Math.round((conversationsWithLastMessage / totalConversations) * 100)
      },
      sampleConversations,
      guestIdAnalysis,
      issues: {
        missingGuests: totalConversations - conversationsWithGuests,
        missingReservations: totalConversations - conversationsWithReservations,
        genericNames: totalConversations - conversationsWithRealNames,
        missingMessages: totalConversations - conversationsWithLastMessage
      }
    };
  }, [conversations]);

  const renderSummary = () => {
    if (diagnosticData.status === 'NO_DATA') {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>❌ No Data Loaded</Text>
          <Text style={styles.text}>{diagnosticData.message}</Text>
        </View>
      );
    }

    const { summary, issues } = diagnosticData;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Data Summary</Text>
        
        <View style={styles.metricsContainer}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{summary.totalConversations}</Text>
            <Text style={styles.metricLabel}>Total Conversations</Text>
          </View>
          
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{summary.guestJoinRate}%</Text>
            <Text style={styles.metricLabel}>Guest Join Rate</Text>
          </View>
          
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{summary.reservationJoinRate}%</Text>
            <Text style={styles.metricLabel}>Reservation Join Rate</Text>
          </View>
          
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{summary.realNameRate}%</Text>
            <Text style={styles.metricLabel}>Real Name Rate</Text>
          </View>
        </View>

        <View style={styles.issuesContainer}>
          <Text style={styles.issuesTitle}>🚨 Issues Found:</Text>
          {issues.missingGuests > 0 && (
            <Text style={styles.issueText}>• {issues.missingGuests} conversations missing guest data</Text>
          )}
          {issues.missingReservations > 0 && (
            <Text style={styles.issueText}>• {issues.missingReservations} conversations missing reservation data</Text>
          )}
          {issues.genericNames > 0 && (
            <Text style={styles.issueText}>• {issues.genericNames} conversations with generic names</Text>
          )}
          {issues.missingMessages > 0 && (
            <Text style={styles.issueText}>• {issues.missingMessages} conversations missing last message</Text>
          )}
        </View>
      </View>
    );
  };

  const renderSampleData = () => {
    if (diagnosticData.status === 'NO_DATA') return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔍 Sample Conversations</Text>
        {diagnosticData.sampleConversations.map((conv, index) => (
          <View key={index} style={styles.sampleItem}>
            <Text style={styles.sampleTitle}>Conversation {index + 1}</Text>
            <Text style={styles.sampleText}>ID: {conv.id}</Text>
            <Text style={styles.sampleText}>Guest ID: {conv.guestId}</Text>
            <Text style={styles.sampleText}>Name: {conv.guestName}</Text>
            <Text style={styles.sampleText}>Platform: {conv.platform}</Text>
            <Text style={styles.sampleText}>Has Guest: {conv.hasGuest ? '✅' : '❌'}</Text>
            <Text style={styles.sampleText}>Has Reservation: {conv.hasReservation ? '✅' : '❌'}</Text>
            <Text style={styles.sampleText}>Last Message: {conv.lastMessage?.substring(0, 50)}...</Text>
            
            {conv.guestData && (
              <View style={styles.nestedData}>
                <Text style={styles.nestedTitle}>Guest Data:</Text>
                <Text style={styles.nestedText}>ID: {conv.guestData.id}</Text>
                <Text style={styles.nestedText}>Name: {conv.guestData.fullName}</Text>
                <Text style={styles.nestedText}>Email: {conv.guestData.email}</Text>
              </View>
            )}
            
            {conv.reservationData && (
              <View style={styles.nestedData}>
                <Text style={styles.nestedTitle}>Reservation Data:</Text>
                <Text style={styles.nestedText}>ID: {conv.reservationData.id}</Text>
                <Text style={styles.nestedText}>Check-in: {conv.reservationData.checkIn}</Text>
                <Text style={styles.nestedText}>Status: {conv.reservationData.status}</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderIdAnalysis = () => {
    if (diagnosticData.status === 'NO_DATA') return null;

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔑 ID Analysis</Text>
        {diagnosticData.guestIdAnalysis.map((analysis, index) => (
          <View key={index} style={styles.idAnalysisItem}>
            <Text style={styles.idAnalysisText}>Conv {analysis.conversationId}:</Text>
            <Text style={styles.idAnalysisText}>  Guest ID: {analysis.guestId} ({analysis.guestIdType})</Text>
            <Text style={styles.idAnalysisText}>  Guest ID String: "{analysis.guestIdString}"</Text>
            <Text style={styles.idAnalysisText}>  Has Guest: {analysis.hasGuest ? '✅' : '❌'}</Text>
            <Text style={styles.idAnalysisText}>  Name: {analysis.guestName}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔧 Data Diagnostic</Text>
      {renderSummary()}
      {renderSampleData()}
      {renderIdAnalysis()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  text: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  metricsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metric: {
    alignItems: 'center',
    minWidth: '45%',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  metricLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  issuesContainer: {
    marginTop: 12,
  },
  issuesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.error,
    marginBottom: 8,
  },
  issueText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  sampleItem: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  sampleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  sampleText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  nestedData: {
    marginTop: 8,
    padding: 8,
    backgroundColor: colors.card,
    borderRadius: 6,
  },
  nestedTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  nestedText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  idAnalysisItem: {
    marginBottom: 12,
    padding: 8,
    backgroundColor: colors.background,
    borderRadius: 6,
  },
  idAnalysisText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'monospace',
  },
});