import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncidentsController } from './incidents.controller';
import { IncidentsService } from './incidents.service';
import { Incident } from '../entities/incident.entity';
import { AnalystFeedback } from '../entities/analyst-feedback.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Incident, AnalystFeedback])],
    controllers: [IncidentsController],
    providers: [IncidentsService],
    exports: [IncidentsService],
})
export class IncidentsModule { }
