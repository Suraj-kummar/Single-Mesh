import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Anomaly } from '../entities/anomaly.entity';
import { AiClientService } from '../ai-client/ai-client.service';

@Injectable()
export class RiskService {
    constructor(
        @InjectRepository(Anomaly)
        private anomalyRepository: Repository<Anomaly>,
        private aiClient: AiClientService,
    ) { }

    async getCurrentRiskAssessment(): Promise<any> {
        // Get recent anomalies
        const recentAnomalies = await this.anomalyRepository
            .createQueryBuilder('anomaly')
            .where('anomaly.detectedAt > NOW() - INTERVAL \'24 hours\'')
            .orderBy('anomaly.score', 'DESC')
            .limit(10)
            .getMany();

        // Calculate aggregate risk score
        const avgScore = recentAnomalies.reduce((sum, a) => sum + Number(a.score), 0) /
            (recentAnomalies.length || 1);
        const maxScore = Math.max(...recentAnomalies.map(a => Number(a.score)), 0);

        return {
            riskScore: (avgScore * 0.6 + maxScore * 0.4).toFixed(4),
            confidence: 0.75,
            activeAnomalies: recentAnomalies.length,
            topAnomalies: recentAnomalies.slice(0, 5).map(a => ({
                id: a.id,
                type: a.type,
                severity: a.severity,
                score: a.score,
                explanation: a.explanations[0],
            })),
        };
    }

    async triggerAnalysis(symbol: string): Promise<any> {
        try {
            // Trigger AI engine to analyze recent data
            const result = await this.aiClient.detectAnomalies({
                symbol,
                lookback_hours: 24,
            });

            return {
                message: 'Analysis triggered successfully',
                result,
            };
        } catch (error) {
            throw error;
        }
    }
}
