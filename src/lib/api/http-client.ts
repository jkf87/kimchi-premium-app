import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { IHttpClient, IApiConfig } from '@/types/api';
import { IApiError } from '@/types';

/**
 * HTTP Client implementation using Axios
 * Implements Dependency Injection and Single Responsibility Principle
 */
export class HttpClient implements IHttpClient {
  private client: AxiosInstance;

  constructor(config: IApiConfig) {
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout,
      headers: {
        'Content-Type': 'application/json',
        ...(config.apiKey && { 'X-API-KEY': config.apiKey }),
      },
    });

    // Request interceptor for logging and auth
    this.client.interceptors.request.use(
      (config) => {
        console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(this.handleError(error));
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        return Promise.reject(this.handleError(error));
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  private handleError(error: any): IApiError {
    const apiError: IApiError = {
      message: 'An unknown error occurred',
      code: 'UNKNOWN_ERROR',
      timestamp: new Date(),
    };

    if (error.response) {
      // Server responded with error status
      apiError.message = error.response.data?.message || error.message;
      apiError.code = error.response.status.toString();
      apiError.endpoint = error.config?.url;
    } else if (error.request) {
      // Network error
      apiError.message = 'Network error - please check your connection';
      apiError.code = 'NETWORK_ERROR';
    } else {
      // Request configuration error
      apiError.message = error.message;
      apiError.code = 'CONFIG_ERROR';
    }

    return apiError;
  }
}

/**
 * Factory function to create HTTP clients with default configuration
 */
export const createHttpClient = (baseUrl: string, apiKey?: string): IHttpClient => {
  const config: IApiConfig = {
    baseUrl,
    timeout: 10000, // 10 seconds
    retryCount: 3,
    retryDelay: 1000, // 1 second
    ...(apiKey && { apiKey }),
  };

  return new HttpClient(config);
};