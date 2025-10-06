import * as ConfidentialLedgerPkg from '@azure-rest/confidential-ledger';
import { AzureCliCredential, ClientSecretCredential, DefaultAzureCredential } from '@azure/identity';
import { config } from '../config.js';

const ConfidentialLedgerClient = ConfidentialLedgerPkg.default;

export interface AuditEntry {
  action: string;
  userId: string;
  resourceId?: string;
  timestamp: string;
  details?: any;
  transactionId?: string;
}

export interface WriteResult {
  transactionId: string;
  success: boolean;
  timestamp: string;
}

export interface VerificationResult {
  transactionId: string;
  isValid: boolean;
  receipt?: any;
  error?: string;
  verifiedAt: string;
}

export interface LedgerStatus {
  isHealthy: boolean;
  ledgerId: string;
  status: string;
  checkedAt: string;
  details?: any;
}

export class ConfidentialLedgerService {
  private client: any;
  private credential: DefaultAzureCredential | ClientSecretCredential | AzureCliCredential;

  constructor() {
    console.log('🔐 Initializing Azure credentials...');
    
    if (config.azure.clientSecret) {
      console.log('Using ClientSecretCredential with client ID:', config.azure.clientId);
      this.credential = new ClientSecretCredential(
        config.azure.tenantId,
        config.azure.clientId,
        config.azure.clientSecret
      );
    } else {
      try {
        this.credential = new AzureCliCredential();
        console.log('Using AzureCliCredential (explicit Azure CLI)');
      } catch (cliError) {
        console.warn('AzureCliCredential failed, trying DefaultAzureCredential:', cliError);
        this.credential = new DefaultAzureCredential();
        console.log('Using DefaultAzureCredential (Azure CLI, Managed Identity, etc.)');
      }
    }

    this.client = null;
  }

