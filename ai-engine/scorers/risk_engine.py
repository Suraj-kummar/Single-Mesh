"""
Risk Scoring Engine

Combines multiple signals to produce probabilistic risk assessments
with confidence intervals and explanations
"""

from typing import Dict, List
import numpy as np
import logging

logger = logging.getLogger(__name__)


class RiskEngine:
    """
    Probabilistic risk assessment combining multiple signals
    """
    
    def __init__(self):
        # Weights for different risk factors
        self.weights = {
            'anomaly_score': 0.35,
            'coordination_score': 0.30,
            'network_centrality': 0.20,
            'historical_pattern': 0.15,
        }
    
    def calculate_risk_score(self, signals: Dict) -> Dict:
        """
        Calculate composite risk score from multiple signals
        
        Args:
            signals: Dict containing:
                - anomalies: List of anomaly detections
                - coordination_metrics: Graph analysis results
                - entity_profiles: Entity risk profiles
                
        Returns:
            Risk assessment dict with score, confidence, and evidence
        """
        # Extract individual scores
        anomaly_score = self._aggregate_anomaly_score(signals.get('anomalies', []))
        coordination_score = self._extract_coordination_score(signals.get('coordination_metrics', {}))
        network_score = self._extract_network_score(signals.get('entity_profiles', []))
        historical_score = self._calculate_historical_score(signals.get('historical_data', []))
        
        # Weighted ensemble
        overall_risk = (
            self.weights['anomaly_score'] * anomaly_score +
            self.weights['coordination_score'] * coordination_score +
            self.weights['network_centrality'] * network_score +
            self.weights['historical_pattern'] * historical_score
        )
        
        # Calculate confidence based on data availability and consistency
        confidence = self._calculate_confidence({
            'anomaly': anomaly_score,
            'coordination': coordination_score,
            'network': network_score,
            'historical': historical_score,
        })
        
        # Generate evidence list
        evidence = self._compile_evidence(signals, {
            'anomaly': anomaly_score,
            'coordination': coordination_score,
            'network': network_score,
            'historical': historical_score,
        })
        
        # Generate explanations
        explanations = self._generate_explanations(overall_risk, evidence)
        
        return {
            'risk_score': float(overall_risk),
            'confidence': float(confidence),
            'severity': self._classify_severity(overall_risk),
            'evidence': evidence,
            'explanations': explanations,
            'component_scores': {
                'anomaly_detection': float(anomaly_score),
                'coordination_analysis': float(coordination_score),
                'network_centrality': float(network_score),
                'historical_patterns': float(historical_score),
            }
        }
    
    def _aggregate_anomaly_score(self, anomalies: List[Dict]) -> float:
        """Aggregate individual anomaly scores"""
        if not anomalies:
            return 0.0
        
        scores = [a.get('score', 0) for a in anomalies]
        severities = [a.get('severity', 'low') for a in anomalies]
        
        # Weight by severity
        severity_weights = {'low': 0.25, 'medium': 0.5, 'high': 0.75, 'critical': 1.0}
        weighted_scores = [
            score * severity_weights.get(sev, 0.5)
            for score, sev in zip(scores, severities)
        ]
        
        # Use max and mean
        max_score = max(weighted_scores) if weighted_scores else 0
        mean_score = np.mean(weighted_scores) if weighted_scores else 0
        
        return 0.6 * max_score + 0.4 * mean_score
    
    def _extract_coordination_score(self, metrics: Dict) -> float:
        """Extract coordination risk from graph metrics"""
        if not metrics:
            return 0.0
        
        # Look for dense clusters
        clusters = metrics.get('dense_clusters', [])
        if clusters:
            # Use largest cluster's correlation
            max_correlation = max(c.get('avg_correlation', 0) for c in clusters)
            cluster_size_factor = min(clusters[0].get('size', 0) / 10, 1.0)
            return max_correlation * (0.5 + 0.5 * cluster_size_factor)
        
        return 0.0
    
    def _extract_network_score(self, entity_profiles: List[Dict]) -> float:
        """Extract network centrality risk"""
        if not entity_profiles:
            return 0.0
        
        # Average high centrality entities
        high_centrality = [
            p.get('centrality_composite', 0)
            for p in entity_profiles
            if p.get('centrality_composite', 0) > 0.7
        ]
        
        return np.mean(high_centrality) if high_centrality else 0.0
    
    def _calculate_historical_score(self, historical_data: List[Dict]) -> float:
        """Calculate risk based on historical patterns"""
        if not historical_data:
            return 0.0
        
        # Check for repeated patterns
        pattern_count = len(historical_data)
        recency_weight = sum(1 / (i + 1) for i in range(pattern_count)) / pattern_count if pattern_count > 0 else 0
        
        return min(pattern_count / 10, 1.0) * recency_weight
    
    def _calculate_confidence(self, scores: Dict) -> float:
        """
        Calculate confidence based on:
        1. Data availability (how many signals have data)
        2. Score consistency (how much scores agree)
        """
        non_zero_scores = [v for v in scores.values() if v > 0]
        
        if not non_zero_scores:
            return 0.0
        
        # Data availability
        availability = len(non_zero_scores) / len(scores)
        
        # Score consistency (lower std deviation = higher confidence)
        if len(non_zero_scores) > 1:
            std = np.std(non_zero_scores)
            consistency = 1 - min(std, 1.0)
        else:
            consistency = 0.5
        
        return 0.6 * availability + 0.4 * consistency
    
    def _compile_evidence(self, signals: Dict, scores: Dict) -> List[Dict]:
        """Compile evidence list from signals"""
        evidence = []
        
        # Anomaly evidence
        anomalies = signals.get('anomalies', [])
        if anomalies:
            top_anomalies = sorted(anomalies, key=lambda x: x.get('score', 0), reverse=True)[:3]
            for anom in top_anomalies:
                evidence.append({
                    'type': 'anomaly',
                    'severity': anom.get('severity', 'unknown'),
                    'description': anom.get('explanation', 'Anomaly detected'),
                    'timestamp': anom.get('timestamp'),
                })
        
        # Coordination evidence
        coord_metrics = signals.get('coordination_metrics', {})
        clusters = coord_metrics.get('dense_clusters', [])
        if clusters:
            evidence.append({
                'type': 'coordination',
                'severity': 'high' if clusters[0].get('avg_correlation', 0) > 0.8 else 'medium',
                'description': f"Dense coordination cluster detected with {clusters[0].get('size', 0)} members and {clusters[0].get('avg_correlation', 0):.2f} correlation",
            })
        
        return evidence
    
    def _generate_explanations(self, risk_score: float, evidence: List[Dict]) -> List[str]:
        """Generate natural language explanations"""
        explanations = []
        
        if risk_score >= 0.8:
            explanations.append("CRITICAL: Multiple high-severity signals detected indicating likely manipulation.")
        elif risk_score >= 0.6:
            explanations.append("HIGH RISK: Significant suspicious activity patterns identified.")
        elif risk_score >= 0.4:
            explanations.append("MEDIUM RISK: Some anomalous behavior detected, requires monitoring.")
        else:
            explanations.append("LOW RISK: Activity appears mostly normal with minor outliers.")
        
        # Add evidence-based explanations
        for ev in evidence[:3]:  # Top 3
            explanations.append(ev.get('description', ''))
        
        return explanations
    
    def _classify_severity(self, risk_score: float) -> str:
        """Classify overall severity"""
        if risk_score >= 0.8:
            return 'critical'
        elif risk_score >= 0.6:
            return 'high'
        elif risk_score >= 0.4:
            return 'medium'
        else:
            return 'low'
