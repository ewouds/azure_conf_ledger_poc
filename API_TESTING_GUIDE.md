# 🚀 Azure Confidential Ledger REST API Demo

## 📋 Overview

This REST API provides a comprehensive demonstration of Azure Confidential Ledger functionalities through manual API calls. The API showcases audit logging, transaction verification, and compliance use cases.

## 🔧 Setup & Configuration

### 1. Environment Variables

Your `.env` file is configured with:

```
LEDGER_ENDPOINT=https://ewsledger.confidential-ledger.azure.com
IDENTITY_SERVICE_ENDPOINT=https://identity.confidential-ledger.core.azure.com/ledgerIdentity/ewsledger
AZURE_CLIENT_ID=9956920d-83cb-459b-8846-8afad8f95e69
AZURE_TENANT_ID=e84968a4-6dc2-46aa-a38a-61603579879d
PORT=3002
```

### 2. Start the Server

```bash
cd C:\DEV\azure_conf_ledger_poc
npm start
```

The server will run on: **http://localhost:3002**

## 🔍 API Endpoints

### 1. Health Check

**GET** `http://localhost:3002/api/health`

Tests ledger connectivity and returns system status.

**Example Response:**

```json
{
  "status": "healthy",
  "timestamp": "2025-10-06T...",
  "ledger": {
    "isHealthy": true,
    "ledgerId": "connected",
    "status": "healthy",
    "checkedAt": "2025-10-06T...",
    "details": {
      "collections": [],
      "endpoint": "https://ewsledger.confidential-ledger.azure.com"
    }
  },
  "endpoints": {
    "ledgerEndpoint": "https://ewsledger.confidential-ledger.azure.com",
    "identityServiceEndpoint": "https://identity.confidential-ledger.core.azure.com/ledgerIdentity/ewsledger"
  }
}
```

### 2. List All Endpoints

**GET** `http://localhost:3002/api/endpoints`

Returns complete API documentation.

### 3. Write Custom Audit Entry

**POST** `http://localhost:3002/api/audit/write`

**Request Body:**

```json
{
  "action": "user_login",
  "userId": "john.doe@company.com",
  "resourceId": "webapp-001",
  "details": {
    "loginMethod": "SSO",
    "ipAddress": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "sessionId": "sess_123456"
  },
  "collection": "audit-logs"
}
```

**Example Response:**

```json
{
  "success": true,
  "data": {
    "transactionId": "2.85",
    "auditEntry": {
      "action": "user_login",
      "userId": "john.doe@company.com",
      "resourceId": "webapp-001",
      "details": { ... },
      "timestamp": "2025-10-06T..."
    },
    "collection": "audit-logs"
  },
  "timestamp": "2025-10-06T..."
}
```

### 4. Query Audit Entries

**GET** `http://localhost:3002/api/audit/query?collection=audit-logs&fromTransactionId=2.80`

**Query Parameters:**

- `collection` (optional): Collection name (default: "audit-logs")
- `fromTransactionId` (optional): Starting transaction ID for pagination

**Example Response:**

```json
{
  "success": true,
  "data": {
    "entries": [
      {
        "action": "user_login",
        "userId": "john.doe@company.com",
        "transactionId": "2.85",
        "timestamp": "2025-10-06T..."
      }
    ],
    "count": 1,
    "collection": "audit-logs"
  }
}
```

### 5. Verify Transaction Integrity

**GET** `http://localhost:3002/api/verify/2.85`

Verifies a specific transaction and returns cryptographic proof.

**Example Response:**

```json
{
  "success": true,
  "data": {
    "transactionId": "2.85",
    "isValid": true,
    "receipt": {
      "cert": "-----BEGIN CERTIFICATE-----...",
      "leaf": "...",
      "nodeId": "...",
      "proof": [...]
    },
    "verifiedAt": "2025-10-06T..."
  }
}
```

## 🎯 Demo Scenarios

### 1. Financial Transaction Compliance

**POST** `http://localhost:3002/api/demo/financial-transaction`

**Request Body:**

```json
{
  "amount": 15000.5,
  "fromAccount": "ACC-001-SAVINGS",
  "toAccount": "ACC-002-CHECKING",
  "transactionType": "transfer"
}
```

**Response:** Creates SOX-compliant audit trail for financial transactions.

### 2. Security Incident Documentation

**POST** `http://localhost:3002/api/demo/security-incident`

**Request Body:**

```json
{
  "incidentType": "unauthorized_access_attempt",
  "severity": "high",
  "description": "Multiple failed login attempts detected from suspicious IP",
  "affectedSystems": ["web-app", "database", "auth-service"]
}
```

