import { Injectable, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class AiClientService {
    private client: AxiosInstance;

    constructor(private configService: ConfigService) {
        const aiEngineUrl = this.configService.get('AI_ENGINE_URL') || 'http://localhost:8000';

        this.client = axios.create({
            baseURL: aiEngineUrl,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }

    async detectAnomalies(data: any): Promise<any> {
        try {
            const response = await this.client.post('/analyze/anomalies', data);
            return response.data;
        } catch (error) {
            throw new HttpException(
                `AI Engine error: ${error.message}`,
                error.response?.status || 500,
            );
        }
    }

    async analyzeCoordination(graphData: any): Promise<any> {
        try {
            const response = await this.client.post('/analyze/coordination', graphData);
            return response.data;
        } catch (error) {
            throw new HttpException(
                `AI Engine error: ${error.message}`,
                error.response?.status || 500,
            );
        }
    }

    async calculateRiskScore(incidentData: any): Promise<any> {
        try {
            const response = await this.client.post('/score/risk', incidentData);
            return response.data;
        } catch (error) {
            throw new HttpException(
                `AI Engine error: ${error.message}`,
                error.response?.status || 500,
            );
        }
    }

    async getExplanation(incidentId: string): Promise<any> {
        try {
            const response = await this.client.get(`/explain/${incidentId}`);
            return response.data;
        } catch (error) {
            throw new HttpException(
                `AI Engine error: ${error.message}`,
                error.response?.status || 500,
            );
        }
    }

    async correlateSignals(signalsData: any): Promise<any> {
        try {
            const response = await this.client.post('/analyze/correlations', signalsData);
            return response.data;
        } catch (error) {
            throw new HttpException(
                `AI Engine error: ${error.message}`,
                error.response?.status || 500,
            );
        }
    }

    async healthCheck(): Promise<boolean> {
        try {
            const response = await this.client.get('/health');
            return response.status === 200;
        } catch (error) {
            return false;
        }
    }
}
