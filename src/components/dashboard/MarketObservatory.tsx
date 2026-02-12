import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  ReferenceDot,
  ReferenceArea,
} from 'recharts';
import { TrendingUp, TrendingDown, AlertTriangle, Activity } from 'lucide-react';
import { marketData } from '@/data/mockData';
import { cn } from '@/lib/utils';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  
  const data = payload[0].payload;
  
  return (
    <div className="glass-panel-elevated p-3 rounded-lg border border-border/50">
      <p className="text-xs text-muted-foreground mb-2">
        {new Date(label).toLocaleString()}
      </p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-azure">Price</span>
          <span className="text-sm font-mono font-semibold">${data.price?.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs text-emerald">Volume</span>
          <span className="text-sm font-mono">{data.volume?.toLocaleString()}</span>
        </div>
        {data.isAnomaly && (
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50">
            <AlertTriangle className="w-3 h-3 text-crimson" />
            <span className="text-xs text-crimson">Anomaly Score: {(data.anomalyScore * 100).toFixed(0)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ 
  label, 
  value, 
  change, 
  isPositive,
  icon: Icon,
  variant = 'default'
}: { 
  label: string; 
  value: string; 
  change: string;
  isPositive: boolean;
  icon: any;
  variant?: 'default' | 'alert';
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn(
      "glass-panel rounded-xl p-4 border",
      variant === 'alert' ? "border-crimson/30 glow-crimson" : "border-border/50"
    )}
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-display font-semibold mt-1">{value}</p>
      </div>
      <div className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center",
        variant === 'alert' ? "bg-crimson/20" : "bg-secondary"
      )}>
        <Icon className={cn(
          "w-5 h-5",
          variant === 'alert' ? "text-crimson" : "text-primary"
        )} />
      </div>
    </div>
    <div className="flex items-center gap-2 mt-3">
      {isPositive ? (
        <TrendingUp className="w-3 h-3 text-emerald" />
      ) : (
        <TrendingDown className="w-3 h-3 text-crimson" />
      )}
      <span className={cn(
        "text-xs font-medium",
        isPositive ? "text-emerald" : "text-crimson"
      )}>
        {change}
      </span>
      <span className="text-xs text-muted-foreground">vs 24h ago</span>
    </div>
  </motion.div>
);

export const MarketObservatory = () => {
  const chartData = useMemo(() => {
    return marketData.slice(-60).map(d => ({
      ...d,
      time: new Date(d.timestamp).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit'
      }),
    }));
  }, []);

  const anomalyRegions = useMemo(() => {
    const regions: { start: number; end: number }[] = [];
    let inAnomaly = false;
    let start = 0;
    
    chartData.forEach((d, i) => {
      if (d.isAnomaly && !inAnomaly) {
        start = i;
        inAnomaly = true;
      } else if (!d.isAnomaly && inAnomaly) {
        regions.push({ start, end: i - 1 });
        inAnomaly = false;
      }
    });
    
    if (inAnomaly) {
      regions.push({ start, end: chartData.length - 1 });
    }
    
    return regions;
  }, [chartData]);

  const latestPrice = marketData[marketData.length - 1]?.price || 0;
  const priceChange = ((latestPrice - marketData[marketData.length - 7]?.price) / marketData[marketData.length - 7]?.price * 100).toFixed(2);
  const avgVolume = marketData.slice(-24).reduce((sum, d) => sum + d.volume, 0) / 24;
  const anomalyCount = marketData.filter(d => d.isAnomaly).length;

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Current Price"
          value={`$${latestPrice.toLocaleString()}`}
          change={`${parseFloat(priceChange) >= 0 ? '+' : ''}${priceChange}%`}
          isPositive={parseFloat(priceChange) >= 0}
          icon={Activity}
        />
        <StatCard
          label="24h Volume"
          value={`${(avgVolume * 24 / 1000).toFixed(1)}K`}
          change="+23.5%"
          isPositive={true}
          icon={TrendingUp}
        />
        <StatCard
          label="Avg Sentiment"
          value="0.67"
          change="+12.3%"
          isPositive={true}
          icon={TrendingUp}
        />
        <StatCard
          label="Anomalies Detected"
          value={anomalyCount.toString()}
          change="+2 new"
          isPositive={false}
          icon={AlertTriangle}
          variant="alert"
        />
      </div>

      {/* Main Price Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-panel-elevated rounded-xl p-6 border border-border/50"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display text-lg">Price & Volume Analysis</h3>
            <p className="text-sm text-muted-foreground">BTC/USDT with anomaly detection overlay</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-azure" />
              <span className="text-muted-foreground">Price</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald/50" />
              <span className="text-muted-foreground">Volume</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-crimson/50" style={{ width: 24, height: 12, background: 'rgba(239, 68, 68, 0.2)' }} />
              <span className="text-muted-foreground">Anomaly Region</span>
            </div>
          </div>
        </div>
        
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <defs>
                <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(210, 100%, 56%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(210, 100%, 56%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(158, 64%, 42%)" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="hsl(158, 64%, 42%)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(222, 30%, 18%)" 
                vertical={false}
              />
              <XAxis 
                dataKey="time" 
                tick={{ fill: 'hsl(220, 15%, 55%)', fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: 'hsl(222, 30%, 18%)' }}
                interval="preserveStartEnd"
              />
              <YAxis 
                yAxisId="price"
                orientation="right"
                tick={{ fill: 'hsl(220, 15%, 55%)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                domain={['dataMin - 1000', 'dataMax + 1000']}
              />
              <YAxis 
                yAxisId="volume"
                orientation="left"
                tick={{ fill: 'hsl(220, 15%, 55%)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Anomaly regions */}
              {anomalyRegions.map((region, i) => (
                <ReferenceArea
                  key={i}
                  yAxisId="price"
                  x1={chartData[region.start]?.time}
                  x2={chartData[region.end]?.time}
                  fill="hsl(0, 72%, 51%)"
                  fillOpacity={0.1}
                  stroke="hsl(0, 72%, 51%)"
                  strokeOpacity={0.3}
                />
              ))}
              
              <Bar 
                yAxisId="volume"
                dataKey="volume" 
                fill="url(#volumeGradient)"
                radius={[2, 2, 0, 0]}
              />
              <Area
                yAxisId="price"
                type="monotone"
                dataKey="price"
                stroke="hsl(210, 100%, 56%)"
                strokeWidth={2}
                fill="url(#priceGradient)"
              />
              
              {/* Anomaly markers */}
              {chartData.filter(d => d.isAnomaly).map((d, i) => (
                <ReferenceDot
                  key={i}
                  yAxisId="price"
                  x={d.time}
                  y={d.price}
                  r={6}
                  fill="hsl(0, 72%, 51%)"
                  stroke="hsl(0, 85%, 60%)"
                  strokeWidth={2}
                />
              ))}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Sentiment Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-panel-elevated rounded-xl p-6 border border-border/50"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display text-lg">Sentiment Trajectory</h3>
            <p className="text-sm text-muted-foreground">Social signal aggregation over time</p>
          </div>
        </div>
        
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="sentimentGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(43, 74%, 49%)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(43, 74%, 49%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="hsl(222, 30%, 18%)" 
                vertical={false}
              />
              <XAxis 
                dataKey="time" 
                tick={{ fill: 'hsl(220, 15%, 55%)', fontSize: 10 }}
                tickLine={false}
                axisLine={{ stroke: 'hsl(222, 30%, 18%)' }}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fill: 'hsl(220, 15%, 55%)', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                domain={[0, 1]}
                tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="sentiment"
                stroke="hsl(43, 74%, 49%)"
                strokeWidth={2}
                fill="url(#sentimentGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};
