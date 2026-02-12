import { motion } from 'framer-motion';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText,
  ChevronRight,
  Shield,
  TrendingUp,
  Users,
  BarChart3
} from 'lucide-react';
import { currentDossier, suspiciousEvents } from '@/data/mockData';
import { cn } from '@/lib/utils';

const getRiskLevel = (score: number) => {
  if (score >= 80) return { label: 'Critical', color: 'text-crimson', bg: 'bg-crimson/20', border: 'border-crimson/40' };
  if (score >= 60) return { label: 'High', color: 'text-amber', bg: 'bg-amber/20', border: 'border-amber/40' };
  if (score >= 40) return { label: 'Medium', color: 'text-gold', bg: 'bg-gold/20', border: 'border-gold/40' };
  return { label: 'Low', color: 'text-emerald', bg: 'bg-emerald/20', border: 'border-emerald/40' };
};

const RiskGauge = ({ score, low, high }: { score: number; low: number; high: number }) => {
  const riskLevel = getRiskLevel(score);
  const percentage = score / 100;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - percentage * 0.75);

  return (
    <div className="relative w-48 h-48">
      <svg className="w-full h-full -rotate-[135deg]" viewBox="0 0 100 100">
        {/* Background arc */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="hsl(222, 30%, 15%)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.75} ${circumference}`}
        />
        {/* Score arc */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={score >= 80 ? 'hsl(0, 72%, 51%)' : score >= 60 ? 'hsl(38, 92%, 50%)' : 'hsl(43, 74%, 49%)'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 1s ease-out',
            filter: 'drop-shadow(0 0 6px currentColor)',
          }}
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-4xl font-display font-bold", riskLevel.color)}>
          {score}
        </span>
        <span className={cn("text-sm font-medium", riskLevel.color)}>
          {riskLevel.label}
        </span>
        <div className="text-xs text-muted-foreground mt-1">
          <span>CI: {low}–{high}</span>
        </div>
      </div>
    </div>
  );
};

const EvidenceItem = ({ 
  label, 
  impact, 
  description 
}: { 
  label: string; 
  impact: 'high' | 'medium' | 'low'; 
  description: string;
}) => {
  const impactStyles = {
    high: { dot: 'bg-crimson', badge: 'bg-crimson/20 text-crimson border-crimson/30' },
    medium: { dot: 'bg-amber', badge: 'bg-amber/20 text-amber border-amber/30' },
    low: { dot: 'bg-emerald', badge: 'bg-emerald/20 text-emerald border-emerald/30' },
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
    >
      <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", impactStyles[impact].dot)} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium">{label}</span>
          <span className={cn(
            "px-1.5 py-0.5 text-[10px] rounded border uppercase tracking-wider",
            impactStyles[impact].badge
          )}>
            {impact}
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
};

const RecentEvent = ({ event }: { event: typeof suspiciousEvents[0] }) => {
  const statusStyles = {
    active: { icon: AlertTriangle, color: 'text-crimson', bg: 'bg-crimson/20' },
    investigating: { icon: Clock, color: 'text-amber', bg: 'bg-amber/20' },
    resolved: { icon: CheckCircle2, color: 'text-emerald', bg: 'bg-emerald/20' },
    dismissed: { icon: FileText, color: 'text-muted-foreground', bg: 'bg-muted' },
  };

  const style = statusStyles[event.status];
  const Icon = style.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={cn("w-6 h-6 rounded flex items-center justify-center", style.bg)}>
            <Icon className={cn("w-3.5 h-3.5", style.color)} />
          </div>
          <span className="text-sm font-medium capitalize">
            {event.type.replace('_', ' ')}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          {new Date(event.timestamp).toLocaleDateString()}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>{event.asset}</span>
          <span>•</span>
          <span>{event.actors.length} actors</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn(
            "text-sm font-semibold",
            event.riskScore >= 80 ? "text-crimson" : 
            event.riskScore >= 60 ? "text-amber" : "text-gold"
          )}>
            {event.riskScore}
          </span>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
        </div>
      </div>
    </motion.div>
  );
};

export const RiskDossier = () => {
  const riskLevel = getRiskLevel(currentDossier.overallScore);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Risk Score Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="lg:col-span-2 glass-panel-elevated rounded-xl p-6 border border-border/50"
      >
        <div className="flex items-start gap-6 mb-6">
          <RiskGauge 
            score={currentDossier.overallScore}
            low={currentDossier.confidenceLow}
            high={currentDossier.confidenceHigh}
          />
          
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-5 h-5 text-primary" />
              <h3 className="font-display text-xl">Current Threat Assessment</h3>
            </div>
            
            <div className={cn(
              "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border mb-4",
              riskLevel.bg, riskLevel.border
            )}>
              <AlertTriangle className={cn("w-4 h-4", riskLevel.color)} />
              <span className={cn("text-sm font-medium", riskLevel.color)}>
                {currentDossier.primaryRiskType}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Timeframe</p>
                <p className="text-sm font-mono">{currentDossier.timeframe}</p>
              </div>
              <div className="p-3 rounded-lg bg-secondary/30">
                <p className="text-xs text-muted-foreground mb-1">Affected Assets</p>
                <div className="flex flex-wrap gap-1">
                  {currentDossier.affectedAssets.map(asset => (
                    <span key={asset} className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded">
                      {asset}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Evidence Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <h4 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Evidence Trail
            </h4>
          </div>
          <div className="space-y-2">
            {currentDossier.evidencePoints.map((point, i) => (
              <EvidenceItem key={i} {...point} />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Side Panels */}
      <div className="space-y-6">
        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel-elevated rounded-xl p-4 border border-border/50"
        >
          <h4 className="text-sm font-medium mb-4">Quick Metrics</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded bg-secondary/30">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs">Involved Actors</span>
              </div>
              <span className="text-sm font-semibold">6</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-secondary/30">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs">Volume Anomaly</span>
              </div>
              <span className="text-sm font-semibold text-crimson">+340%</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded bg-secondary/30">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs">Graph Density</span>
              </div>
              <span className="text-sm font-semibold">0.78</span>
            </div>
          </div>
        </motion.div>

        {/* Recent Events */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel-elevated rounded-xl p-4 border border-border/50"
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-medium">Recent Events</h4>
            <span className="text-xs text-muted-foreground">Last 7 days</span>
          </div>
          <div className="space-y-2">
            {suspiciousEvents.slice(0, 3).map(event => (
              <RecentEvent key={event.id} event={event} />
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
