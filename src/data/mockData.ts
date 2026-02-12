// SignalMesh Mock Data
// Realistic simulation data for market intelligence platform

export interface MarketDataPoint {
  timestamp: string;
  price: number;
  volume: number;
  sentiment: number;
  isAnomaly?: boolean;
  anomalyScore?: number;
}

export interface CoordinationNode {
  id: string;
  label: string;
  type: 'wallet' | 'exchange' | 'entity';
  riskScore: number;
  tradingVolume: number;
  connections: number;
  clusterId?: number;
  x?: number;
  y?: number;
}

export interface CoordinationEdge {
  source: string;
  target: string;
  weight: number;
  type: 'timing' | 'volume' | 'pattern';
  timestamp: string;
  flowDirection?: 'forward' | 'backward' | 'bidirectional';
  flowIntensity?: number;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  type: 'connection' | 'cluster_formation' | 'data_flow' | 'anomaly';
  actors: string[];
  description: string;
  intensity: number;
}

export interface Cluster {
  id: number;
  nodes: string[];
  density: number;
  riskScore: number;
  label: string;
  color: string;
}

export interface SuspiciousEvent {
  id: string;
  timestamp: string;
  type: 'pump_dump' | 'wash_trade' | 'spoofing' | 'coordination';
  asset: string;
  riskScore: number;
  confidence: number;
  actors: string[];
  evidence: string[];
  status: 'active' | 'investigating' | 'resolved' | 'dismissed';
}

export interface RiskDossier {
  overallScore: number;
  confidenceLow: number;
  confidenceHigh: number;
  primaryRiskType: string;
  evidencePoints: {
    label: string;
    impact: 'high' | 'medium' | 'low';
    description: string;
  }[];
  timeframe: string;
  affectedAssets: string[];
}

// Generate realistic market data with anomalies
export const generateMarketData = (days: number = 30): MarketDataPoint[] => {
  const data: MarketDataPoint[] = [];
  let basePrice = 42500;
  const now = new Date();
  
  const anomalyWindows = [
    { start: 5, end: 7 },
    { start: 18, end: 20 },
    { start: 25, end: 26 },
  ];
  
  for (let day = 0; day < days; day++) {
    for (let hour = 0; hour < 24; hour += 4) {
      const timestamp = new Date(now);
      timestamp.setDate(now.getDate() - (days - day));
      timestamp.setHours(hour, 0, 0, 0);
      
      const isInAnomalyWindow = anomalyWindows.some(w => day >= w.start && day <= w.end);
      
      let priceChange = (Math.random() - 0.5) * 200;
      let volume = 1000 + Math.random() * 2000;
      let sentiment = 0.5 + (Math.random() - 0.5) * 0.3;
      
      if (isInAnomalyWindow) {
        if (hour === 8 || hour === 12) {
          priceChange = Math.random() * 800 + 200;
          volume = 5000 + Math.random() * 8000;
          sentiment = 0.8 + Math.random() * 0.15;
        }
      }
      
      basePrice += priceChange;
      basePrice = Math.max(basePrice, 35000);
      basePrice = Math.min(basePrice, 55000);
      
      const isAnomaly = isInAnomalyWindow && (hour === 8 || hour === 12);
      
      data.push({
        timestamp: timestamp.toISOString(),
        price: Math.round(basePrice * 100) / 100,
        volume: Math.round(volume),
        sentiment: Math.round(sentiment * 100) / 100,
        isAnomaly,
        anomalyScore: isAnomaly ? 0.7 + Math.random() * 0.25 : undefined,
      });
    }
  }
  
  return data;
};

