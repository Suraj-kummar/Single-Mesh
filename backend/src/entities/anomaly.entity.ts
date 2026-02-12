import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    Index,
} from 'typeorm';

export enum AnomalyType {
    PRICE_SPIKE = 'price_spike',
    VOLUME_SURGE = 'volume_surge',
    SENTIMENT_SHIFT = 'sentiment_shift',
    COORDINATION = 'coordination',
    WASH_TRADING = 'wash_trading',
}

export enum AnomalySeverity {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    CRITICAL = 'critical',
}

@Entity('anomalies')
@Index(['detectedAt'])
@Index(['severity'])
export class Anomaly {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        type: 'enum',
        enum: AnomalyType,
    })
    type: AnomalyType;

    @Column({
        type: 'enum',
        enum: AnomalySeverity,
    })
    severity: AnomalySeverity;

    @Column({ type: 'decimal', precision: 5, scale: 4 })
    score: number;

    @Column({ type: 'decimal', precision: 5, scale: 4 })
    confidence: number;

    @Column({ type: 'timestamptz' })
    startTime: Date;

    @Column({ type: 'timestamptz', nullable: true })
    endTime: Date;

    @Column({ type: 'text', array: true })
    affectedSymbols: string[];

    @Column({ type: 'text', array: true, nullable: true })
    affectedEntities: string[];

    @Column({ type: 'jsonb' })
    evidence: Record<string, any>;

    @Column({ type: 'text', array: true })
    explanations: string[];

    @CreateDateColumn()
    detectedAt: Date;
}
