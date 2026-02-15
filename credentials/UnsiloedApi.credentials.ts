import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class UnsiloedApi implements ICredentialType {
	name = 'unsiloedApi';
	displayName = 'Unsiloed API';
	documentationUrl = 'https://docs.unsiloed.ai';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			required: true,
			description: 'Your Unsiloed API key. Get it from your account settings at unsiloed.ai.',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.unsiloed.ai',
			description: 'Base URL for Unsiloed API (change only if using a custom endpoint)',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl || "https://api.unsiloed.ai"}}',
			url: '/v1/health',
		},
	};
}
