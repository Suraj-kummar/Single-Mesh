import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RiskService } from './risk.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('risk')
@Controller('risk')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RiskController {
    constructor(private riskService: RiskService) { }

    @Get('assessment')
    @ApiOperation({ summary: 'Get current overall risk assessment' })
    async getAssessment() {
        return this.riskService.getCurrentRiskAssessment();
    }

    @Post('analyze')
    @ApiOperation({ summary: 'Trigger AI re-analysis for a symbol' })
    async triggerAnalysis(@Body() body: { symbol: string }) {
        return this.riskService.triggerAnalysis(body.symbol);
    }
}
