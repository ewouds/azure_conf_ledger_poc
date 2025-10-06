# � Azure Confidential Ledger Demo

A comprehensive REST API demonstration of Azure Confidential Ledger capabilities for tamper-evident audit logging and compliance use cases.

## 🎯 Overview

This project demonstrates the core functionalities of **Azure Confidential Ledger** through a REST API server that provides:

- **Tamper-evident audit logging** with cryptographic verification
- **Compliance-ready endpoints** for SOX, ISO 27001, GDPR, and HIPAA
- **Manual API testing** using VS Code REST Client extension
- **Real Azure Confidential Ledger integration** (not mock implementation)

## 🏗 Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────────────────┐
│   REST Client   │────│   Express.js     │────│   Azure Confidential        │
│   (.http files) │    │   API Server     │    │   Ledger Service            │
│                 │    │   (Port 3002)    │    │                             │
└─────────────────┘    └──────────────────┘    └─────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** and npm
- **Azure CLI** (authenticated) or Service Principal credentials
- **VS Code** with REST Client extension (recommended)
- **Azure Confidential Ledger** instance

### 1. Setup Environment

```bash
# Clone and install dependencies
https://github.com/ewouds/azure_conf_ledger_poc.git
cd azure_conf_ledger_poc
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your Azure Confidential Ledger details
```

### 2. Configure Azure Credentials

**Option A: Azure CLI (Recommended for development)**

```bash
az login
az account set --subscription "your-subscription-id"
```

**Option B: Service Principal (Production)**

```bash
# Add to your .env file:
AZURE_TENANT_ID=your-tenant-id
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
```

### 3. Start the Server

```bash
npm run dev
```

**Expected Output:**

```
✅ Configuration loaded successfully
   Ledger endpoint: https://your-ledger.confidential-ledger.azure.com
   Identity service: https://identity.confidential-ledger.core.azure.com/ledgerIdentity/your-ledger
🔐 Initializing Azure credentials...
Using AzureCliCredential (explicit Azure CLI)
�🚀 Azure Confidential Ledger Demo API running on http://localhost:3002
📋 Available endpoints: http://localhost:3002/api/endpoints
💚 Health check: http://localhost:3002/api/health
```

## 🧪 Testing with REST Client

### Using VS Code REST Client Extension

1. **Install** the "REST Client" extension in VS Code
2. **Open** `azure-confidential-ledger-demo.http`
3. **Click** "Send Request" above any HTTP request

### Key Test Scenarios

#### 1. Health Check

```http
GET {{baseUrl}}/api/health
```

#### 2. Write Audit Entry

```http
POST {{baseUrl}}/api/audit/write
Content-Type: application/json

{
  "action": "user_login",
  "userId": "john.doe@company.com",
  "resourceId": "webapp-001",
  "details": {
    "loginMethod": "SSO",
    "ipAddress": "192.168.1.100"
  },
  "collection": "audit-logs"
}
```

#### 3. Query Audit Entries

```http
GET {{baseUrl}}/api/audit/query?collection=audit-logs
```

#### 4. Verify Transaction

```http
GET {{baseUrl}}/api/verify/2.136
```

## 📁 Project Structure

```
azure_conf_ledger_poc/
├── src/
│   ├── server.ts                 # Express.js REST API server
│   ├── config.ts                 # Environment configuration
│   └── services/
│       └── ledgerService.ts      # Azure Confidential Ledger integration
├── azure-confidential-ledger-demo.http  # REST Client test scenarios (20+)
├── package.json                  # Node.js dependencies and scripts
├── tsconfig.json                # TypeScript configuration
├── .env.example                 # Environment variables template
├── .gitignore                   # Git ignore rules
└── README.md                    # This file
```

## 🔧 API Endpoints

### Core Functionality

- `GET /api/health` - Health check and ledger status
- `GET /api/endpoints` - Complete API documentation
- `POST /api/audit/write` - Write audit entry to ledger
- `GET /api/audit/query` - Query audit entries with filtering
- `GET /api/verify/{transactionId}` - Verify transaction integrity

### Compliance Demos

- `POST /api/demo/financial-transaction` - SOX compliance demo
- `POST /api/demo/security-incident` - ISO 27001 compliance demo
- `POST /api/demo/data-access` - GDPR compliance demo

### Advanced Features

- **Collection Support** - Organize entries by purpose/compliance domain
- **Transaction Verification** - Cryptographic proof of integrity
- **Comprehensive Logging** - Debug and audit server operations
- **Error Handling** - Proper HTTP status codes and error messages

## 🛡 Security Features

### Tamper-Evident Storage

