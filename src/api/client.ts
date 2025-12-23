import axios, { AxiosInstance } from 'axios';
import * as vscode from 'vscode';

export interface GenerateDiagramRequest {
  type: string;
  input: string;
  categoryId?: number;
}

export interface GenerateDiagramResponse {
  diagram: string;
  creditsRemaining: number;
  diagramType: string;
}

export interface ApiError {
  error: string;
  code: string;
  details?: any;
}

export class TarzanGPTClient {
  private client: AxiosInstance;
  private apiToken: string;
  private apiUrl: string;

  constructor() {
    const config = vscode.workspace.getConfiguration('tarzangpt');
    this.apiToken = config.get<string>('apiToken', '');
    this.apiUrl = config.get<string>('apiUrl', 'https://tarzangpt.com');

    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiToken}`
      },
      timeout: 30000
    });
  }

  /**
   * Generate a diagram from text input
   */
  async generateDiagram(request: GenerateDiagramRequest): Promise<GenerateDiagramResponse> {
    try {
      if (!this.apiToken) {
        throw new Error('API token not configured. Please set tarzangpt.apiToken in settings.');
      }

      const response = await this.client.post<GenerateDiagramResponse>(
        '/api/v1/diagrams/generate',
        request
      );

      return response.data;
    } catch (error: any) {
      if (error.response) {
        // API returned an error response
        const apiError: ApiError = error.response.data;
        throw new Error(apiError.error || 'Failed to generate diagram');
      } else if (error.request) {
        // Request was made but no response
        throw new Error('No response from TarzanGPT API. Please check your internet connection.');
      } else {
        // Something else happened
        throw error;
      }
    }
  }

  /**
   * Check if API token is configured
   */
  isConfigured(): boolean {
    return this.apiToken.length > 0;
  }

  /**
   * Update API token
   */
  updateToken(token: string): void {
    this.apiToken = token;
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
}
