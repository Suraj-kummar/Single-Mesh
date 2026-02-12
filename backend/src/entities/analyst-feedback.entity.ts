import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Incident } from './incident.entity';

export enum FeedbackType {
    CONFIRM = 'confirm',
    DISMISS = 'dismiss',
    ESCALATE = 'escalate',
}

@Entity('analyst_feedback')
export class AnalystFeedback {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    incidentId: string;

    @ManyToOne(() => Incident)
    @JoinColumn({ name: 'incidentId' })
    incident: Incident;

    @Column({ type: 'uuid' })
    analystId: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'analystId' })
    analyst: User;

    @Column({
        type: 'enum',
        enum: FeedbackType,
    })
    feedbackType: FeedbackType;

    @Column({ type: 'text', nullable: true })
    comments: string;

    @Column({ default: false })
    modelImprovement: boolean;

    @CreateDateColumn()
    createdAt: Date;
}