- **Cryptographic Sealing** - Each entry is cryptographically protected
- **Immutable Records** - No updates or deletions allowed
- **Audit Trail** - Complete history of all operations

### Azure Integration

- **Azure AD Authentication** - Enterprise identity integration
- **Managed Identity Support** - Secure credential-free authentication
- **TLS Encryption** - All communication encrypted in transit

### Compliance Ready

- **SOX** - Financial transaction audit trails
- **ISO 27001** - Security incident documentation
- **GDPR** - Data access and processing logs
- **HIPAA** - Healthcare data access auditing

## 🎯 Use Cases

### Financial Services

- Transaction logging for regulatory compliance
- Anti-fraud audit trails
- Regulatory reporting automation

### Healthcare

- Patient data access auditing
- HIPAA compliance documentation
- Medical device interaction logs

### Government & Enterprise

- Document access tracking
- Security incident response
- Employee activity monitoring

## 🧪 Test Scenarios (20+ Included)

The `azure-confidential-ledger-demo.http` file includes comprehensive test scenarios:

1. **Basic Operations** (Health, Write, Query, Verify)
2. **Compliance Demos** (Financial, Security, Privacy)
3. **Employee Scenarios** (Document access, System operations)
4. **Advanced Testing** (Pagination, Error handling, Multiple collections)
5. **Real-world Examples** (Healthcare, Government, Bulk processing)

## 🔬 Troubleshooting

### Common Issues

**Server won't start:**

- Check `.env` file exists and has correct values
- Verify Azure CLI authentication: `az account show`
- Ensure port 3002 is available

**Authentication errors:**

- Run `az login` to refresh Azure CLI credentials
- Check Azure Confidential Ledger permissions
- Verify tenant ID and subscription access

**Query returns empty results:**

- Ensure write operations complete successfully
- Check collection names match between write/query
- Verify transaction IDs in verification requests

### Debug Mode

```bash
# Enable detailed logging
NODE_ENV=development npm run dev
```

## 📊 Performance Characteristics

- **Write Latency**: ~100-500ms per transaction
- **Query Performance**: Sub-second for recent entries
- **Throughput**: Hundreds of transactions per second
- **Storage**: Unlimited with Azure scale

## 🚀 Production Deployment

### Environment Variables

```bash
# Production .env example
CONFIDENTIAL_LEDGER_ENDPOINT=https://prod-ledger.confidential-ledger.azure.com
CONFIDENTIAL_LEDGER_IDENTITY_SERVICE_ENDPOINT=https://identity.confidential-ledger.core.azure.com/ledgerIdentity/prod-ledger
AZURE_TENANT_ID=your-production-tenant-id
AZURE_CLIENT_ID=your-production-client-id
AZURE_CLIENT_SECRET=your-production-client-secret
PORT=443
NODE_ENV=production
```

### Deployment Options

- **Azure App Service** - Managed web app hosting
- **Azure Container Instances** - Containerized deployment
- **Azure Kubernetes Service** - Enterprise orchestration
- **Azure Functions** - Serverless event processing

## 📚 Additional Resources

