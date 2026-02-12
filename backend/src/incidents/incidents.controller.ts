import {
    Controller,
    Get,
    Patch,
    Post,
    Param,
    Body,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { IncidentsService } from './incidents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IncidentStatus, IncidentSeverity } from '../entities/incident.entity';
import { FeedbackType } from '../entities/analyst-feedback.entity';

@ApiTags('incidents')
@Controller('incidents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class IncidentsController {
    constructor(private incidentsService: IncidentsService) { }

    @Get()
    @ApiOperation({ summary: 'List incidents with optional filters' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'severity', required: false })
    @ApiQuery({ name: 'startDate', required: false })
    @ApiQuery({ name: 'endDate', required: false })
    async listIncidents(
        @Query('status') status?: IncidentStatus,
        @Query('severity') severity?: IncidentSeverity,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.incidentsService.getIncidents({
            status,
            severity,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get incident details' })
    async getIncident(@Param('id') id: string) {
        return this.incidentsService.getIncidentById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update incident status or notes' })
    async updateIncident(
        @Param('id') id: string,
        @Body() updates: { status?: IncidentStatus; analystNotes?: string },
    ) {
        return this.incidentsService.updateIncident(id, updates);
    }

    @Post(':id/feedback')
    @ApiOperation({ summary: 'Submit analyst feedback on incident' })
    async submitFeedback(
        @Param('id') incidentId: string,
        @Request() req,
        @Body() body: { feedbackType: FeedbackType; comments?: string },
    ) {
        return this.incidentsService.createFeedback(
            incidentId,
            req.user.id,
            body.feedbackType,
            body.comments,
        );
    }
}
