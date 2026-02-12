import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CoordinationController } from './coordination.controller';
import { CoordinationService } from './coordination.service';
import { AiClientModule } from '../ai-client/ai-client.module';

@Module({
    imports: [ConfigModule, AiClientModule],
    controllers: [CoordinationController],
    providers: [CoordinationService],
    exports: [CoordinationService],
})
export class CoordinationModule { }
