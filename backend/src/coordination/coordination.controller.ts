import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CoordinationService } from './coordination.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('coordination')
@Controller('coordination')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CoordinationController {
    constructor(private coordinationService: CoordinationService) { }

    @Get('graph')
    @ApiOperation({ summary: 'Get coordination network graph' })
    @ApiQuery({ name: 'riskLevel', required: false })
    async getGraph(@Query('riskLevel') riskLevel?: string) {
        return this.coordinationService.getCoordinationGraph(riskLevel);
    }

    @Get('clusters')
    @ApiOperation({ summary: 'Detect dense coordination clusters' })
    async getClusters() {
        return this.coordinationService.detectClusters();
    }

    @Get('entity/:id')
    @ApiOperation({ summary: 'Get entity profile and connections' })
    @ApiParam({ name: 'id', description: 'Entity ID' })
    async getEntityProfile(@Param('id') id: string) {
        return this.coordinationService.getEntityProfile(id);
    }
}
