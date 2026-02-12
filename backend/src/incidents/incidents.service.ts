import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Incident, IncidentStatus, IncidentSeverity } from '../entities/incident.entity';
import { AnalystFeedback, FeedbackType } from '../entities/analyst-feedback.entity';

@Injectable()
export class IncidentsService {
    constructor(
        @InjectRepository(Incident)
        private incidentRepository: Repository<Incident>,
        @InjectRepository(AnalystFeedback)
        private feedbackRepository: Repository<AnalystFeedback>,
    ) { }

    async getIncidents(filters?: {
        status?: IncidentStatus;
        severity?: IncidentSeverity;
        startDate?: Date;
        endDate?: Date;
    }): Promise<Incident[]> {
        const query = this.incidentRepository.createQueryBuilder('incident');

        if (filters?.status) {
            query.andWhere('incident.status = :status', { status: filters.status });
        }

        if (filters?.severity) {
            query.andWhere('incident.severity = :severity', { severity: filters.severity });
        }

        if (filters?.startDate && filters?.endDate) {
            query.andWhere('incident.occurredAt BETWEEN :startDate AND :endDate', {
                startDate: filters.startDate,
                endDate: filters.endDate,
            });
        }

        query.orderBy('incident.occurredAt', 'DESC');

        return query.getMany();
    }

    async getIncidentById(id: string): Promise<Incident | null> {
        return this.incidentRepository.findOne({ where: { id } });
    }

    async updateIncident(
        id: string,
        updates: Partial<Incident>,
    ): Promise<Incident> {
        await this.incidentRepository.update(id, updates);
        return this.getIncidentById(id);
    }

    async createFeedback(
        incidentId: string,
        analystId: string,
        feedbackType: FeedbackType,
        comments?: string,
    ): Promise<AnalystFeedback> {
        const feedback = this.feedbackRepository.create({
            incidentId,
            analystId,
            feedbackType,
            comments,
            modelImprovement: true,
        });

        return this.feedbackRepository.save(feedback);
    }
}
