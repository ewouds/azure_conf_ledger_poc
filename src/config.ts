import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file in the root directory
dotenv.config({ path: path.join(process.cwd(), '.env') });

interface AzureConfig {
  tenantId: string;
  clientId: string;
  clientSecret?: string;
}

interface LedgerConfig {
  endpoint: string;
  identityServiceEndpoint: string;
}

interface ServerConfig {
  port: number;
  nodeEnv: string;
}

interface Config {
  azure: AzureConfig;
  ledger: LedgerConfig;
  server: ServerConfig;
}

export const config: Config = {
  azure: {
    tenantId: process.env.AZURE_TENANT_ID || '',
    clientId: process.env.AZURE_CLIENT_ID || '',
    clientSecret: process.env.AZURE_CLIENT_SECRET,
  },
  ledger: {
    endpoint: process.env.LEDGER_ENDPOINT || '',
    identityServiceEndpoint: process.env.IDENTITY_SERVICE_ENDPOINT || '',
  },
  server: {
    port: parseInt(process.env.PORT || '3001', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  },
};

// Validate required configuration
const requiredEnvVars = [
  'AZURE_TENANT_ID',
  'AZURE_CLIENT_ID', 
  'LEDGER_ENDPOINT',
  'IDENTITY_SERVICE_ENDPOINT'
];

const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingVars);
  console.error('Please check your .env file and ensure all required variables are set.');
  process.exit(1);
}

console.log('✅ Configuration loaded successfully');
console.log(`   Ledger endpoint: ${config.ledger.endpoint}`);
console.log(`   Identity service: ${config.ledger.identityServiceEndpoint}`);
console.log(`   Server port: ${config.server.port}`);