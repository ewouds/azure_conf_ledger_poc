import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { ConfidentialLedgerService } from './services/ledgerService.js';

const app = express();
const port = config.server.port || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize the ledger service
const ledgerService = new ConfidentialLedgerService();

// Basic health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const status = await ledgerService.getLedgerStatus();
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      ledger: status,
      endpoints: {
        ledgerEndpoint: config.ledger.endpoint,
        identityServiceEndpoint: config.ledger.identityServiceEndpoint
      }
    });
  } catch (error: any) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Get ledger information
app.get('/api/ledger/info', async (req, res) => {
  try {
    const status = await ledgerService.getLedgerStatus();
    res.json({
      success: true,
      data: status,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Write audit entry to the ledger
app.post('/api/audit/write', async (req, res) => {
  try {
    const { action, userId, resourceId, details, collection = 'audit-logs' } = req.body;

    if (!action || !userId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: action and userId are required',
        timestamp: new Date().toISOString()
      });
    }

    const auditEntry = {
      action,
      userId,
      resourceId: resourceId || 'N/A',
      details: details || {},
      timestamp: new Date().toISOString(),
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || 'Unknown'
    };

    const result = await ledgerService.writeAuditEntry(auditEntry, collection);
    
    res.json({
      success: true,
      data: {
        transactionId: result.transactionId,
        auditEntry: auditEntry,
        collection: collection
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Query audit entries from the ledger
app.get('/api/audit/query', async (req, res) => {
  try {
    const { collection = 'audit-logs', fromTransactionId } = req.query;
    
    const entries = await ledgerService.queryAuditEntries(
      collection as string, 
      fromTransactionId as string
    );
    
    res.json({
      success: true,
      data: {
        entries: entries,
        count: entries.length,
        collection: collection,
        fromTransactionId: fromTransactionId || null
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Verify transaction integrity
app.get('/api/verify/:transactionId', async (req, res) => {
  try {
    const { transactionId } = req.params;
    
    if (!transactionId) {
      return res.status(400).json({
        success: false,
        error: 'Transaction ID is required',
        timestamp: new Date().toISOString()
      });
    }

    const verification = await ledgerService.verifyTransaction(transactionId);
    
    res.json({
      success: true,
      data: verification,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Demo endpoints for different use cases

// Financial transaction logging
app.post('/api/demo/financial-transaction', async (req, res) => {
  try {
    const { amount, fromAccount, toAccount, transactionType = 'transfer' } = req.body;

    if (!amount || !fromAccount || !toAccount) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: amount, fromAccount, toAccount',
        timestamp: new Date().toISOString()
      });
    }

    const auditEntry = {
      action: 'financial_transaction',
      userId: 'system',
      resourceId: `transaction_${Date.now()}`,
      details: {
        transactionType,
        amount: parseFloat(amount),
        fromAccount,
        toAccount,
        currency: 'USD',
        complianceLevel: 'SOX',
        regulatoryRequirement: 'Financial record keeping'
      },
      timestamp: new Date().toISOString()
    };

    const result = await ledgerService.writeAuditEntry(auditEntry, 'financial-audit');
    
    res.json({
      success: true,
      data: {
        transactionId: result.transactionId,
        auditEntry: auditEntry,
        collection: 'financial-audit',
        compliance: 'SOX compliant audit trail created'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Security incident logging
app.post('/api/demo/security-incident', async (req, res) => {
  try {
    const { incidentType, severity, description, affectedSystems } = req.body;

    if (!incidentType || !severity) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: incidentType, severity',
        timestamp: new Date().toISOString()
      });
    }

    const auditEntry = {
      action: 'security_incident',
      userId: 'security_team',
      resourceId: `incident_${Date.now()}`,
      details: {
        incidentType,
        severity,
        description: description || 'Security incident reported',
        affectedSystems: affectedSystems || [],
        responseTime: new Date().toISOString(),
        complianceFramework: 'ISO 27001',
        category: 'cybersecurity'
      },
      timestamp: new Date().toISOString()
    };

    const result = await ledgerService.writeAuditEntry(auditEntry, 'security-audit');
    
    res.json({
      success: true,
      data: {
        transactionId: result.transactionId,
        auditEntry: auditEntry,
        collection: 'security-audit',
        compliance: 'ISO 27001 compliant incident trail created'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Data access logging (GDPR/Privacy compliance)
app.post('/api/demo/data-access', async (req, res) => {
  try {
    const { dataType, purpose, userRole, dataSubject } = req.body;

    if (!dataType || !purpose || !userRole) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: dataType, purpose, userRole',
        timestamp: new Date().toISOString()
      });
    }

    const auditEntry = {
      action: 'data_access',
      userId: req.body.userId || 'user_' + Date.now(),
      resourceId: `data_access_${Date.now()}`,
      details: {
        dataType,
        purpose,
        userRole,
        dataSubject: dataSubject || 'unknown',
        accessMethod: 'API',
        legalBasis: 'legitimate_interest',
        complianceFramework: 'GDPR',
        retentionPeriod: '7_years',
        ipAddress: req.ip || req.connection.remoteAddress
      },
      timestamp: new Date().toISOString()
    };

    const result = await ledgerService.writeAuditEntry(auditEntry, 'privacy-audit');
    
    res.json({
      success: true,
      data: {
        transactionId: result.transactionId,
        auditEntry: auditEntry,
        collection: 'privacy-audit',
        compliance: 'GDPR compliant data access trail created'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// List all available endpoints
app.get('/api/endpoints', (req, res) => {
  const endpoints = [
    {
      method: 'GET',
      path: '/api/health',
      description: 'Check API and ledger health status'
    },
    {
      method: 'GET',
      path: '/api/ledger/info',
      description: 'Get detailed ledger information'
    },
    {
      method: 'POST',
      path: '/api/audit/write',
      description: 'Write a custom audit entry to the ledger',
      body: {
        action: 'string (required)',
        userId: 'string (required)',
        resourceId: 'string (optional)',
        details: 'object (optional)',
        collection: 'string (optional, defaults to "audit-logs")'
      }
    },
    {
      method: 'GET',
      path: '/api/audit/query?collection=audit-logs&fromTransactionId=1.1',
      description: 'Query audit entries from the ledger'
    },
    {
      method: 'GET',
      path: '/api/verify/{transactionId}',
      description: 'Verify transaction integrity and get cryptographic proof'
    },
    {
      method: 'POST',
      path: '/api/demo/financial-transaction',
      description: 'Log a financial transaction (SOX compliance demo)',
      body: {
        amount: 'number (required)',
        fromAccount: 'string (required)',
        toAccount: 'string (required)',
        transactionType: 'string (optional, defaults to "transfer")'
      }
    },
    {
      method: 'POST',
      path: '/api/demo/security-incident',
      description: 'Log a security incident (ISO 27001 compliance demo)',
      body: {
        incidentType: 'string (required)',
        severity: 'string (required)',
        description: 'string (optional)',
        affectedSystems: 'array (optional)'
      }
    },
    {
      method: 'POST',
      path: '/api/demo/data-access',
      description: 'Log data access activity (GDPR compliance demo)',
      body: {
        dataType: 'string (required)',
        purpose: 'string (required)',
        userRole: 'string (required)',
        dataSubject: 'string (optional)',
        userId: 'string (optional)'
      }
    }
  ];

  res.json({
    success: true,
    data: {
      endpoints: endpoints,
      baseUrl: `http://localhost:${port}`,
      documentation: 'Use these endpoints to demonstrate Azure Confidential Ledger functionalities'
    },
    timestamp: new Date().toISOString()
  });
});

// Root endpoint with basic info
app.get('/', (req, res) => {
  res.json({
    service: 'Azure Confidential Ledger Demo API',
    version: '1.0.0',
    description: 'REST API for demonstrating Azure Confidential Ledger audit logging capabilities',
    endpoints: `/api/endpoints`,
    health: `/api/health`,
    ledgerEndpoint: config.ledger.endpoint,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
    availableEndpoints: '/api/endpoints',
    timestamp: new Date().toISOString()
  });
});

// Start the server
const server = app.listen(port, () => {
  console.log(`🚀 Azure Confidential Ledger Demo API running on http://localhost:${port}`);
  console.log(`📋 Available endpoints: http://localhost:${port}/api/endpoints`);
  console.log(`💚 Health check: http://localhost:${port}/api/health`);
  console.log(`🔐 Ledger endpoint: ${config.ledger.endpoint}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

export default app;