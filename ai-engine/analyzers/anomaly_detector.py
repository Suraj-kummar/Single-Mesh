"""
Anomaly Detection Module

Implements multiple anomaly detection algorithms:
- Isolation Forest (multivariate)
- Local Outlier Factor (density-based)
- Statistical change-point detection
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor
from sklearn.preprocessing import StandardScaler
from typing import List, Dict, Tuple
import logging

logger = logging.getLogger(__name__)


class AnomalyDetector:
    """
    Multi-algorithm anomaly detection for market data
    """
    
    def __init__(self, contamination=0.05):
        self.contamination = contamination
        self.scaler = StandardScaler()
        
    def detect_price_anomalies(self, data: pd.DataFrame) -> List[Dict]:
        """
        Detect price anomalies using Isolation Forest
        
        Args:
            data: DataFrame with columns [timestamp, price, volume, sentiment]
            
        Returns:
            List of anomaly dictionaries with scores and explanations
        """
        if len(data) < 10:
            logger.warning("Insufficient data for anomaly detection")
            return []
        
        # Feature engineering
        features = self._engineer_features(data)
        
        # Normalize features
        features_scaled = self.scaler.fit_transform(features)
        
        # Isolation Forest
        iso_forest = IsolationForest(
            contamination=self.contamination,
            random_state=42,
            n_estimators=100
        )
        iso_predictions = iso_forest.fit_predict(features_scaled)
        iso_scores = iso_forest.score_samples(features_scaled)
        
        # Local Outlier Factor
        lof = LocalOutlierFactor(
            contamination=self.contamination,
            novelty=False
        )
        lof_predictions = lof.fit_predict(features_scaled)
        lof_scores = lof.negative_outlier_factor_
        
        # Ensemble: combine predictions
        anomalies = []
        for idx in range(len(data)):
            if iso_predictions[idx] == -1 or lof_predictions[idx] == -1:
                # Convert scores to 0-1 range
                iso_score_norm = self._normalize_score(-iso_scores[idx])
                lof_score_norm = self._normalize_score(-lof_scores[idx])
                
                ensemble_score = (iso_score_norm + lof_score_norm) / 2
                confidence = self._calculate_confidence(iso_score_norm, lof_score_norm)
                
                anomaly = {
                    'index': idx,
                    'timestamp': data.iloc[idx]['timestamp'],
                    'price': float(data.iloc[idx]['price']),
                    'volume': float(data.iloc[idx]['volume']),
                    'score': float(ensemble_score),
                    'confidence': float(confidence),
                    'type': self._classify_anomaly_type(data, idx),
                    'severity': self._classify_severity(ensemble_score),
                    'explanation': self._generate_explanation(data, idx, ensemble_score),
                }
                
                anomalies.append(anomaly)
        
        logger.info(f"Detected {len(anomalies)} anomalies out of {len(data)} data points")
        return anomalies
    
    def _engineer_features(self, data: pd.DataFrame) -> np.ndarray:
        """Create features for anomaly detection"""
        df = data.copy()
        
        # Price features
        df['price_pct_change'] = df['price'].pct_change().fillna(0)
        df['price_zscore'] = (df['price'] - df['price'].mean()) / df['price'].std()
        
        # Volume features
        df['volume_pct_change'] = df['volume'].pct_change().fillna(0)
        df['volume_zscore'] = (df['volume'] - df['volume'].mean()) / df['volume'].std()
        
        # Rolling statistics
        df['price_roll_std'] = df['price'].rolling(window=10, min_periods=1).std().fillna(0)
        df['volume_roll_std'] = df['volume'].rolling(window=10, min_periods=1).std().fillna(0)
        
        # Sentiment if available
        if 'sentiment' in df.columns:
            df['sentiment_zscore'] = (df['sentiment'] - df['sentiment'].mean()) / df['sentiment'].std().replace(0, 1)
        else:
            df['sentiment_zscore'] = 0
        
        feature_cols = [
            'price_pct_change', 'price_zscore', 'price_roll_std',
            'volume_pct_change', 'volume_zscore', 'volume_roll_std',
            'sentiment_zscore'
        ]
        
        return df[feature_cols].fillna(0).values
    
    def _normalize_score(self, score: float) -> float:
        """Normalize anomaly score to 0-1 range"""
        # Scores are typically in range [-1, 1] for these algorithms
        return min(max((score + 1) / 2, 0), 1)
    
    def _calculate_confidence(self, score1: float, score2: float) -> float:
        """Calculate confidence based on agreement between algorithms"""
        agreement = 1 - abs(score1 - score2)
        base_confidence = (score1 + score2) / 2
        return base_confidence * (0.5 + 0.5 * agreement)
    
    def _classify_anomaly_type(self, data: pd.DataFrame, idx: int) -> str:
        """Classify the type of anomaly"""
        row = data.iloc[idx]
        
        price_change = abs(row['price'] - data.iloc[max(0, idx-1)]['price']) / data.iloc[max(0, idx-1)]['price']
        volume_change = row['volume'] / data['volume'].mean() if data['volume'].mean() > 0 else 1
        
        if price_change > 0.05 and volume_change > 2:
            return 'price_volume_spike'
        elif price_change > 0.05:
            return 'price_spike'
        elif volume_change > 2:
            return 'volume_surge'
        else:
            return 'statistical_outlier'
    
    def _classify_severity(self, score: float) -> str:
        """Classify severity based on anomaly score"""
        if score >= 0.9:
            return 'critical'
        elif score >= 0.75:
            return 'high'
        elif score >= 0.5:
            return 'medium'
        else:
            return 'low'
    
    def _generate_explanation(self, data: pd.DataFrame, idx: int, score: float) -> str:
        """Generate human-readable explanation"""
        row = data.iloc[idx]
        prev_row = data.iloc[max(0, idx-1)]
        
        price_change_pct = ((row['price'] - prev_row['price']) / prev_row['price'] * 100) if prev_row['price'] > 0 else 0
        volume_ratio = row['volume'] / data['volume'].mean() if data['volume'].mean() > 0 else 1
        
        explanation = f"Anomaly detected at {row['timestamp']}: "
        
        if abs(price_change_pct) > 5:
            explanation += f"Price {('increased' if price_change_pct > 0 else 'decreased')} by {abs(price_change_pct):.1f}%. "
        
        if volume_ratio > 2:
            explanation += f"Volume is {volume_ratio:.1f}x above average. "
        
        explanation += f"Risk score: {score:.2f}"
        
        return explanation


def detect_volume_spikes(data: pd.DataFrame, threshold_multiplier: float = 3.0) -> List[Dict]:
    """
    Simple threshold-based volume spike detection
    """
    mean_volume = data['volume'].mean()
    std_volume = data['volume'].std()
    threshold = mean_volume + threshold_multiplier * std_volume
    
    spikes = []
    for idx, row in data.iterrows():
        if row['volume'] > threshold:
            spikes.append({
                'index': idx,
                'timestamp': row['timestamp'],
                'volume': float(row['volume']),
                'threshold': float(threshold),
                'multiplier': float(row['volume'] / mean_volume),
            })
    
    return spikes