// Coordination network data with cluster assignments
export const coordinationNodes: CoordinationNode[] = [
  { id: 'W001', label: '0x7a3f...8c2d', type: 'wallet', riskScore: 87, tradingVolume: 2450000, connections: 8, clusterId: 1 },
  { id: 'W002', label: '0x9b1e...4f7a', type: 'wallet', riskScore: 92, tradingVolume: 3100000, connections: 12, clusterId: 1 },
  { id: 'W003', label: '0x2c8d...9e1b', type: 'wallet', riskScore: 78, tradingVolume: 1800000, connections: 6, clusterId: 2 },
  { id: 'W004', label: '0x5f2a...3c8e', type: 'wallet', riskScore: 65, tradingVolume: 980000, connections: 4, clusterId: 2 },
  { id: 'W005', label: '0x8e4c...7d2f', type: 'wallet', riskScore: 89, tradingVolume: 2780000, connections: 9, clusterId: 1 },
  { id: 'W006', label: '0x1d9b...6a4c', type: 'wallet', riskScore: 45, tradingVolume: 450000, connections: 2, clusterId: 3 },
  { id: 'W007', label: '0x4a7e...1b5d', type: 'wallet', riskScore: 82, tradingVolume: 2100000, connections: 7, clusterId: 1 },
  { id: 'W008', label: '0x6c3f...8e9a', type: 'wallet', riskScore: 71, tradingVolume: 1350000, connections: 5, clusterId: 1 },
  { id: 'E001', label: 'Exchange A', type: 'exchange', riskScore: 35, tradingVolume: 15000000, connections: 15, clusterId: 0 },
  { id: 'E002', label: 'Exchange B', type: 'exchange', riskScore: 28, tradingVolume: 12000000, connections: 11, clusterId: 0 },
  { id: 'ENT01', label: 'Entity Alpha', type: 'entity', riskScore: 95, tradingVolume: 8500000, connections: 18, clusterId: 1 },
];

export const coordinationEdges: CoordinationEdge[] = [
  { source: 'W001', target: 'W002', weight: 0.89, type: 'timing', timestamp: '2024-01-15T14:23:00Z', flowDirection: 'bidirectional', flowIntensity: 0.9 },
  { source: 'W001', target: 'W005', weight: 0.76, type: 'pattern', timestamp: '2024-01-15T14:25:00Z', flowDirection: 'forward', flowIntensity: 0.7 },
  { source: 'W002', target: 'W003', weight: 0.82, type: 'timing', timestamp: '2024-01-15T14:23:30Z', flowDirection: 'forward', flowIntensity: 0.8 },
  { source: 'W002', target: 'W007', weight: 0.91, type: 'volume', timestamp: '2024-01-15T14:24:00Z', flowDirection: 'bidirectional', flowIntensity: 0.95 },
  { source: 'W003', target: 'W004', weight: 0.68, type: 'pattern', timestamp: '2024-01-15T14:26:00Z', flowDirection: 'forward', flowIntensity: 0.6 },
  { source: 'W005', target: 'W007', weight: 0.85, type: 'timing', timestamp: '2024-01-15T14:23:45Z', flowDirection: 'bidirectional', flowIntensity: 0.85 },
  { source: 'W005', target: 'W008', weight: 0.72, type: 'volume', timestamp: '2024-01-15T14:27:00Z', flowDirection: 'forward', flowIntensity: 0.7 },
  { source: 'W007', target: 'W008', weight: 0.79, type: 'pattern', timestamp: '2024-01-15T14:25:30Z', flowDirection: 'forward', flowIntensity: 0.75 },
  { source: 'W001', target: 'E001', weight: 0.45, type: 'volume', timestamp: '2024-01-15T14:30:00Z', flowDirection: 'forward', flowIntensity: 0.5 },
  { source: 'W002', target: 'E001', weight: 0.52, type: 'volume', timestamp: '2024-01-15T14:31:00Z', flowDirection: 'forward', flowIntensity: 0.55 },
  { source: 'W005', target: 'E002', weight: 0.48, type: 'volume', timestamp: '2024-01-15T14:32:00Z', flowDirection: 'forward', flowIntensity: 0.5 },
  { source: 'ENT01', target: 'W001', weight: 0.94, type: 'pattern', timestamp: '2024-01-15T14:20:00Z', flowDirection: 'forward', flowIntensity: 1.0 },
  { source: 'ENT01', target: 'W002', weight: 0.96, type: 'pattern', timestamp: '2024-01-15T14:20:15Z', flowDirection: 'forward', flowIntensity: 1.0 },
  { source: 'ENT01', target: 'W005', weight: 0.88, type: 'timing', timestamp: '2024-01-15T14:20:30Z', flowDirection: 'forward', flowIntensity: 0.9 },
  { source: 'ENT01', target: 'W007', weight: 0.92, type: 'timing', timestamp: '2024-01-15T14:20:45Z', flowDirection: 'forward', flowIntensity: 0.95 },
];

