# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2024-02-15

### Initial Release

First public release of n8n-nodes-unsiloed.

#### Features

- **Document Extraction** - Extract structured data from documents using Unsiloed AI
- **Multiple Schemas** - Support for Invoice, Contract, Receipt, and Custom schemas
- **Confidence Scoring** - Reliability scores for each extracted field
- **Binary File Processing** - Seamless integration with n8n file handling
- **Async Polling** - Automatic status checking for long-running extractions
- **Error Handling** - Comprehensive error handling and user-friendly messages

#### Supported Document Types

- **Invoices** - Vendor, amount, date, invoice number, line items
- **Contracts** - Parties, dates, terms, contract value
- **Receipts** - Merchant, items, total, payment method
- **Custom** - User-defined JSON schemas for any document type

#### Technical Details

- Built with TypeScript for type safety
- Full n8n workflow integration
- Supports PDF, PNG, JPEG, TIFF formats
- Configurable polling intervals
- MIT licensed

---

## Future Releases

Planned features for upcoming versions:

### [1.1.0] - TBD
- Webhook support for instant notifications
- Batch processing for multiple documents
- Additional pre-built schemas
- Performance optimizations

### [1.2.0] - TBD
- Enhanced error recovery
- Caching for frequently extracted documents
- Advanced filtering options
- Extended metadata support

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

## Support

- Documentation: [docs.unsiloed.ai](https://docs.unsiloed.ai)
- Issues: [GitHub Issues](https://github.com/unsiloed-labs/n8n-nodes-unsiloed/issues)
- Email: support@unsiloed.ai
