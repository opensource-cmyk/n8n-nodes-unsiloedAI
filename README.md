# n8n-nodes-unsiloed

[![npm version](https://img.shields.io/npm/v/n8n-nodes-unsiloed.svg)](https://www.npmjs.com/package/n8n-nodes-unsiloed)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Official n8n community node for [Unsiloed AI](https://unsiloed.ai) - extract structured data from documents using AI.

## Features

- **Smart Document Extraction** - Extract data from invoices, contracts, receipts, and custom documents
- **High Accuracy** - AI-powered extraction with confidence scoring for each field
- **Multiple Schema Support** - Pre-built schemas for common documents or define your own
- **Seamless Integration** - Works with any n8n workflow and file source
- **Production Ready** - Built-in error handling, polling, and retry logic

## Installation

### Via n8n Community Nodes (Recommended)

1. Open n8n
2. Go to **Settings** → **Community Nodes**
3. Click **Install**
4. Enter: `n8n-nodes-unsiloed`
5. Click **Install**

### Via npm

```bash
cd ~/.n8n/custom
npm install n8n-nodes-unsiloed
```

Restart n8n after installation.

## Prerequisites

- n8n version 0.187.0 or above
- Unsiloed API account ([sign up](https://unsiloed.ai))

## Quick Start

### 1. Get API Key

1. Sign up at [unsiloed.ai](https://unsiloed.ai)
2. Navigate to API settings
3. Generate an API key

### 2. Add Credentials in n8n

1. Go to **Credentials** in n8n
2. Click **Add Credential**
3. Search for "Unsiloed API"
4. Enter your API key
5. Click **Create**

### 3. Use in Workflow

```
Gmail Trigger (download attachments)
    ↓
Extract from a document (Unsiloed)
    ↓
Process extracted data
```

## Usage

### Invoice Extraction

Extract vendor, amount, date, and invoice number from invoice PDFs:

```json
{
  "vendor": "Acme Corporation",
  "amount": 1250.00,
  "due_date": "2024-03-15",
  "invoice_number": "INV-2024-001",
  "confidence": {
    "vendor": 0.98,
    "amount": 0.99,
    "due_date": 0.97
  }
}
```

### Contract Extraction

Extract parties, dates, and terms from contracts:

```json
{
  "parties": ["Company A", "Company B"],
  "effective_date": "2024-01-01",
  "expiration_date": "2025-01-01",
  "contract_value": 50000,
  "terms": "Annual service agreement..."
}
```

### Receipt Extraction

Extract merchant, items, and totals from receipts:

```json
{
  "merchant": "Coffee Shop",
  "total": 15.50,
  "date": "2024-02-05",
  "items": [
    {"name": "Latte", "quantity": 2, "price": 5.00},
    {"name": "Muffin", "quantity": 1, "price": 5.50}
  ]
}
```

### Custom Schema

Define your own extraction schema:

```json
{
  "type": "object",
  "properties": {
    "company_name": {
      "type": "string",
      "description": "Company name from letterhead"
    },
    "contact_email": {
      "type": "string",
      "description": "Email address"
    }
  }
}
```

## Configuration

### Node Parameters

- **Schema** - Document type (Invoice, Contract, Receipt, Custom)
- **Input Binary Field** - Field containing the PDF/image file (default: `data`)
- **Custom Schema** - JSON schema for custom extraction (when Schema = Custom)

### Additional Options

- **Polling Interval** - How often to check extraction status (default: 2 seconds)
- **Max Polling Time** - Maximum wait time for extraction (default: 60 seconds)

## Confidence Scores

Each extracted field includes a confidence score (0-1):

- **0.95-1.00**: Very high confidence - safe to auto-process
- **0.85-0.94**: High confidence - minimal review needed
- **0.70-0.84**: Moderate confidence - review recommended
- **< 0.70**: Low confidence - manual verification required

Use IF nodes in n8n to route based on confidence:

```javascript
// High confidence auto-approval
={{$json.confidence.amount >= 0.95}}
```

## Example Workflows

### Invoice to Spreadsheet

```
Gmail Trigger
    ↓
Extract from a document (Invoice schema)
    ↓
IF (confidence >= 0.95)
    ├─ TRUE: Google Sheets (auto-add)
    └─ FALSE: Slack (manual review)
```

### Contract Processing

```
Dropbox Trigger
    ↓
Extract from a document (Contract schema)
    ↓
Notion (create database entry)
    ↓
Slack (notify team)
```

## Supported File Types

- PDF documents
- PNG images
- JPEG images
- TIFF images

## Error Handling

The node handles common errors gracefully:

- Invalid API key → Clear authentication error
- Unsupported file type → Format validation error
- Timeout → Configurable polling settings
- Rate limits → Automatic retry with backoff

## API Limits

Check [unsiloed.ai/pricing](https://unsiloed.ai/pricing) for current API limits and pricing.

## Support

- **Documentation**: [docs.unsiloed.ai](https://docs.unsiloed.ai)
- **Issues**: [GitHub Issues](https://github.com/unsiloed-labs/n8n-nodes-unsiloed/issues)
- **Email**: support@unsiloed.ai

## Contributing

Contributions welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT - see [LICENSE](LICENSE)

## Resources

- [Unsiloed AI](https://unsiloed.ai)
- [n8n Documentation](https://docs.n8n.io)
- [API Documentation](https://docs.unsiloed.ai/api)

---

**Made with ❤️ by [Unsiloed AI](https://unsiloed.ai)**
