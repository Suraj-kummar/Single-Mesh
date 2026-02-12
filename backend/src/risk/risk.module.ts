import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RiskController } from './risk.controller';
import { RiskService } from './risk.service';
import { Anomaly } from '../entities/anomaly.entity';
import { AiClientModule } from '../ai-client/ai-client.module';
import { MarketDataModule } from '../market-data/market-data.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Anomaly]),
        AiClientModule,
        MarketDataModule,
    ],
    controllers: [RiskController],
    providers: [RiskService],
    exports: [RiskService],
})
export class RiskModule { }
