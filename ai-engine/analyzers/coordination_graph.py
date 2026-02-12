"""
Coordination Graph Analysis Module

Uses NetworkX for graph analytics including:
- Centrality measures
- Community detection
- Dense subgraph identification
- Similarity scoring
"""

import networkx as nx
from typing import List, Dict, Tuple
import logging

logger = logging.getLogger(__name__)


class CoordinationAnalyzer:
    """
    Network graph analysis for entity coordination detection
    """
    
    def __init__(self):
        self.graph = nx.Graph()
    
    def build_graph(self, entities: List[Dict], relationships: List[Dict]) -> nx.Graph:
        """
        Build coordination graph from entities and relationships
        
        Args:
            entities: List of entity dicts with {id, type, features}
            relationships: List of relationship dicts with {source, target, weight}
            
        Returns:
            NetworkX graph
        """
        self.graph.clear()
        
        # Add nodes
        for entity in entities:
            self.graph.add_node(
                entity['id'],
                entity_type=entity.get('type', 'unknown'),
                risk_level=entity.get('risk_level', 'normal'),
            )
        
        # Add edges
        for rel in relationships:
            self.graph.add_edge(
                rel['source'],
                rel['target'],
                weight=rel.get('correlation_score', 0.5),
                shared_patterns=rel.get('shared_patterns', []),
            )
        
        logger.info(f"Built graph with {self.graph.number_of_nodes()} nodes and {self.graph.number_of_edges()} edges")
        return self.graph
    
    def calculate_centrality(self) -> Dict[str, Dict[str, float]]:
        """
        Calculate various centrality measures to identify key actors
        """
        if self.graph.number_of_nodes() == 0:
            return {}
        
        try:
            betweenness = nx.betweenness_centrality(self.graph, weight='weight')
            degree = dict(self.graph.degree())
            eigenvector = nx.eigenvector_centrality(self.graph, weight='weight', max_iter=100)
            
            # Normalize degree
            max_degree = max(degree.values()) if degree else 1
            degree_norm = {k: v / max_degree for k, v in degree.items()}
            
            # Combine centrality measures
            centrality = {}
            for node in self.graph.nodes():
                centrality[node] = {
                    'betweenness': betweenness.get(node, 0),
                    'degree': degree_norm.get(node, 0),
                    'eigenvector': eigenvector.get(node, 0),
                    'composite': (
                        0.3 * betweenness.get(node, 0) +
                        0.3 * degree_norm.get(node, 0) +
                        0.4 * eigenvector.get(node, 0)
                    )
                }
            
            return centrality
        except Exception as e:
            logger.error(f"Error calculating centrality: {e}")
            return {}
    
    def detect_communities(self) -> List[List[str]]:
        """
        Detect communities using Louvain algorithm
        """
        if self.graph.number_of_nodes() == 0:
            return []
        
        try:
            # Use greedy modularity communities
            communities = list(nx.community.greedy_modularity_communities(self.graph, weight='weight'))
            community_lists = [list(community) for community in communities]
            
            logger.info(f"Detected {len(community_lists)} communities")
            return community_lists
        except Exception as e:
            logger.error(f"Error detecting communities: {e}")
            return []
    
    def find_dense_clusters(self, min_size: int = 3, min_correlation: float = 0.7) -> List[Dict]:
        """
        Find densely connected clusters (potential coordination groups)
        """
        if self.graph.number_of_nodes() == 0:
            return []
        
        clusters = []
        
        # Find k-cliques
        try:
            # Find all cliques of size >= min_size
            cliques = list(nx.find_cliques(self.graph))
            
            for clique in cliques:
                if len(clique) >= min_size:
                    # Calculate average edge weight in clique
                    edges = []
                    for i in range(len(clique)):
                        for j in range(i+1, len(clique)):
                            if self.graph.has_edge(clique[i], clique[j]):
                                edges.append(self.graph[clique[i]][clique[j]]['weight'])
                    
                    avg_correlation = sum(edges) / len(edges) if edges else 0
                    
                    if avg_correlation >= min_correlation:
                        clusters.append({
                            'members': clique,
                            'size': len(clique),
                            'avg_correlation': float(avg_correlation),
                            'density': float(len(edges) / (len(clique) * (len(clique) - 1) / 2)),
                        })
            
            # Sort by size and correlation
            clusters.sort(key=lambda x: (x['size'], x['avg_correlation']), reverse=True)
            
            logger.info(f"Found {len(clusters)} dense clusters")
            return clusters[:20]  # Return top 20
            
        except Exception as e:
            logger.error(f"Error finding clusters: {e}")
            return []
    
    def score_entity_suspicion(self, entity_id: str, centrality: Dict) -> Dict:
        """
        Calculate suspicion score for an entity based on graph position
        """
        if entity_id not in self.graph.nodes():
            return {'risk_score': 0, 'explanation': 'Entity not found in graph'}
        
        node_data = self.graph.nodes[entity_id]
        node_centrality = centrality.get(entity_id, {})
        
        # Calculate suspicion based on:
        # 1. High centrality (bridge/hub role)
        # 2. Connections to high-risk entities
        # 3. Dense local neighborhood
        
        neighbors = list(self.graph.neighbors(entity_id))
        high_risk_connections = sum(
            1 for n in neighbors 
            if self.graph.nodes[n].get('risk_level') == 'high'
        )
        
        # Local clustering coefficient
        try:
            clustering = nx.clustering(self.graph, entity_id, weight='weight')
        except:
            clustering = 0
        
        # Composite risk score
        risk_score = (
            0.3 * node_centrality.get('composite', 0) +
            0.4 * (high_risk_connections / max(len(neighbors), 1)) +
            0.3 * clustering
        )
        
        explanation = f"Entity {entity_id}: "
        if node_centrality.get('composite', 0) > 0.7:
            explanation += "High centrality (key actor). "
        if high_risk_connections > 0:
            explanation += f"Connected to {high_risk_connections} high-risk entities. "
        if clustering > 0.7:
            explanation += "Dense local network. "
        
        return {
            'entity_id': entity_id,
            'risk_score': float(risk_score),
            'confidence': 0.7,
            'centrality_composite': node_centrality.get('composite', 0),
            'high_risk_connections': high_risk_connections,
            'clustering_coefficient': float(clustering),
            'explanation': explanation.strip(),
        }
