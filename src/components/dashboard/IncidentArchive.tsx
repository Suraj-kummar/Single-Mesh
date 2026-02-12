import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  AlertTriangle, 
  Clock, 
  CheckCircle2,
  XCircle,
  ExternalLink,
  Users,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { suspiciousEvents, SuspiciousEvent } from '@/data/mockData';
import { cn } from '@/lib/utils';

type StatusFilter = 'all' | 'active' | 'investigating' | 'resolved' | 'dismissed';
type TypeFilter = 'all' | 'pump_dump' | 'wash_trade' | 'spoofing' | 'coordination';

const statusConfig = {
  active: { 
    icon: AlertTriangle, 
    color: 'text-crimson', 
    bg: 'bg-crimson/20', 
    border: 'border-crimson/30',
    label: 'Active'
  },
  investigating: { 
    icon: Clock, 
    color: 'text-amber', 
    bg: 'bg-amber/20', 
    border: 'border-amber/30',
    label: 'Investigating'
  },
  resolved: { 
    icon: CheckCircle2, 
    color: 'text-emerald', 
    bg: 'bg-emerald/20', 
    border: 'border-emerald/30',
    label: 'Resolved'
  },
  dismissed: { 
    icon: XCircle, 
    color: 'text-muted-foreground', 
    bg: 'bg-muted', 
    border: 'border-border',
    label: 'Dismissed'
  },
};

const typeLabels: Record<string, string> = {
  pump_dump: 'Pump & Dump',
  wash_trade: 'Wash Trading',
  spoofing: 'Spoofing',
  coordination: 'Coordination',
};

const IncidentCard = ({ 
  event, 
  isExpanded, 
  onToggle 
}: { 
  event: SuspiciousEvent; 
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const status = statusConfig[event.status];
  const StatusIcon = status.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "glass-panel rounded-xl border transition-all duration-300",
        isExpanded ? "border-primary/30 glow-gold" : "border-border/50 hover:border-border"
      )}
    >
      {/* Header */}
      <div 
        className="p-4 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", status.bg)}>
              <StatusIcon className={cn("w-5 h-5", status.color)} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-medium">{typeLabels[event.type]}</h3>
                <span className={cn(
                  "px-2 py-0.5 text-xs rounded border",
                  status.bg, status.border, status.color
                )}>
                  {status.label}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{event.asset}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className={cn(
                "text-2xl font-display font-bold",
                event.riskScore >= 80 ? "text-crimson" :
                event.riskScore >= 60 ? "text-amber" : "text-gold"
              )}>
                {event.riskScore}
              </div>
              <p className="text-xs text-muted-foreground">Risk Score</p>
            </div>
            <ChevronDown className={cn(
              "w-5 h-5 text-muted-foreground transition-transform",
              isExpanded && "rotate-180"
            )} />
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(event.timestamp).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            <span>{event.actors.length} actors involved</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{event.confidence}% confidence</span>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2 border-t border-border/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Actors */}
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Involved Actors
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {event.actors.map(actor => (
                      <span 
                        key={actor}
                        className="px-2 py-1 text-xs font-mono bg-secondary/50 rounded hover:bg-secondary transition-colors cursor-pointer"
                      >
                        {actor}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Evidence */}
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    Evidence Points
                  </h4>
                  <ul className="space-y-1">
                    {event.evidence.map((e, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span className="text-muted-foreground">{e}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
                <button className="px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                  View Full Report
                </button>
                <button className="px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors">
                  Add Note
                </button>
                <button className="px-3 py-1.5 text-xs font-medium bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  Export
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const IncidentArchive = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredEvents = suspiciousEvents.filter(event => {
    if (statusFilter !== 'all' && event.status !== statusFilter) return false;
    if (typeFilter !== 'all' && event.type !== typeFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        event.asset.toLowerCase().includes(query) ||
        event.actors.some(a => a.toLowerCase().includes(query)) ||
        typeLabels[event.type].toLowerCase().includes(query)
      );
    }
    return true;
  });

  const statusCounts = {
    active: suspiciousEvents.filter(e => e.status === 'active').length,
    investigating: suspiciousEvents.filter(e => e.status === 'investigating').length,
    resolved: suspiciousEvents.filter(e => e.status === 'resolved').length,
    dismissed: suspiciousEvents.filter(e => e.status === 'dismissed').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statusConfig).map(([key, config]) => {
          const Icon = config.icon;
          const count = statusCounts[key as keyof typeof statusCounts];
          
          return (
            <motion.button
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setStatusFilter(statusFilter === key ? 'all' : key as StatusFilter)}
              className={cn(
                "glass-panel rounded-xl p-4 border transition-all",
                statusFilter === key 
                  ? "border-primary/50 glow-gold" 
                  : "border-border/50 hover:border-border"
              )}
            >
              <div className="flex items-center justify-between">
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", config.bg)}>
                  <Icon className={cn("w-5 h-5", config.color)} />
                </div>
                <span className="text-3xl font-display font-bold">{count}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{config.label}</p>
            </motion.button>
          );
        })}
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap items-center gap-4"
      >
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search incidents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-secondary/50 border border-border/50 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="px-3 py-2 bg-secondary/50 border border-border/50 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
          >
            <option value="all">All Types</option>
            <option value="pump_dump">Pump & Dump</option>
            <option value="wash_trade">Wash Trading</option>
            <option value="spoofing">Spoofing</option>
            <option value="coordination">Coordination</option>
          </select>
        </div>

        <div className="text-sm text-muted-foreground">
          {filteredEvents.length} incident{filteredEvents.length !== 1 ? 's' : ''} found
        </div>
      </motion.div>

      {/* Incidents List */}
      <div className="space-y-4">
        {filteredEvents.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * index }}
          >
            <IncidentCard
              event={event}
              isExpanded={expandedId === event.id}
              onToggle={() => setExpandedId(expandedId === event.id ? null : event.id)}
            />
          </motion.div>
        ))}

        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No incidents match your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};
