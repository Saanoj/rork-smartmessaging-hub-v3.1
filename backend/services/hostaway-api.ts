import axios, { AxiosInstance, AxiosError } from 'axios';
import { z } from 'zod';
import { HostawayAuthService } from './hostaway-auth';
import { 
  HostawayApiResponse, 
  HostawayConversation, 
  HostawayMessage, 
  HostawayReservation,
  HostawayGuest,
  HostawayListing,
  HostawayWebhook
} from '../types/hostaway';

export interface HostawayConfig {
  accountId: string;
  apiKey: string;
  accessToken?: string;
}

export class HostawayApiService {
  private authService?: HostawayAuthService;
  private axiosInstance: AxiosInstance;
  private config: HostawayConfig;
  private baseUrl = 'https://api.hostaway.com/v1';

  constructor(config: HostawayConfig) {
    this.config = config;
    
    // Créer une instance Axios avec configuration de base
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/json',
      },
    });

    // Intercepteur pour ajouter l'authentification à chaque requête
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        // Toujours utiliser OAuth2 Client Credentials via HostawayAuthService
        console.log('🔐 Utilisation d\'OAuth2 Client Credentials...');
        if (!this.authService) {
          this.authService = new HostawayAuthService({
            accountId: this.config.accountId,
            clientSecret: this.config.apiKey, // L'API key est le client_secret
          });
        }
        const token = await this.authService.getValidToken();
        config.headers.Authorization = `Bearer ${token}`;
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Intercepteur pour gérer les erreurs et le retry automatique
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;
        
        if (!originalRequest) {
          return Promise.reject(error);
        }

        // Rafraîchir le token sur 401 ou 403, une seule fois
        if ((error.response?.status === 401 || error.response?.status === 403) 
            && !originalRequest.headers['X-Retry-Count'] && this.authService) {
          console.log(`Erreur ${error.response?.status} détectée, régénération du token...`);
          originalRequest.headers['X-Retry-Count'] = '1';
          
          const newToken = await this.authService.generateAccessToken();
          originalRequest.headers.Authorization = `Bearer ${newToken.access_token}`;
          
          return this.axiosInstance(originalRequest);
        }

        // Si erreur 429 (rate limit), implémenter un retry avec backoff
        if (error.response?.status === 429 && !originalRequest.headers['X-Rate-Limit-Retry']) {
          console.log('Rate limit atteint, attente avant retry...');
          originalRequest.headers['X-Rate-Limit-Retry'] = '1';
          
          // Attendre 2 secondes avant de réessayer
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          return this.axiosInstance(originalRequest);
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * CONVERSATIONS - Récupérer toutes les conversations
   */
  async getConversations(
    limit: number = 50, 
    offset: number = 0,
    includeResources: boolean = true,
    includeLastMessage: boolean = true
  ): Promise<HostawayApiResponse<HostawayConversation[]>> {
    try {
      const params: Record<string, any> = {
        limit,
        offset,
      };
      
      // CRITICAL: These parameters are essential for complete data
      if (includeResources) {
        params.includeResources = 1;
      }
      
      if (includeLastMessage) {
        params.includeLastMessage = 1;
      }
      
      console.log('🔗 Fetching conversations with params:', params);
      
      const response = await this.axiosInstance.get('/conversations', { params });

      console.log('🔍 RAW HOSTAWAY API RESPONSE:', {
        url: response.config.url,
        params: response.config.params,
        status: response.status,
        dataKeys: Object.keys(response.data),
        resultLength: response.data.result?.length,
        firstConversation: response.data.result?.[0],
        firstThreeConversations: response.data.result?.slice(0, 3).map((c: HostawayConversation) => ({
          id: c.id,
          guestId: c.guestId,
          guestName: c.guestName,
          lastMessage: c.lastMessage,
          channelId: c.channelId,
          channelName: c.channelName,
          hasLastMessage: !!c.lastMessage,
          lastMessageLength: c.lastMessage?.length || 0,
          reservationId: c.reservationId,
          listingId: c.listingId,
          listingName: c.listingName
        }))
      });

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des conversations:', error);
      throw this.handleApiError(error);
    }
  }

  /**
   * MESSAGES - Récupérer les messages d'une conversation
   * CRITICAL: includeScheduledMessages=1 est OBLIGATOIRE pour avoir tous les messages
   */
  async getConversationMessages(
    conversationId: number,
    limit: number = 50,
    offset: number = 0,
    includeScheduledMessages: boolean = true
  ): Promise<HostawayApiResponse<HostawayMessage[]>> {
    try {
      const response = await this.axiosInstance.get(`/conversations/${conversationId}/messages`, {
        params: {
          limit,
          offset,
          includeScheduledMessages: includeScheduledMessages ? 1 : 0,
        },
      });

      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des messages pour la conversation ${conversationId}:`, error);
      throw this.handleApiError(error);
    }
  }

  /**
   * MESSAGES - Envoyer un message
   */
  async sendMessage(
    conversationId: number,
    message: string
  ): Promise<HostawayApiResponse<HostawayMessage>> {
    try {
      const response = await this.axiosInstance.post(
        `/conversations/${conversationId}/messages`,
        { body: message }
      );

      return response.data;
    } catch (error) {
      console.error(`Erreur lors de l'envoi du message pour la conversation ${conversationId}:`, error);
      throw this.handleApiError(error);
    }
  }

  /**
   * RESERVATIONS - Récupérer toutes les réservations
   * CRITICAL: includeResources=1 est nécessaire pour les données complètes
   */
  async getReservations(
    limit: number = 50,
    offset: number = 0,
    includeResources: boolean = true
  ): Promise<HostawayApiResponse<HostawayReservation[]>> {
    try {
      const response = await this.axiosInstance.get('/reservations', {
        params: {
          limit,
          offset,
          includeResources: includeResources ? 1 : 0,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des réservations:', error);
      throw this.handleApiError(error);
    }
  }

  /**
   * RESERVATIONS - Récupérer une réservation spécifique
   */
  async getReservation(
    reservationId: number,
    includeResources: boolean = true
  ): Promise<HostawayApiResponse<HostawayReservation>> {
    try {
      const response = await this.axiosInstance.get(`/reservations/${reservationId}`, {
        params: includeResources ? { includeResources: 1 } : undefined,
      });

      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la réservation ${reservationId}:`, error);
      throw this.handleApiError(error);
    }
  }

  /**
   * GUESTS - Récupérer tous les guests
   */
  async getGuests(
    limit: number = 50,
    offset: number = 0,
    includeResources: boolean = true
  ): Promise<HostawayApiResponse<HostawayGuest[]>> {
    try {
      const response = await this.axiosInstance.get('/users', {
        params: {
          limit,
          offset,
          includeResources: includeResources ? 1 : 0,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des guests:', error);
      throw this.handleApiError(error);
    }
  }

  /**
   * GUESTS - Récupérer un guest spécifique
   */
  async getGuest(
    guestId: number,
    includeResources: boolean = true
  ): Promise<HostawayApiResponse<HostawayGuest>> {
    try {
      const response = await this.axiosInstance.get(`/users/${guestId}`, {
        params: includeResources ? { includeResources: 1 } : undefined,
      });

      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du guest ${guestId}:`, error);
      throw this.handleApiError(error);
    }
  }

  /**
   * LISTINGS - Récupérer tous les listings
   */
  async getListings(
    limit: number = 50,
    offset: number = 0,
    includeResources: boolean = true
  ): Promise<HostawayApiResponse<HostawayListing[]>> {
    try {
      const response = await this.axiosInstance.get('/listings', {
        params: {
          limit,
          offset,
          includeResources: includeResources ? 1 : 0,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des listings:', error);
      throw this.handleApiError(error);
    }
  }

  /**
   * LISTINGS - Récupérer un listing spécifique
   */
  async getListing(
    listingId: number,
    includeResources: boolean = true
  ): Promise<HostawayApiResponse<HostawayListing>> {
    try {
      const response = await this.axiosInstance.get(`/listings/${listingId}`, {
        params: includeResources ? { includeResources: 1 } : undefined,
      });

      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du listing ${listingId}:`, error);
      throw this.handleApiError(error);
    }
  }

  /**
   * WEBHOOKS - Créer un webhook
   */
  async createWebhook(
    webhookData: Partial<HostawayWebhook>
  ): Promise<HostawayApiResponse<HostawayWebhook>> {
    try {
      const response = await this.axiosInstance.post('/webhooks', webhookData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création du webhook:', error);
      throw this.handleApiError(error);
    }
  }

  /**
   * Gestion centralisée des erreurs API
   */
  private handleApiError(error: unknown): Error {
    if (error instanceof AxiosError) {
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message;

      switch (status) {
        case 400:
          return new Error(`Requête invalide: ${message}`);
        case 401:
          return new Error(`Non autorisé: ${message}`);
        case 403:
          return new Error(`Accès refusé: ${message}`);
        case 404:
          return new Error(`Ressource non trouvée: ${message}`);
        case 429:
          return new Error(`Limite de taux dépassée: ${message}`);
        case 500:
          return new Error(`Erreur serveur Hostaway: ${message}`);
        default:
          return new Error(`Erreur API Hostaway: ${message}`);
      }
    }

    return error instanceof Error ? error : new Error('Erreur inconnue');
  }
}