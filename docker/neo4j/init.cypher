// SignalMesh Neo4j Initialization Script
// Creates indexes and constraints for the coordination graph

// Create uniqueness constraint for Entity nodes
CREATE CONSTRAINT entity_id_unique IF NOT EXISTS
FOR (e:Entity) REQUIRE e.id IS UNIQUE;

// Create index for Entity risk level (for fast filtering)
CREATE INDEX entity_risk_level IF NOT EXISTS
FOR (e:Entity) ON (e.risk_level);

// Create index for Entity type
CREATE INDEX entity_type IF NOT EXISTS
FOR (e:Entity) ON (e.type);

// Create index for Transaction timestamps
CREATE INDEX transaction_timestamp IF NOT EXISTS
FOR (t:Transaction) ON (t.timestamp);

// Display success message
RETURN 'SignalMesh Neo4j initialized successfully with indexes and constraints' AS status;
