# Intégration Hostaway API

Cette implémentation fournit une intégration complète avec l'API Hostaway pour votre application de messagerie centralisée.

## 🚀 Configuration Rapide

### 1. Variables d'Environnement

Ajoutez ces variables à votre fichier `.env` :

```env
HOSTAWAY_ACCOUNT_ID=your_account_id_here
HOSTAWAY_API_KEY=your_api_secret_key_here
```

### 2. Test de Connexion

Testez votre configuration avec :

```bash
npx tsx backend/test-hostaway.ts
```

## 📁 Structure des Fichiers

```
backend/
├── services/
│   ├── hostaway-api.ts          # Service API principal
│   └── hostaway-auth.ts         # Gestion OAuth2
├── utils/
│   └── hostaway-transformers.ts # Transformation des données
├── types/
│   └── hostaway.ts              # Types TypeScript Hostaway
└── trpc/
    └── routes/hostaway/
        ├── test/route.ts        # Route de test
        ├── conversations/route.ts # Routes conversations
        ├── guests/route.ts      # Routes guests
        └── reservations/route.ts # Routes réservations
```

## 🔧 Utilisation des Routes TRPC

### Test de Connexion

```typescript
const testResult = await trpc.hostaway.test.query();
console.log(testResult.success); // true si connexion OK
```

### Conversations

```typescript
// Lister les conversations
const { conversations } = await trpc.hostaway.conversations.list.query({
  limit: 50,
  offset: 0,
});

// Récupérer les messages d'une conversation
const { messages } = await trpc.hostaway.conversations.messages.query({
  conversationId: 123456,
  limit: 50,
  offset: 0,
});

// Envoyer un message
await trpc.hostaway.conversations.sendMessage.mutate({
  conversationId: 123456,
  message: "Merci pour votre message !",
});
```

### Guests

```typescript
// Lister les guests
const { guests } = await trpc.hostaway.guests.list.query({
  limit: 50,
  offset: 0,
});

// Récupérer un guest spécifique
const { guest } = await trpc.hostaway.guests.get.query({
  guestId: 789012,
});
```

### Réservations

```typescript
// Lister les réservations
const { reservations } = await trpc.hostaway.reservations.list.query({
  limit: 50,
  offset: 0,
});

// Récupérer une réservation spécifique
const { reservation } = await trpc.hostaway.reservations.get.query({
  reservationId: 345678,
});
```

## ⚠️ Points Critiques

### 1. Paramètres Obligatoires

- **Messages** : `includeScheduledMessages=1` est OBLIGATOIRE pour récupérer tous les messages
- **Réservations/Guests** : `includeResources=1` est nécessaire pour les données complètes

### 2. Authentification

- Les tokens OAuth2 ont une durée de vie de **24 mois**
- Le service gère automatiquement le renouvellement des tokens
- Retry automatique sur les erreurs 403 (token expiré)

### 3. Rate Limiting

- Retry automatique avec backoff sur les erreurs 429
- Délai de 2 secondes avant retry

## 🔄 Transformation des Données

Les données Hostaway sont automatiquement transformées vers le format interne de l'application :

- **Conversations** : `HostawayConversation` → `Conversation`
- **Messages** : `HostawayMessage` → `Message`
- **Guests** : `HostawayGuest` → `Guest`
- **Réservations** : `HostawayReservation` → `Reservation`

## 🐛 Dépannage

### Erreur 403 (Accès refusé)
- Vérifiez votre `HOSTAWAY_API_KEY`
- Vérifiez les permissions de votre compte Hostaway

### Erreur 401 (Non autorisé)
- Vérifiez votre `HOSTAWAY_ACCOUNT_ID`
- Vérifiez votre `HOSTAWAY_API_KEY`

### Pas de messages récupérés
- Assurez-vous que `includeScheduledMessages=1` est utilisé
- Vérifiez que la conversation contient bien des messages

### Données incomplètes
- Assurez-vous que `includeResources=1` est utilisé
- Certains champs peuvent être vides selon la configuration Hostaway

## 📊 Monitoring

Tous les appels API sont loggés avec :
- Nombre d'éléments récupérés
- Erreurs détaillées
- Temps de réponse
- Informations de debug

## 🔮 Prochaines Étapes

1. **Webhooks** : Implémentation des webhooks temps réel
2. **Cache** : Mise en cache des données fréquemment utilisées
3. **Sync** : Synchronisation bidirectionnelle des données
4. **Analytics** : Métriques et analytics des conversations

## 📞 Support

En cas de problème :
1. Vérifiez les logs de l'application
2. Testez avec `backend/test-hostaway.ts`
3. Consultez la documentation Hostaway API
4. Contactez le support technique