**Response:** Creates ISO 27001-compliant security incident record.

### 3. Data Access Auditing (GDPR)

**POST** `http://localhost:3002/api/demo/data-access`

**Request Body:**

```json
{
  "dataType": "personal_data",
  "purpose": "customer_support",
  "userRole": "support_agent",
  "dataSubject": "customer_12345",
  "userId": "agent.smith@company.com"
}
```

**Response:** Creates GDPR-compliant data access audit trail.

## 🛠 Manual Testing Instructions

### Using PowerShell (Windows)

```powershell
# Health Check
Invoke-RestMethod -Uri "http://localhost:3002/api/health" -Method GET | ConvertTo-Json -Depth 10

# Write Audit Entry
$body = @{
    action = "file_access"
    userId = "user@company.com"
    resourceId = "confidential-document.pdf"
    details = @{
        accessType = "read"
        department = "finance"
    }
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3002/api/audit/write" -Method POST -Body $body -ContentType "application/json"

# Verify Transaction (replace 2.85 with actual transaction ID)
Invoke-RestMethod -Uri "http://localhost:3002/api/verify/2.85" -Method GET | ConvertTo-Json -Depth 10
```

### Using curl (Cross-platform)

```bash
# Health Check
curl -X GET "http://localhost:3002/api/health" | jq

# Write Audit Entry
curl -X POST "http://localhost:3002/api/audit/write" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "document_download",
    "userId": "manager@company.com",
    "resourceId": "quarterly-report.pdf",
    "details": {
      "fileSize": "2.5MB",
      "downloadMethod": "secure_link"
    }
  }'

# Financial Transaction Demo
curl -X POST "http://localhost:3002/api/demo/financial-transaction" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 25000,
    "fromAccount": "CORP-MAIN-001",
    "toAccount": "VENDOR-PAY-456",
    "transactionType": "payment"
  }'
```

### Using Postman

1. **Import Collection**: Create a new collection in Postman
2. **Base URL**: Set `http://localhost:3002` as your base URL
3. **Add Requests**: Create requests for each endpoint listed above
4. **Headers**: Set `Content-Type: application/json` for POST requests
5. **Test Scripts**: Add JSON validation in the Tests tab

## 📊 Use Case Demonstrations

### 1. Compliance Audit Trail

- **Financial Services**: SOX compliance for transaction logging
- **Healthcare**: HIPAA audit trails for patient data access
- **Government**: Regulatory compliance for document access

### 2. Security Monitoring

- **Incident Response**: Immutable security event logging
- **Access Control**: Track privileged user activities
- **Threat Detection**: Log suspicious behavior patterns

### 3. Data Governance

- **GDPR Compliance**: Track personal data access and processing
- **Data Lineage**: Audit data transformation and movement
- **Privacy Rights**: Log consent and data subject requests

## 🔐 Key Features Demonstrated

### Tamper-Evidence

- All entries are cryptographically sealed
- Transaction receipts provide mathematical proof of integrity
- Any modification attempt is immediately detectable

### Auditability

- Complete transaction history with timestamps
- Cryptographic verification of all entries
- Immutable audit trails for compliance

### Scalability

- High-throughput transaction processing
- Efficient querying with pagination support
- Multiple collection support for data organization

## 🎯 Business Value

1. **Regulatory Compliance**: Meet SOX, GDPR, HIPAA, and other requirements
2. **Risk Reduction**: Prevent data tampering and ensure audit integrity
3. **Trust & Transparency**: Provide verifiable proof of data integrity
4. **Operational Efficiency**: Automated audit logging with REST API integration

## 📈 Testing Scenarios

### Scenario 1: Employee Access Audit

1. Log employee login: `POST /api/audit/write`
2. Log file access: `POST /api/audit/write`
3. Query recent activities: `GET /api/audit/query`
4. Verify specific transaction: `GET /api/verify/{id}`

### Scenario 2: Financial Compliance

1. Log financial transaction: `POST /api/demo/financial-transaction`
2. Verify transaction integrity: `GET /api/verify/{id}`
3. Query financial audit trail: `GET /api/audit/query?collection=financial-audit`

### Scenario 3: Security Incident Response

1. Log security incident: `POST /api/demo/security-incident`
2. Log remediation actions: `POST /api/audit/write`
3. Verify incident timeline: `GET /api/audit/query?collection=security-audit`

This API provides a complete demonstration of Azure Confidential Ledger's capabilities for creating tamper-evident, auditable logs that meet enterprise compliance requirements.
