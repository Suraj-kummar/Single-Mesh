import { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Network, 
  FileText, 
  Clock, 
  Archive,
  ChevronLeft,
  ChevronRight,
  Shield,
  AlertTriangle,
  Settings,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const navItems = [
  { id: 'observatory', label: 'Market Observatory', icon: Activity },
  { id: 'coordination', label: 'Coordination Map', icon: Network },
  { id: 'timeline', label: 'Signal Timeline', icon: Clock },
  { id: 'dossier', label: 'Risk Dossier', icon: FileText },
  { id: 'archive', label: 'Incident Archive', icon: Archive },
];

export const DashboardLayout = ({ children, activeSection, onSectionChange }: DashboardLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  
  return (
    <div className="min-h-screen bg-background flex w-full">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 280 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="relative flex flex-col border-r border-border/50 bg-sidebar"
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-border/50">
          <motion.div 
            className="flex items-center gap-3"
            animate={{ opacity: 1 }}
          >
            <div className="w-10 h-10 rounded-lg bg-gradient-gold flex items-center justify-center shadow-glow-gold">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h1 className="font-display text-lg tracking-wider gradient-text-gold">
                    SignalMesh
                  </h1>
                  <p className="text-[10px] text-muted-foreground tracking-widest uppercase">
                    Market Intelligence
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.icon;
            
            return (
              <button
                key={item.id}
                onClick={() => onSectionChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                  "hover:bg-secondary/50",
                  isActive && "bg-secondary glow-gold"
                )}
              >
                <Icon 
                  className={cn(
                    "w-5 h-5 shrink-0 transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )} 
                />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={cn(
                        "text-sm font-medium transition-colors",
                        isActive ? "text-foreground" : "text-muted-foreground"
                      )}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </nav>

        {/* Active Alerts Indicator */}
        <div className="px-4 py-3 border-t border-border/50">
          <div className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg",
            "bg-crimson/10 border border-crimson/30"
          )}>
            <AlertTriangle className="w-4 h-4 text-crimson shrink-0 animate-pulse" />
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1"
                >
                  <p className="text-xs font-medium text-crimson">3 Active Alerts</p>
                  <p className="text-[10px] text-muted-foreground">Requires attention</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-secondary border border-border flex items-center justify-center hover:bg-muted transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-3 h-3 text-muted-foreground" />
          ) : (
            <ChevronLeft className="w-3 h-3 text-muted-foreground" />
          )}
        </button>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-border/50 bg-card/30">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-xl tracking-wide">
              {navItems.find(i => i.id === activeSection)?.label}
            </h2>
            <div className="h-4 w-px bg-border" />
            <span className="text-sm text-muted-foreground">
              Last updated: {new Date().toLocaleTimeString()}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-secondary transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-crimson animate-pulse" />
            </button>
            <button className="p-2 rounded-lg hover:bg-secondary transition-colors">
              <Settings className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="h-8 w-px bg-border" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-gold flex items-center justify-center">
                <span className="text-xs font-semibold text-primary-foreground">A</span>
              </div>
              <span className="text-sm font-medium">Analyst</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6 bg-grid">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
