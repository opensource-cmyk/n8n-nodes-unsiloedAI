import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeOperationError,
} from 'n8n-workflow';

export class Unsiloed implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Extract from a document',
		name: 'unsiloed',
		icon: 'file:unsiloed.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["schema"]}}',
		description: 'Extract structured data from documents using Unsiloed AI',
		defaults: {
			name: 'Extract from a document',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'unsiloedApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Document',
						value: 'document',
					},
				],
				default: 'document',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['document'],
					},
				},
				options: [
					{
						name: 'Extract',
						value: 'extract',
						description: 'Extract structured data from a document',
						action: 'Extract data from document',
					},
				],
				default: 'extract',
			},
			{
				displayName: 'Input Type',
				name: 'inputType',
				type: 'options',
				displayOptions: {
					show: {
						operation: ['extract'],
					},
				},
				options: [
					{
						name: 'Binary File',
						value: 'binaryData',
						description: 'File from previous node',
					},
				],
				default: 'binaryData',
				description: 'The source of the document to process',
			},
			{
				displayName: 'Input Binary Field',
				name: 'binaryPropertyName',
				type: 'string',
				displayOptions: {
					show: {
						operation: ['extract'],
						inputType: ['binaryData'],
					},
				},
				default: 'data',
				required: true,
				description: 'The name of the input field containing the binary file data',
			},
			{
				displayName: 'Schema',
				name: 'schema',
				type: 'options',
				displayOptions: {
					show: {
						operation: ['extract'],
					},
				},
				options: [
					{
						name: 'Invoice',
						value: 'invoice',
						description: 'Extract invoice fields (vendor, amount, date, etc.)',
					},
					{
						name: 'Contract',
						value: 'contract',
						description: 'Extract contract fields (parties, terms, dates)',
					},
					{
						name: 'Receipt',
						value: 'receipt',
						description: 'Extract receipt fields (merchant, items, total)',
					},
					{
						name: 'Custom',
						value: 'custom',
						description: 'Use a custom schema',
					},
				],
				default: 'invoice',
				description: 'The type of document to extract data from',
			},
			{
				displayName: 'Custom Schema',
				name: 'customSchema',
				type: 'json',
				displayOptions: {
					show: {
						operation: ['extract'],
						schema: ['custom'],
					},
				},
				default: JSON.stringify(
					{
						type: 'object',
						properties: {
							field_name: {
								type: 'string',
								description: 'Description of the field to extract',
							},
						},
						required: ['field_name'],
					},
					null,
					2,
				),
				description: 'JSON schema defining the fields to extract',
				typeOptions: {
					alwaysOpenEditWindow: true,
				},
			},
			{
				displayName: 'Additional Options',
				name: 'additionalOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						operation: ['extract'],
					},
				},
				options: [
					{
						displayName: 'Polling Interval (seconds)',
						name: 'pollingInterval',
						type: 'number',
						typeOptions: {
							minValue: 1,
						},
						default: 2,
						description: 'How often to check extraction status (in seconds)',
					},
					{
						displayName: 'Max Polling Time (seconds)',
						name: 'maxPollingTime',
						type: 'number',
						typeOptions: {
							minValue: 10,
						},
						default: 60,
						description: 'Maximum time to wait for extraction completion (in seconds)',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const operation = this.getNodeParameter('operation', 0) as string;

		if (operation === 'extract') {
			const credentials = await this.getCredentials('unsiloedApi');
			const apiKey = credentials.apiKey as string;
			const baseUrl = (credentials.baseUrl as string) || 'https://api.unsiloed.ai';

			for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
				try {
					const inputType = this.getNodeParameter('inputType', itemIndex) as string;
					const schema = this.getNodeParameter('schema', itemIndex) as string;
					const additionalOptions = this.getNodeParameter(
						'additionalOptions',
						itemIndex,
						{},
					) as {
						pollingInterval?: number;
						maxPollingTime?: number;
					};

					const pollingInterval = additionalOptions.pollingInterval || 2;
					const maxPollingTime = additionalOptions.maxPollingTime || 60;

					let binaryData: Buffer;
					let fileName: string;
					let mimeType: string;

					// Get binary data
					if (inputType === 'binaryData') {
						const binaryPropertyName = this.getNodeParameter(
							'binaryPropertyName',
							itemIndex,
						) as string;

						const binaryItem = items[itemIndex].binary;
						if (!binaryItem || !binaryItem[binaryPropertyName]) {
							throw new NodeOperationError(
								this.getNode(),
								`No binary data found in property "${binaryPropertyName}"`,
								{ itemIndex },
							);
						}

						const binaryDataObj = binaryItem[binaryPropertyName];
						binaryData = await this.helpers.getBinaryDataBuffer(itemIndex, binaryPropertyName);
						fileName = binaryDataObj.fileName || 'document.pdf';
						mimeType = binaryDataObj.mimeType || 'application/pdf';
					} else {
						throw new NodeOperationError(
							this.getNode(),
							`Input type "${inputType}" is not supported`,
							{ itemIndex },
						);
					}

					// Prepare schema
					let extractionSchema: object;
					if (schema === 'custom') {
						const customSchemaString = this.getNodeParameter(
							'customSchema',
							itemIndex,
						) as string;
						try {
							extractionSchema = JSON.parse(customSchemaString);
						} catch (error) {
							throw new NodeOperationError(
								this.getNode(),
								`Invalid JSON in custom schema: ${error.message}`,
								{ itemIndex },
							);
						}
					} else {
						// Use predefined schema
						extractionSchema = this.getSchemaForType(schema);
					}

					// Create extraction job
					const formData = new FormData();
					const blob = new Blob([binaryData], { type: mimeType });
					formData.append('file', blob, fileName);
					formData.append('schema', JSON.stringify(extractionSchema));

					const createResponse = await this.helpers.httpRequest({
						method: 'POST',
						url: `${baseUrl}/v1/extract`,
						headers: {
							Authorization: `Bearer ${apiKey}`,
						},
						body: formData,
					});

					const jobId = createResponse.job_id;

					// Poll for completion
					const startTime = Date.now();
					let result: any;
					let isComplete = false;

					while (!isComplete) {
						const elapsed = (Date.now() - startTime) / 1000;
						if (elapsed > maxPollingTime) {
							throw new NodeOperationError(
								this.getNode(),
								`Extraction timed out after ${maxPollingTime} seconds`,
								{ itemIndex },
							);
						}

						const statusResponse = await this.helpers.httpRequest({
							method: 'GET',
							url: `${baseUrl}/v1/extract/${jobId}`,
							headers: {
								Authorization: `Bearer ${apiKey}`,
							},
						});

						if (statusResponse.status === 'completed') {
							result = statusResponse.result;
							isComplete = true;
						} else if (statusResponse.status === 'failed') {
							throw new NodeOperationError(
								this.getNode(),
								`Extraction failed: ${statusResponse.error || 'Unknown error'}`,
								{ itemIndex },
							);
						} else {
							// Still processing, wait before next poll
							await new Promise((resolve) => setTimeout(resolve, pollingInterval * 1000));
						}
					}

					// Add metadata
					const output = {
						...result,
						job_id: jobId,
						extracted_at: new Date().toISOString(),
					};

					returnData.push({
						json: output,
						pairedItem: { item: itemIndex },
					});
				} catch (error) {
					if (this.continueOnFail()) {
						returnData.push({
							json: {
								error: error.message,
							},
							pairedItem: { item: itemIndex },
						});
						continue;
					}
					throw error;
				}
			}
		}

		return [returnData];
	}

	private getSchemaForType(schemaType: string): object {
		const schemas: Record<string, object> = {
			invoice: {
				type: 'object',
				properties: {
					vendor: {
						type: 'string',
						description: 'Name of the vendor or company issuing the invoice',
					},
					amount: {
						type: 'number',
						description: 'Total amount of the invoice',
					},
					due_date: {
						type: 'string',
						description: 'Payment due date in YYYY-MM-DD format',
					},
					invoice_number: {
						type: 'string',
						description: 'Invoice number or ID',
					},
					invoice_date: {
						type: 'string',
						description: 'Date the invoice was issued',
					},
				},
				required: ['vendor', 'amount'],
			},
			contract: {
				type: 'object',
				properties: {
					parties: {
						type: 'array',
						items: { type: 'string' },
						description: 'Names of all parties involved in the contract',
					},
					effective_date: {
						type: 'string',
						description: 'Date when the contract becomes effective',
					},
					expiration_date: {
						type: 'string',
						description: 'Date when the contract expires',
					},
					contract_value: {
						type: 'number',
						description: 'Total value of the contract',
					},
					terms: {
						type: 'string',
						description: 'Summary of key terms and conditions',
					},
				},
				required: ['parties', 'effective_date'],
			},
			receipt: {
				type: 'object',
				properties: {
					merchant: {
						type: 'string',
						description: 'Name of the merchant or store',
					},
					total: {
						type: 'number',
						description: 'Total amount paid',
					},
					date: {
						type: 'string',
						description: 'Date of purchase',
					},
					items: {
						type: 'array',
						items: {
							type: 'object',
							properties: {
								name: { type: 'string' },
								quantity: { type: 'number' },
								price: { type: 'number' },
							},
						},
						description: 'List of purchased items',
					},
					payment_method: {
						type: 'string',
						description: 'Method of payment (e.g., Credit Card, Cash)',
					},
				},
				required: ['merchant', 'total', 'date'],
			},
		};

		return schemas[schemaType] || schemas.invoice;
	}
}
