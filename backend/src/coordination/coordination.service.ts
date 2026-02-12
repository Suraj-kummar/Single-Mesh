import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as neo4j from 'neo4j-driver';

@Injectable()
export class CoordinationService {
    private driver: neo4j.Driver;

    constructor(private configService: ConfigService) {
        const uri = this.configService.get('NEO4J_URI') || 'bolt://localhost:7687';
        const user = this.configService.get('NEO4J_USER') || 'neo4j';
        const password = this.configService.get('NEO4J_PASSWORD') || 'neo4j';

        this.driver = neo4j.driver(uri, neo4j.auth.basic(user, password));
    }

    async getCoordinationGraph(riskLevelFilter?: string): Promise<any> {
        const session = this.driver.session();

        try {
            let query = `
        MATCH (e:Entity)-[r:COORDINATED_WITH]->(target:Entity)
        ${riskLevelFilter ? 'WHERE e.risk_level = $riskLevel' : ''}
        RETURN e, r, target
        LIMIT 1000
      `;

            const result = await session.run(query, { riskLevel: riskLevelFilter });

            const nodes = new Map();
            const edges = [];

            result.records.forEach((record) => {
                const source = record.get('e');
                const target = record.get('target');
                const relationship = record.get('r');

                // Add nodes
                if (!nodes.has(source.properties.id)) {
                    nodes.set(source.properties.id, {
                        id: source.properties.id,
                        type: source.properties.type,
                        riskLevel: source.properties.risk_level,
                        firstSeen: source.properties.first_seen,
                    });
                }

                if (!nodes.has(target.properties.id)) {
                    nodes.set(target.properties.id, {
                        id: target.properties.id,
                        type: target.properties.type,
                        riskLevel: target.properties.risk_level,
                        firstSeen: target.properties.first_seen,
                    });
                }

                // Add edge
                edges.push({
                    source: source.properties.id,
                    target: target.properties.id,
                    correlationScore: relationship.properties.correlation_score,
                    sharedPatterns: relationship.properties.shared_patterns,
                });
            });

            return {
                nodes: Array.from(nodes.values()),
                edges,
            };
        } finally {
            await session.close();
        }
    }

    async getEntityProfile(entityId: string): Promise<any> {
        const session = this.driver.session();

        try {
            const query = `
        MATCH (e:Entity {id: $entityId})
        OPTIONAL MATCH (e)-[r:COORDINATED_WITH]-(connected:Entity)
        RETURN e, collect({entity: connected, relationship: r}) as connections
      `;

            const result = await session.run(query, { entityId });

            if (result.records.length === 0) {
                return null;
            }

            const record = result.records[0];
            const entity = record.get('e');
            const connections = record.get('connections');

            return {
                id: entity.properties.id,
                type: entity.properties.type,
                riskLevel: entity.properties.risk_level,
                firstSeen: entity.properties.first_seen,
                connections: connections.map((c: any) => ({
                    entityId: c.entity?.properties.id,
                    correlationScore: c.relationship?.properties.correlation_score,
                })),
            };
        } finally {
            await session.close();
        }
    }

    async detectClusters(): Promise<any> {
        const session = this.driver.session();

        try {
            // Use Louvain community detection if GDS is available
            const query = `
        MATCH (e:Entity)-[r:COORDINATED_WITH]-(other:Entity)
        WHERE r.correlation_score > 0.7
        WITH e, collect(other) as cluster
        WHERE size(cluster) >= 3
        RETURN e.id as centroid, 
               [n IN cluster | n.id] as members,
               size(cluster) as size
        ORDER BY size DESC
        LIMIT 10
      `;

            const result = await session.run(query);

            return result.records.map((record) => ({
                centroid: record.get('centroid'),
                members: record.get('members'),
                size: record.get('size').toNumber(),
            }));
        } finally {
            await session.close();
        }
    }

    async onModuleDestroy() {
        await this.driver.close();
    }
}