// Detected clusters
export const detectedClusters: Cluster[] = [
  { 
    id: 1, 
    nodes: ['ENT01', 'W001', 'W002', 'W005', 'W007', 'W008'], 
    density: 0.78, 
    riskScore: 91, 
    label: 'Primary Coordination Ring',
    color: 'hsl(0, 72%, 51%)'  // Crimson
  },
  { 
    id: 2, 
    nodes: ['W003', 'W004'], 
    density: 0.65, 
    riskScore: 72, 
    label: 'Secondary Wash Pattern',
    color: 'hsl(43, 74%, 49%)'  // Gold
  },
  { 
    id: 3, 
    nodes: ['W006'], 
    density: 0, 
    riskScore: 45, 
    label: 'Isolated Actor',
    color: 'hsl(158, 64%, 42%)'  // Emerald
  },
];

// Timeline events for replay
export const timelineEvents: TimelineEvent[] = [
  { id: 'TE001', timestamp: '2024-01-15T14:20:00Z', type: 'connection', actors: ['ENT01', 'W001'], description: 'Entity Alpha initiates connection to W001', intensity: 0.94 },
  { id: 'TE002', timestamp: '2024-01-15T14:20:15Z', type: 'connection', actors: ['ENT01', 'W002'], description: 'Entity Alpha establishes link to W002', intensity: 0.96 },
  { id: 'TE003', timestamp: '2024-01-15T14:20:30Z', type: 'connection', actors: ['ENT01', 'W005'], description: 'Timing signal from Entity Alpha to W005', intensity: 0.88 },
  { id: 'TE004', timestamp: '2024-01-15T14:20:45Z', type: 'connection', actors: ['ENT01', 'W007'], description: 'Entity Alpha completes coordination setup', intensity: 0.92 },
  { id: 'TE005', timestamp: '2024-01-15T14:21:00Z', type: 'cluster_formation', actors: ['ENT01', 'W001', 'W002', 'W005', 'W007'], description: 'Primary cluster detected - density 0.78', intensity: 0.85 },
  { id: 'TE006', timestamp: '2024-01-15T14:23:00Z', type: 'data_flow', actors: ['W001', 'W002'], description: 'High-frequency data exchange initiated', intensity: 0.89 },
  { id: 'TE007', timestamp: '2024-01-15T14:23:30Z', type: 'data_flow', actors: ['W002', 'W003'], description: 'Cross-cluster signal propagation', intensity: 0.82 },
  { id: 'TE008', timestamp: '2024-01-15T14:23:45Z', type: 'data_flow', actors: ['W005', 'W007'], description: 'Synchronized timing pattern detected', intensity: 0.85 },
  { id: 'TE009', timestamp: '2024-01-15T14:24:00Z', type: 'anomaly', actors: ['W002', 'W007'], description: 'Volume anomaly - coordinated spike', intensity: 0.91 },
  { id: 'TE010', timestamp: '2024-01-15T14:25:00Z', type: 'data_flow', actors: ['W001', 'W005'], description: 'Pattern propagation within cluster', intensity: 0.76 },
  { id: 'TE011', timestamp: '2024-01-15T14:26:00Z', type: 'cluster_formation', actors: ['W003', 'W004'], description: 'Secondary cluster emerges', intensity: 0.68 },
  { id: 'TE012', timestamp: '2024-01-15T14:30:00Z', type: 'data_flow', actors: ['W001', 'E001'], description: 'Exit flow to Exchange A begins', intensity: 0.45 },
  { id: 'TE013', timestamp: '2024-01-15T14:31:00Z', type: 'data_flow', actors: ['W002', 'E001'], description: 'Coordinated exit continues', intensity: 0.52 },
  { id: 'TE014', timestamp: '2024-01-15T14:32:00Z', type: 'data_flow', actors: ['W005', 'E002'], description: 'Split exit to Exchange B', intensity: 0.48 },
];