  private async ensureClient(): Promise<void> {
    if (this.client) return;

    try {
      let ledgerTlsCertificate;
      
      try {
        const response = await fetch(config.ledger.identityServiceEndpoint);
        const identity = await response.json();
        ledgerTlsCertificate = identity.ledgerTlsCertificate;
        console.log('✅ Retrieved TLS certificate from identity service');
      } catch (identityError: any) {
        console.warn('⚠️ Failed to get ledger identity:', identityError.message);
        ledgerTlsCertificate = undefined;
      }

      const clientFactory = typeof ConfidentialLedgerClient === 'function' 
        ? ConfidentialLedgerClient 
        : (ConfidentialLedgerClient as any).default;
      
      this.client = clientFactory(
        config.ledger.endpoint,
        ledgerTlsCertificate,
        this.credential,
        {
          userAgentOptions: {
            userAgentPrefix: 'azure-confidential-ledger-demo/1.0.0',
          },
          retryOptions: {
            maxRetries: 3,
            retryDelayInMs: 1000,
          },
        }
      );

      console.log('✅ Azure Confidential Ledger client initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize Confidential Ledger client:', error);
      throw new Error(`Failed to initialize ledger client: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async writeAuditEntry(entry: AuditEntry, collection: string = 'audit-logs'): Promise<WriteResult> {
    await this.ensureClient();
    
    try {
      console.log(`Writing audit entry to collection: ${collection}`);
      
      const entryData = {
        ...entry,
        timestamp: entry.timestamp || new Date().toISOString(),
      };

      console.log('Writing entry data:', JSON.stringify(entryData, null, 2));

      const requestBody: any = {
        contents: JSON.stringify(entryData),
      };

      if (collection && collection !== 'audit-logs') {
        requestBody.collectionId = collection;
        console.log(`Using custom collection: ${collection}`);
      } else {
        console.log('Using default collection (no collectionId specified)');
      }

      const response = await this.client.path('/app/transactions').post({
        body: requestBody,
      });

      if (response.status !== '200' && response.status !== '201') {
        throw new Error(`Failed to write entry: ${response.status} ${JSON.stringify(response.body)}`);
      }

      const result = response.body as any;
      const transactionId = result.transactionId || 
                           result.id || 
                           result.transaction_id ||
                           response.headers?.['x-ms-ccf-transaction-id'] ||
                           response.headers?.['location']?.split('/').pop() ||
                           `${Date.now()}`;
      
      console.log(`Successfully wrote entry with transaction ID: ${transactionId}`);
      
      return {
        transactionId,
        success: true,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error writing audit entry:', error);
      throw new Error(`Failed to write audit entry: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async queryAuditEntries(collection: string = 'audit-logs', fromTransactionId?: string): Promise<AuditEntry[]> {
    await this.ensureClient();
    
    try {
      console.log(`Querying audit entries from collection: ${collection}`);
      
      const queryParams: any = {};
      
      if (collection && collection !== 'audit-logs') {
        queryParams.collectionId = collection;
      }
      
      if (fromTransactionId) {
        queryParams.fromTransactionId = fromTransactionId;
      }

      console.log('Query parameters:', queryParams);

      const response = await this.client.path('/app/transactions').get({
        queryParameters: queryParams,
      });

      console.log(`Query response status: ${response.status}`);
      console.log('Query response body:', JSON.stringify(response.body, null, 2));

      if (response.status !== '200') {
        throw new Error(`Failed to query entries: ${response.status} ${JSON.stringify(response.body)}`);
      }

      const result = response.body as any;
      const entries: AuditEntry[] = [];

      // The response structure might be different - let's check for various formats
      const entriesArray = result.entries || result.value || result;

      if (Array.isArray(entriesArray)) {
        for (const entry of entriesArray) {
          try {
            if (entry.contents) {
              const parsedContent = JSON.parse(entry.contents);
              entries.push({
                ...parsedContent,
                transactionId: entry.transactionId,
              });
            } else {
              console.warn('Entry without contents:', entry);
            }
          } catch (parseError) {
            console.warn(`Failed to parse entry: ${entry.transactionId}`, parseError);
          }
        }
      } else {
        console.log('No entries array found in response, checking for direct entry format');
        // Check if result is a single entry
        if (result.contents) {
          try {
            const parsedContent = JSON.parse(result.contents);
            entries.push({
              ...parsedContent,
              transactionId: result.transactionId,
            });
          } catch (parseError) {
            console.warn('Failed to parse single entry', parseError);
          }
        }
      }

      console.log(`Retrieved ${entries.length} audit entries`);
      return entries;
    } catch (error) {
      console.error('Error querying audit entries:', error);
      throw new Error(`Failed to query audit entries: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async verifyTransaction(transactionId: string): Promise<VerificationResult> {
    await this.ensureClient();
    
    try {
      console.log(`Verifying transaction: ${transactionId}`);
      
      const response = await this.client.path('/app/transactions/{transactionId}/receipt', transactionId).get();

      if (response.status !== '200') {
        throw new Error(`Failed to get receipt: ${response.status} ${JSON.stringify(response.body)}`);
      }

      const receipt = response.body as any;
      
      return {
        transactionId,
        isValid: true,
        receipt,
        verifiedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error verifying transaction:', error);
      return {
        transactionId,
        isValid: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        verifiedAt: new Date().toISOString(),
      };
    }
  }

  async getLedgerStatus(): Promise<LedgerStatus> {
    await this.ensureClient();
    
    try {
      const response = await this.client.path('/app/collections').get();

      if (response.status !== '200') {
        throw new Error(`Failed to get ledger status: ${response.status}`);
      }

      const result = response.body as any;
      
      return {
        isHealthy: true,
        ledgerId: 'connected',
        status: 'healthy',
        checkedAt: new Date().toISOString(),
        details: {
          collections: result.collections || [],
          endpoint: config.ledger.endpoint
        }
      };
    } catch (error: any) {
      console.error('Error getting ledger status:', error);
      
      const authDetails = {
        tenantId: config.azure.tenantId,
        clientId: config.azure.clientId,
        hasClientSecret: !!config.azure.clientSecret,
        endpoint: config.ledger.endpoint
      };
      console.log('Authentication details:', authDetails);
      
      throw new Error(`Failed to get ledger status: ${error.message || error}`);
    }
  }
}