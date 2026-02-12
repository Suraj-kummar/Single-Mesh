import {
    Controller,
    Get,
    Post,
    Body,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MarketDataService } from './market-data.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../entities/user.entity';

@ApiTags('market-data')
@Controller('market-data')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class MarketDataController {
    constructor(private marketDataService: MarketDataService) { }

    @Get()
    @ApiOperation({ summary: 'Get market data for a symbol within date range' })
    @ApiQuery({ name: 'symbol', required: true })
    @ApiQuery({ name: 'startDate', required: false })
    @ApiQuery({ name: 'endDate', required: false })
    async getMarketData(
        @Query('symbol') symbol: string,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        const start = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const end = endDate ? new Date(endDate) : new Date();

        return this.marketDataService.getMarketData(symbol, start, end);
    }

    @Get('latest')
    @ApiOperation({ summary: 'Get latest market data for a symbol' })
    @ApiQuery({ name: 'symbol', required: true })
    @ApiQuery({ name: 'limit', required: false })
    async getLatest(
        @Query('symbol') symbol: string,
        @Query('limit') limit?: number,
    ) {
        return this.marketDataService.getLatestData(symbol, limit || 100);
    }

    @Get('anomalies')
    @ApiOperation({ summary: 'Get detected anomalies' })
    @ApiQuery({ name: 'startDate', required: false })
    @ApiQuery({ name: 'endDate', required: false })
    @ApiQuery({ name: 'severity', required: false })
    async getAnomalies(
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
        @Query('severity') severity?: string,
    ) {
        const start = startDate ? new Date(startDate) : undefined;
        const end = endDate ? new Date(endDate) : undefined;

        return this.marketDataService.getAnomalies(start, end, severity);
    }

    @Post('ingest')
    @Roles(UserRole.ADMIN)
    @ApiOperation({ summary: 'Bulk ingest market data (Admin only)' })
    async ingestData(@Body() data: any[]) {
        await this.marketDataService.ingestBulkData(data);
        return { message: `Successfully ingested ${data.length} records` };
    }
}
