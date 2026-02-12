import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { MarketData } from '../entities/market-data.entity';
import { Anomaly } from '../entities/anomaly.entity';

@Injectable()
export class MarketDataService {
    constructor(
        @InjectRepository(MarketData)
        private marketDataRepository: Repository<MarketData>,
        @InjectRepository(Anomaly)
        private anomalyRepository: Repository<Anomaly>,
    ) { }

    async getMarketData(
        symbol: string,
        startDate: Date,
        endDate: Date,
    ): Promise<MarketData[]> {
        return this.marketDataRepository.find({
            where: {
                symbol,
                timestamp: Between(startDate, endDate),
            },
            order: {
                timestamp: 'ASC',
            },
        });
    }

    async getLatestData(symbol: string, limit: number = 100): Promise<MarketData[]> {
        return this.marketDataRepository.find({
            where: { symbol },
            order: { timestamp: 'DESC' },
            take: limit,
        });
    }

    async ingestBulkData(data: Partial<MarketData>[]): Promise<void> {
        const entities = this.marketDataRepository.create(data);
        await this.marketDataRepository.save(entities);
    }

    async getAnomalies(
        startDate?: Date,
        endDate?: Date,
        severityFilter?: string,
    ): Promise<Anomaly[]> {
        const query = this.anomalyRepository.createQueryBuilder('anomaly');

        if (startDate && endDate) {
            query.where('anomaly.startTime BETWEEN :startDate AND :endDate', {
                startDate,
                endDate,
            });
        }

        if (severityFilter) {
            query.andWhere('anomaly.severity = :severity', { severity: severityFilter });
        }

        query.orderBy('anomaly.detectedAt', 'DESC');

        return query.getMany();
    }

    async createAnomaly(anomalyData: Partial<Anomaly>): Promise<Anomaly> {
        const anomaly = this.anomalyRepository.create(anomalyData);
        return this.anomalyRepository.save(anomaly);
    }
}
