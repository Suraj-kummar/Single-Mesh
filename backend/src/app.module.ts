import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { MarketDataModule } from './market-data/market-data.module';
import { CoordinationModule } from './coordination/coordination.module';
import { RiskModule } from './risk/risk.module';
import { IncidentsModule } from './incidents/incidents.module';
import { AiClientModule } from './ai-client/ai-client.module';

@Module({
    imports: [
        // Environment configuration
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '../.env',
        }),

        // PostgreSQL / TimescaleDB connection
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get('DATABASE_HOST'),
                port: configService.get('DATABASE_PORT'),
                username: configService.get('DATABASE_USER'),
                password: configService.get('DATABASE_PASSWORD'),
                database: configService.get('DATABASE_NAME'),
                entities: [__dirname + '/**/*.entity{.ts,.js}'],
                synchronize: process.env.NODE_ENV === 'development', // Only in dev!
                logging: process.env.NODE_ENV === 'development',
                ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
            }),
            inject: [ConfigService],
        }),

        // Application modules
        AuthModule,
        MarketDataModule,
        CoordinationModule,
        RiskModule,
        IncidentsModule,
        AiClientModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
