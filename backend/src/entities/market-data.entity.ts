import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('market_data')
@Index(['symbol', 'timestamp'])
@Index(['timestamp'])
export class MarketData {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'timestamptz' })
    timestamp: Date;

    @Column({ length: 20 })
    symbol: string;

    @Column({ type: 'decimal', precision: 18, scale: 8 })
    price: number;

    @Column({ type: 'decimal', precision: 18, scale: 2 })
    volume: number;

    @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
    sentiment: number;

    @Column({ type: 'jsonb', nullable: true })
    metadata: Record<string, any>;

    @Column({ default: false })
    isAnomaly: boolean;

    @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
    anomalyScore: number;
}
