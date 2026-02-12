import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

export enum IncidentStatus {
    NEW = 'new',
    INVESTIGATING = 'investigating',
    CONFIRMED = 'confirmed',
    DISMISSED = 'dismissed',
    RESOLVED = 'resolved',
}

export enum IncidentSeverity {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    CRITICAL = 'critical',
}

@Entity('incidents')
@Index(['status'])
@Index(['severity'])
@Index(['occurredAt'])
export class Incident {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ length: 255 })
    title: string;

    @Column({ type: 'text' })
    description: string;

    @Column({
        type: 'enum',
        enum: IncidentStatus,
        default: IncidentStatus.NEW,
    })
    status: IncidentStatus;

    @Column({
        type: 'enum',
        enum: IncidentSeverity,
    })
    severity: IncidentSeverity;

    @Column({ type: 'decimal', precision: 5, scale: 4 })
    riskScore: number;

    @Column({ type: 'decimal', precision: 5, scale: 4 })
    confidence: number;

    @Column({ type: 'timestamptz' })
    occurredAt: Date;

    @Column({ type: 'text', array: true })
    affectedSymbols: string[];

    @Column({ type: 'text', array: true, nullable: true })
    involvedEntities: string[];

    @Column({ type: 'jsonb' })
    evidence: Record<string, any>;

    @Column({ type: 'text', nullable: true })
    analystNotes: string;

    @Column({ type: 'uuid', nullable: true })
    assignedTo: string;

    @Column({ type: 'text', array: true, nullable: true })
    tags: string[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
