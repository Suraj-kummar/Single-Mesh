import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketDataController } from './market-data.controller';
import { MarketDataService } from './market-data.service';
import { MarketData } from '../entities/market-data.entity';
import { Anomaly } from '../entities/anomaly.entity';
import { AiClientModule } from '../ai-client/ai-client.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([MarketData, Anomaly]),
        AiClientModule,
    ],
    controllers: [MarketDataController],
    providers: [MarketDataService],
    exports: [MarketDataService],
})
export class MarketDataModule { }