// Suspicious events
export const suspiciousEvents: SuspiciousEvent[] = [
  {
    id: 'EVT001',
    timestamp: '2024-01-20T14:23:00Z',
    type: 'pump_dump',
    asset: 'BTC/USDT',
    riskScore: 87,
    confidence: 82,
    actors: ['W001', 'W002', 'W005', 'W007'],
    evidence: [
      'Synchronized buy orders within 2.3s window',
      'Volume 340% above 24h average',
      'Sentiment spike preceded price movement by 4 minutes',
      'Pattern matches historical manipulation signature M-42',
    ],
    status: 'active',
  },
  {
    id: 'EVT002',
    timestamp: '2024-01-18T09:45:00Z',
    type: 'wash_trade',
    asset: 'ETH/USDT',
    riskScore: 72,
    confidence: 68,
    actors: ['W003', 'W004'],
    evidence: [
      'Circular trading pattern detected',
      'Same wallet family (97% confidence)',
      'No net position change over 48h',
    ],
    status: 'investigating',
  },
  {
    id: 'EVT003',
    timestamp: '2024-01-15T16:12:00Z',
    type: 'coordination',
    asset: 'SOL/USDT',
    riskScore: 91,
    confidence: 88,
    actors: ['ENT01', 'W001', 'W002', 'W005', 'W007', 'W008'],
    evidence: [
      'Entity Alpha linked to 6 coordinated wallets',
      'Timing correlation: 0.94 (critical threshold: 0.70)',
      'Order book manipulation signature detected',
      'Cross-exchange arbitrage pattern',
      'Social media campaign coincided with price action',
    ],
    status: 'active',
  },
  {
    id: 'EVT004',
    timestamp: '2024-01-10T11:30:00Z',
    type: 'spoofing',
    asset: 'BTC/USDT',
    riskScore: 65,
    confidence: 71,
    actors: ['W006'],
    evidence: [
      'Large orders placed and cancelled within 500ms',
      'Order book depth manipulation',
    ],
    status: 'resolved',
  },
];

// Current risk dossier
export const currentDossier: RiskDossier = {
  overallScore: 87,
  confidenceLow: 79,
  confidenceHigh: 94,
  primaryRiskType: 'Coordinated Pump & Dump',
  evidencePoints: [
    {
      label: 'Timing Synchronization',
      impact: 'high',
      description: 'Buy orders from 4 wallets executed within 2.3 second window, statistical probability < 0.001%',
    },
    {
      label: 'Volume Anomaly',
      impact: 'high',
      description: 'Trading volume 340% above 24-hour moving average during suspected window',
    },
    {
      label: 'Sentiment Correlation',
      impact: 'medium',
      description: 'Social media sentiment spike preceded price movement by 4 minutes (causal pattern)',
    },
    {
      label: 'Historical Pattern Match',
      impact: 'high',
      description: 'Behavioral signature matches documented manipulation case M-42 with 89% similarity',
    },
    {
      label: 'Graph Density',
      impact: 'medium',
      description: 'Coordination subgraph density 0.78 (threshold for suspicion: 0.60)',
    },
  ],
  timeframe: '2024-01-20 14:20 - 14:45 UTC',
  affectedAssets: ['BTC/USDT', 'ETH/USDT'],
};

// Signal timeline data
export interface SignalPoint {
  timestamp: string;
  priceSignal: number;
  volumeSignal: number;
  sentimentSignal: number;
  correlationScore: number;
}

export const generateSignalTimeline = (): SignalPoint[] => {
  const signals: SignalPoint[] = [];
  const now = new Date();
  
  for (let i = 0; i < 48; i++) {
    const timestamp = new Date(now);
    timestamp.setHours(now.getHours() - (48 - i));
    
    const isEventWindow = i >= 24 && i <= 28;
    
    signals.push({
      timestamp: timestamp.toISOString(),
      priceSignal: isEventWindow ? 0.7 + Math.random() * 0.25 : Math.random() * 0.4,
      volumeSignal: isEventWindow ? 0.8 + Math.random() * 0.15 : Math.random() * 0.35,
      sentimentSignal: isEventWindow && i >= 22 ? 0.75 + Math.random() * 0.2 : Math.random() * 0.3,
      correlationScore: isEventWindow ? 0.85 + Math.random() * 0.1 : Math.random() * 0.4,
    });
  }
  
  return signals;
};

export const marketData = generateMarketData();
export const signalTimeline = generateSignalTimeline();