- [Azure Confidential Ledger Documentation](https://docs.microsoft.com/azure/confidential-ledger/)
- [REST API Reference](https://docs.microsoft.com/rest/api/confidentialledger/)
- [SDK Documentation](https://docs.microsoft.com/javascript/api/overview/azure/confidential-ledger-rest-readme)
- [Compliance Best Practices](https://docs.microsoft.com/azure/confidential-ledger/concept-ledger)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎉 Demo Ready!

Your Azure Confidential Ledger demo is ready to showcase:

- ✅ Real tamper-evident logging
- ✅ Compliance-ready audit trails
- ✅ Enterprise-grade security
- ✅ Manual API testing capabilities

**Start the server and begin testing with the .http file!**

## 📋 What You Have

A complete REST API server that demonstrates Azure Confidential Ledger functionalities through manual API calls. Your ledger is configured as:

- **Ledger Type**: Private
- **Ledger Endpoint**: `https://xxx.confidential-ledger.azure.com`
- **Identity Service**: `https://identity.confidential-ledger.core.azure.com/ledgerIdentity/xxx`

## 🔧 Quick Setup

### 1. Start the Server

```bash
npm start
```

**Expected Output:**

```
✅ Configuration loaded successfully
🔐 Initializing Azure credentials...
Using AzureCliCredential (explicit Azure CLI)
🚀 Azure Confidential Ledger Demo API running on http://localhost:3002
📋 Available endpoints: http://localhost:3002/api/endpoints
💚 Health check: http://localhost:3002/api/health
```

### 2. Test Basic Connectivity

**PowerShell:**

```powershell
Invoke-RestMethod -Uri "http://localhost:3002/api/health" -Method GET
```

**Expected Response:**

```json
{
  "status": "healthy",
  "timestamp": "2025-10-06T...",
  "ledger": {
    "isHealthy": true,
    "status": "healthy"
  }
}
```

## 🎯 5-Minute Demo Script

### Test 1: Basic Health Check

```powershell
# Check if everything is working
Invoke-RestMethod -Uri "http://localhost:3002/api/health" -Method GET | ConvertTo-Json -Depth 5
```

### Test 2: Write Your First Audit Entry

```powershell
$auditEntry = @{
    action = "user_login"
    userId = "demo.user@company.com"
    resourceId = "webapp-dashboard"
    details = @{
        loginMethod = "Azure_AD"
        ipAddress = "192.168.1.100"
        userAgent = "Chrome/118.0"
    }
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3002/api/audit/write" -Method POST -Body $auditEntry -ContentType "application/json"
```

**Expected Response:**

```json
{
  "success": true,
  "data": {
    "transactionId": "2.85",
    "auditEntry": { ... },
    "collection": "audit-logs"
  }
}
```

### Test 3: Verify Transaction Integrity

```powershell
# Replace "2.85" with the actual transaction ID from Test 2
Invoke-RestMethod -Uri "http://localhost:3002/api/verify/2.85" -Method GET | ConvertTo-Json -Depth 5
```

### Test 4: Financial Compliance Demo

```powershell
$financialTx = @{
    amount = 15000.50
    fromAccount = "CORP-MAIN-001"
    toAccount = "VENDOR-PAY-456"
    transactionType = "payment"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3002/api/demo/financial-transaction" -Method POST -Body $financialTx -ContentType "application/json"
```

### Test 5: Security Incident Demo

```powershell
$securityIncident = @{
    incidentType = "unauthorized_access_attempt"
    severity = "high"
    description = "Multiple failed login attempts from suspicious IP"
    affectedSystems = @("web-app", "database")
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3002/api/demo/security-incident" -Method POST -Body $securityIncident -ContentType "application/json"
```

## 📊 Key Features Demonstrated

### ✅ Tamper-Evident Logging

- All entries are cryptographically sealed
- Transaction IDs prove chronological order
- Any tampering is immediately detectable

### ✅ Audit Trail Integrity

- Immutable record storage
- Cryptographic receipts for verification
- Complete transaction history

### ✅ Compliance Support

- **SOX**: Financial transaction logging
- **ISO 27001**: Security incident documentation
- **GDPR**: Data access audit trails

### ✅ Enterprise Integration

- REST API for easy integration
- JSON request/response format
- Scalable transaction processing

## 🛠 Tools for Testing

### Option 1: PowerShell (Recommended)

- Built into Windows
- All examples provided above
- Easy JSON formatting with `ConvertTo-Json`

### Option 2: Postman

1. Import the collection: `Azure_Confidential_Ledger_Demo.postman_collection.json`
2. Set base URL to `http://localhost:3002`
3. Run the predefined requests

### Option 3: curl

```bash
# Health check
curl -X GET "http://localhost:3002/api/health"

# Write audit entry
curl -X POST "http://localhost:3002/api/audit/write" \
  -H "Content-Type: application/json" \
  -d '{"action":"test","userId":"demo@test.com"}'
```

## 📈 Demo Value Proposition

### For Compliance Officers

- **Immutable Audit Trails**: Meets regulatory requirements
- **Cryptographic Proof**: Mathematical verification of data integrity
- **Automated Logging**: Reduces manual compliance work

### For Security Teams

- **Tamper Detection**: Immediate alerts on data modification attempts
- **Incident Documentation**: Immutable security event logging
- **Forensic Analysis**: Complete audit trail for investigations

### For IT Operations

- **API Integration**: Easy to integrate with existing systems
- **Scalable Solution**: Handles high transaction volumes
- **Cloud Native**: Leverages Azure's security and reliability

## 🎯 Common Use Cases

1. **Financial Services**: Transaction logging for SOX compliance
2. **Healthcare**: Patient data access auditing for HIPAA
3. **Government**: Document access for regulatory compliance
4. **Enterprise**: Employee activity monitoring and incident response

## 📞 Next Steps

1. **Test the API**: Use the demo script above
2. **Explore Endpoints**: Check `/api/endpoints` for full documentation
3. **Custom Integration**: Adapt the API for your specific use cases
4. **Production Deployment**: Scale to Azure for enterprise use

**Your Azure Confidential Ledger is ready for demonstration!** 🎉
