import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
} from 'recharts';
import { AlertCircle, TrendingUp, MessageSquare, Activity } from 'lucide-react';
import { signalTimeline } from '@/data/mockData';
import { cn } from '@/lib/utils';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  
  const data = payload[0].payload;
  
  return (
    <div className="glass-panel-elevated p-4 rounded-lg border border-border/50">
      <p className="text-xs text-muted-foreground mb-3">
        {new Date(label).toLocaleString()}
      </p>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-azure" />
            <span className="text-xs text-muted-foreground">Price Signal</span>
          </div>
          <span className="text-sm font-mono">{(data.priceSignal * 100).toFixed(0)}%</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald" />
            <span className="text-xs text-muted-foreground">Volume Signal</span>
          </div>
          <span className="text-sm font-mono">{(data.volumeSignal * 100).toFixed(0)}%</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-gold" />
            <span className="text-xs text-muted-foreground">Sentiment Signal</span>
          </div>
          <span className="text-sm font-mono">{(data.sentimentSignal * 100).toFixed(0)}%</span>
        </div>
        <div className="pt-2 mt-2 border-t border-border/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Correlation Score</span>
            <span className={cn(
              "text-sm font-semibold font-mono",
              data.correlationScore > 0.7 ? "text-crimson" : "text-muted-foreground"
            )}>
              {(data.correlationScore * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SignalCard = ({ 
  label, 
  icon: Icon, 
  current, 
  peak, 
  color 
}: { 
  label: string; 
  icon: any; 
  current: number; 
  peak: number;
  color: string;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="glass-panel rounded-xl p-4 border border-border/50"
  >
    <div className="flex items-center gap-3 mb-3">
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", color)}>
        <Icon className="w-4 h-4" />
      </div>
      <span className="text-sm font-medium">{label}</span>
    </div>
    <div className="flex items-end justify-between">
      <div>
        <p className="text-xs text-muted-foreground mb-1">Current</p>
        <p className="text-2xl font-display font-semibold">{(current * 100).toFixed(0)}%</p>
      </div>
      <div className="text-right">
        <p className="text-xs text-muted-foreground mb-1">Peak (48h)</p>
        <p className="text-lg font-mono text-muted-foreground">{(peak * 100).toFixed(0)}%</p>
      </div>
    </div>
  </motion.div>
);

export const SignalTimeline = () => {
  const chartData = signalTimeline.map(d => ({
    ...d,
    time: new Date(d.timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
    }),
  }));

  // Find event window indices
  const eventStart = chartData.findIndex((d, i) => 
    i >= 22 && d.correlationScore > 0.7
  );
  const eventEnd = chartData.reduce((lastIdx, d, i) => 
    i <= 30 && d.correlationScore > 0.7 ? i : lastIdx, -1
  );

  const latestData = signalTimeline[signalTimeline.length - 1];
  const peakPrice = Math.max(...signalTimeline.map(d => d.priceSignal));
  const peakVolume = Math.max(...signalTimeline.map(d => d.volumeSignal));
  const peakSentiment = Math.max(...signalTimeline.map(d => d.sentimentSignal));

  return (
    <div className="space-y-6">
      {/* Signal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SignalCard
          label="Price Signal"
          icon={TrendingUp}
          current={latestData.priceSignal}
          peak={peakPrice}
          color="bg-azure/20 text-azure"
        />
        <SignalCard
          label="Volume Signal"
          icon={Activity}
          current={latestData.volumeSignal}
          peak={peakVolume}
          color="bg-emerald/20 text-emerald"
        />
        <SignalCard
          label="Sentiment Signal"
          icon={MessageSquare}
          current={latestData.sentimentSignal}
          peak={peakSentiment}
          color="bg-gold/20 text-gold"
        />
      </div>

      {/* Main Timeline Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-panel-elevated rounded-xl p-6 border border-border/50"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display text-lg">Multi-Signal Correlation Timeline</h3>
            <p className="text-sm text-muted-foreground">48-hour signal overlay with event detection</p>
          </div>
          <div className="flex items-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-azure" />
              <span className="text-muted-foreground">Price</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-emerald" />
              <span className="text-muted-foreground">Volume</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-gold" />
              <span className="text-muted-foreground">Sentiment</span>
            </div>
          </div>
        </div>

        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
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

              {/* Event window highlight */}
              {eventStart >= 0 && eventEnd >= 0 && (
                <ReferenceArea
                  x1={chartData[eventStart]?.time}
                  x2={chartData[eventEnd]?.time}
                  fill="hsl(0, 72%, 51%)"
                  fillOpacity={0.1}
                  stroke="hsl(0, 72%, 51%)"
                  strokeOpacity={0.3}
                  strokeDasharray="4 4"
                />
              )}

              {/* Correlation threshold line */}
              <ReferenceLine 
                y={0.7} 
                stroke="hsl(0, 72%, 51%)" 
                strokeDasharray="8 4"
                strokeOpacity={0.5}
              />

              <Line
                type="monotone"
                dataKey="priceSignal"
                stroke="hsl(210, 100%, 56%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: 'hsl(210, 100%, 56%)' }}
              />
              <Line
                type="monotone"
                dataKey="volumeSignal"
                stroke="hsl(158, 64%, 42%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: 'hsl(158, 64%, 42%)' }}
              />
              <Line
                type="monotone"
                dataKey="sentimentSignal"
                stroke="hsl(43, 74%, 49%)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: 'hsl(43, 74%, 49%)' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Event Annotation */}
        <div className="mt-4 pt-4 border-t border-border/50">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-crimson/10 border border-crimson/30">
            <AlertCircle className="w-5 h-5 text-crimson shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-crimson">Correlated Event Window Detected</p>
              <p className="text-xs text-muted-foreground mt-1">
                High correlation (85%+) between price, volume, and sentiment signals detected during 
                highlighted window. Sentiment spike preceded price movement by approximately 4 hours, 
                suggesting possible information asymmetry or coordinated narrative campaign.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Correlation Score Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-panel-elevated rounded-xl p-6 border border-border/50"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display text-lg">Cross-Signal Correlation Score</h3>
            <p className="text-sm text-muted-foreground">Measures synchronization between all signal types</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Suspicion Threshold</p>
            <p className="text-sm font-mono text-crimson">70%</p>
          </div>
        </div>

        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <defs>
                <linearGradient id="correlationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(0, 72%, 51%)" stopOpacity={0} />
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
              
              <ReferenceLine 
                y={0.7} 
                stroke="hsl(0, 72%, 51%)" 
                strokeDasharray="8 4"
                label={{ 
                  value: 'Threshold', 
                  fill: 'hsl(0, 72%, 51%)', 
                  fontSize: 10,
                  position: 'insideTopRight'
                }}
              />

              <Line
                type="monotone"
                dataKey="correlationScore"
                stroke="hsl(0, 72%, 51%)"
                strokeWidth={2}
                dot={false}
                fill="url(#correlationGradient)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};
