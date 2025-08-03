import axios from 'axios';
import { z } from 'zod';

// Types pour l'authentification
export const HostawayTokenSchema = z.object({
  token_type: z.string(),
  expires_in: z.number(),
  access_token: z.string(),
});

export type HostawayToken = z.infer<typeof HostawayTokenSchema>;

export interface HostawayAuthConfig {
  accountId: string;
  clientSecret: string;
  baseUrl?: string;
}

export interface StoredToken {
  accessToken: string;
  expiresAt: Date;
  accountId: string;
}

export class HostawayAuthService {
  private config: HostawayAuthConfig;
  private baseUrl: string;
  private tokenStorage: Map<string, StoredToken> = new Map();

  constructor(config: HostawayAuthConfig) {
    this.config = config;
    this.baseUrl = config.baseUrl || 'https://api.hostaway.com/v1';
  }

  /**
   * Génère un nouveau token d'accès OAuth2
   * Utilise d'abord les paramètres dans le body (comme montré dans la doc), puis fallback vers HTTP Basic Auth
   */
  async generateAccessToken(): Promise<HostawayToken> {
    // Additional validation
    if (!this.config.accountId || !this.config.clientSecret) {
      throw new Error('Account ID et Client Secret sont requis');
    }
    
    console.log('🔐 Tentative d\'authentification Hostaway...');
    console.log('📋 Configuration:', {
      accountId: this.config.accountId,
      baseUrl: this.baseUrl,
      hasClientSecret: !!this.config.clientSecret,
      clientSecretLength: this.config.clientSecret?.length || 0
    });

    // Méthode 1: Credentials dans le body (comme montré dans la documentation Hostaway)
    try {
      console.log('🔄 Tentative 1: Credentials dans le body (doc-first)...');
      return await this.tryBodyAuth();
    } catch (error: any) {
      console.log('❌ Body Auth échoué, tentative avec HTTP Basic Auth...');
      
      // Méthode 2: HTTP Basic Authentication (fallback)
      try {
        console.log('🔄 Tentative 2: HTTP Basic Authentication...');
        return await this.tryBasicAuth();
      } catch (basicError: any) {
        console.error('❌ Les deux méthodes d\'authentification ont échoué');
        
        // Retourner l'erreur la plus informative
        const bodyAuthError = error.response?.data || error.message;
        const basicAuthError = basicError.response?.data || basicError.message;
        
        throw new Error(`Authentification échouée. Body Auth: ${bodyAuthError}. Basic Auth: ${basicAuthError}`);
      }
    }
  }

  /**
   * Méthode 2: HTTP Basic Authentication (fallback)
   */
  private async tryBasicAuth(): Promise<HostawayToken> {
    // Créer l'en-tête Authorization Basic
    const credentials = `${this.config.accountId}:${this.config.clientSecret}`;
    const basicAuth = Buffer.from(credentials).toString('base64');
    
    console.log('📤 Using HTTP Basic Auth with credentials:', {
      accountId: this.config.accountId,
      credentialsLength: credentials.length,
      basicAuthLength: basicAuth.length
    });
    
    const response = await axios.post(
      `${this.baseUrl}/accessTokens`,
      'grant_type=client_credentials&scope=general',
      {
        headers: {
          'Authorization': `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
      }
    );

    console.log('✅ HTTP Basic Auth réussi!');
    return this.processTokenResponse(response);
  }

  /**
   * Méthode 1: Credentials dans le body (comme montré dans la documentation)
   */
  private async tryBodyAuth(): Promise<HostawayToken> {
    // URL encode the parameters properly
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', this.config.accountId);
    params.append('client_secret', this.config.clientSecret);
    params.append('scope', 'general');
    
    const requestBody = params.toString();
    console.log('📤 Request body (masked):', requestBody.replace(/client_secret=[^&]+/, 'client_secret=***MASKED***'));
    console.log('📤 Exact request body format:', `grant_type=client_credentials&client_id=${this.config.accountId}&client_secret=***MASKED***&scope=general`);
    
    const response = await axios.post(
      `${this.baseUrl}/accessTokens`,
      requestBody,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Cache-Control': 'no-cache',
        },
      }
    );

    console.log('✅ Body Auth réussi!');
    return this.processTokenResponse(response);
  }

  /**
   * Traite la réponse du token et la stocke
   */
  private processTokenResponse(response: any): HostawayToken {
    console.log('✅ Réponse reçue:', {
      status: response.status,
      statusText: response.statusText,
      dataKeys: Object.keys(response.data || {})
    });

    const token = HostawayTokenSchema.parse(response.data);
    
    // Stocker le token avec sa date d'expiration
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + token.expires_in);
    
    this.tokenStorage.set(this.config.accountId, {
      accessToken: token.access_token,
      expiresAt,
      accountId: this.config.accountId,
    });

    console.log(`✅ Token généré pour le compte ${this.config.accountId}, expire le ${expiresAt.toISOString()}`);
    
    return token;
  }

  /**
   * Récupère un token valide, en génère un nouveau si nécessaire
   */
  async getValidToken(): Promise<string> {
    const storedToken = this.tokenStorage.get(this.config.accountId);
    
    // Vérifier si le token existe et est encore valide (avec une marge de 5 minutes)
    if (storedToken) {
      const now = new Date();
      const expiryWithMargin = new Date(storedToken.expiresAt);
      expiryWithMargin.setMinutes(expiryWithMargin.getMinutes() - 5);
      
      if (now < expiryWithMargin) {
        return storedToken.accessToken;
      }
    }

    // Générer un nouveau token
    console.log('Token expiré ou inexistant, génération d\'un nouveau token...');
    const newToken = await this.generateAccessToken();
    return newToken.access_token;
  }

  /**
   * Révoque un token
   */
  async revokeToken(token: string): Promise<void> {
    try {
      await axios.delete(`${this.baseUrl}/accessTokens`, {
        params: { token },
        headers: {
          'Cache-Control': 'no-cache',
        },
      });
      
      this.tokenStorage.delete(this.config.accountId);
      console.log('Token révoqué avec succès');
    } catch (error) {
      console.error('Erreur lors de la révocation du token:', error);
      throw error;
    }
  }

  /**
   * Nettoie le cache de tokens expirés
   */
  cleanupExpiredTokens(): void {
    const now = new Date();
    for (const [accountId, token] of this.tokenStorage.entries()) {
      if (now > token.expiresAt) {
        this.tokenStorage.delete(accountId);
      }
    }
  }
}