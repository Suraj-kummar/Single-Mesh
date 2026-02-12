import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as d3 from 'd3';
import { 
  Search, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Info, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward,
  Layers,
  Activity
} from 'lucide-react';
import { 
  coordinationNodes, 
  coordinationEdges, 
  detectedClusters,
  timelineEvents,
  CoordinationNode,
  TimelineEvent 
} from '@/data/mockData';
import { cn } from '@/lib/utils';

interface NodeTooltipData {
  node: CoordinationNode;
  x: number;
  y: number;
}

const getRiskColor = (score: number): string => {
  if (score >= 80) return 'hsl(0, 72%, 51%)';
  if (score >= 60) return 'hsl(43, 74%, 49%)';
  if (score >= 40) return 'hsl(38, 92%, 50%)';
  return 'hsl(158, 64%, 42%)';
};

const getNodeSize = (node: CoordinationNode): number => {
  if (node.type === 'entity') return 24;
  if (node.type === 'exchange') return 20;
  return 12 + (node.riskScore / 100) * 8;
};

const getClusterColor = (clusterId: number | undefined): string => {
  const cluster = detectedClusters.find(c => c.id === clusterId);
  return cluster?.color || 'hsl(220, 15%, 45%)';
};

export const CoordinationMap = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const simulationRef = useRef<d3.Simulation<any, any> | null>(null);
  
  const [tooltip, setTooltip] = useState<NodeTooltipData | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showClusters, setShowClusters] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [activeEdges, setActiveEdges] = useState<Set<string>>(new Set());
  const [activeNodes, setActiveNodes] = useState<Set<string>>(new Set());
  const [currentEvent, setCurrentEvent] = useState<TimelineEvent | null>(null);

  // Initialize and animate the graph
  const initializeGraph = useCallback(() => {
    if (!svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        setZoomLevel(event.transform.k);
      });

    svg.call(zoom);

    const g = svg.append('g');
    const defs = svg.append('defs');

    // Glow filter
    const glowFilter = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-100%')
      .attr('y', '-100%')
      .attr('width', '300%')
      .attr('height', '300%');
    
    glowFilter.append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');
    
    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Animated flow gradient
    const flowGradient = defs.append('linearGradient')
      .attr('id', 'flowGradient')
      .attr('gradientUnits', 'userSpaceOnUse');
    
    flowGradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', 'hsl(43, 74%, 49%)')
      .attr('stop-opacity', 0);
    
    flowGradient.append('stop')
      .attr('offset', '50%')
      .attr('stop-color', 'hsl(43, 90%, 55%)')
      .attr('stop-opacity', 1);
    
    flowGradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', 'hsl(43, 74%, 49%)')
      .attr('stop-opacity', 0);

    // Cluster highlight filter
    const clusterGlow = defs.append('filter')
      .attr('id', 'clusterGlow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    
    clusterGlow.append('feGaussianBlur')
      .attr('stdDeviation', '20')
      .attr('result', 'blur');
    
    clusterGlow.append('feComposite')
      .attr('in', 'SourceGraphic')
      .attr('in2', 'blur')
      .attr('operator', 'over');

    const nodes = coordinationNodes.map(n => ({ ...n }));
    const links = coordinationEdges.map(e => ({
      ...e,
      id: `${e.source}-${e.target}`,
    }));

    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links)
        .id((d: any) => d.id)
        .distance(d => 120 - (d as any).weight * 50)
        .strength(d => (d as any).weight * 0.7)
      )
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => getNodeSize(d) + 15));

    simulationRef.current = simulation;

    // Draw cluster backgrounds if enabled
    const clusterGroup = g.append('g').attr('class', 'clusters');
    
    if (showClusters) {
      detectedClusters.filter(c => c.nodes.length > 1).forEach(cluster => {
        clusterGroup.append('circle')
          .attr('class', `cluster-bg cluster-${cluster.id}`)
          .attr('r', 0)
          .attr('fill', cluster.color)
          .attr('fill-opacity', 0.05)
          .attr('stroke', cluster.color)
          .attr('stroke-opacity', 0.2)
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '8,4')
          .style('filter', 'url(#clusterGlow)');
      });
    }

    // Draw links with animation capability
    const linkGroup = g.append('g').attr('class', 'links');
    
    const link = linkGroup.selectAll('g')
      .data(links)
      .enter()
      .append('g')
      .attr('class', 'link-group');

    // Base link line
    link.append('line')
      .attr('class', 'link-base')
      .attr('stroke', d => d.weight > 0.8 ? 'hsl(43, 74%, 49%)' : 'hsl(222, 30%, 25%)')
      .attr('stroke-opacity', d => 0.2 + d.weight * 0.3)
      .attr('stroke-width', d => 1 + d.weight * 2);

    // Animated flow line (hidden by default)
    link.append('line')
      .attr('class', 'link-flow')
      .attr('stroke', 'url(#flowGradient)')
      .attr('stroke-width', d => 2 + d.weight * 3)
      .attr('stroke-opacity', 0)
      .attr('stroke-linecap', 'round');

    // Flow particles
    link.each(function(d: any) {
      const group = d3.select(this);
      for (let i = 0; i < 3; i++) {
        group.append('circle')
          .attr('class', `flow-particle flow-particle-${i}`)
          .attr('r', 2 + d.weight * 2)
          .attr('fill', 'hsl(43, 90%, 55%)')
          .attr('opacity', 0)
          .style('filter', 'url(#glow)');
      }
    });

    // Draw nodes
    const nodeGroup = g.append('g').attr('class', 'nodes');
    
    const node = nodeGroup.selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node-group cursor-pointer')
      .call(d3.drag<any, any>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
      );

    // Node outer ring (for active state)
    node.append('circle')
      .attr('class', 'node-ring')
      .attr('r', d => getNodeSize(d) + 8)
      .attr('fill', 'none')
      .attr('stroke', d => showClusters ? getClusterColor(d.clusterId) : getRiskColor(d.riskScore))
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0)
      .attr('stroke-dasharray', '4,4');

    // Main node circle
    node.append('circle')
      .attr('class', 'node-main')
      .attr('r', d => getNodeSize(d))
      .attr('fill', d => getRiskColor(d.riskScore))
      .attr('stroke', d => d.riskScore >= 80 ? 'hsl(0, 85%, 60%)' : 'hsl(222, 30%, 25%)')
      .attr('stroke-width', 2)
      .style('filter', d => d.riskScore >= 70 ? 'url(#glow)' : 'none')
      .on('mouseenter', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', getNodeSize(d) * 1.3);
        
        const rect = svgRef.current?.getBoundingClientRect();
        if (rect) {
          setTooltip({
            node: d,
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
          });
        }
      })
      .on('mouseleave', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', getNodeSize(d));
        setTooltip(null);
      })
      .on('click', (event, d) => {
        setSelectedNode(selectedNode === d.id ? null : d.id);
      });

    // Inner pulse circle
    node.append('circle')
      .attr('class', 'node-pulse')
      .attr('r', d => getNodeSize(d) * 0.6)
      .attr('fill', 'none')
      .attr('stroke', d => getRiskColor(d.riskScore))
      .attr('stroke-width', 1)
      .attr('opacity', 0);

    // Node labels
    node.append('text')
      .attr('dy', d => getNodeSize(d) + 16)
      .attr('text-anchor', 'middle')
      .attr('fill', 'hsl(220, 15%, 65%)')
      .attr('font-size', 10)
      .attr('font-family', 'JetBrains Mono, monospace')
      .text(d => d.label);

    // Entity special styling
    node.filter(d => d.type === 'entity')
      .select('.node-main')
      .attr('stroke', 'hsl(43, 74%, 49%)')
      .attr('stroke-width', 3);

    // Exchange special styling
    node.filter(d => d.type === 'exchange')
      .select('.node-main')
      .attr('stroke-dasharray', '4,2');

    // Update cluster positions
    const updateClusters = () => {
      if (!showClusters) return;
      
      detectedClusters.filter(c => c.nodes.length > 1).forEach(cluster => {
        const clusterNodes = nodes.filter(n => cluster.nodes.includes(n.id));
        if (clusterNodes.length === 0) return;

        const cx = d3.mean(clusterNodes, n => (n as any).x) || 0;
        const cy = d3.mean(clusterNodes, n => (n as any).y) || 0;
        
        let maxDist = 0;
        clusterNodes.forEach(n => {
          const dist = Math.sqrt(
            Math.pow((n as any).x - cx, 2) + 
            Math.pow((n as any).y - cy, 2)
          );
          maxDist = Math.max(maxDist, dist);
        });

        clusterGroup.select(`.cluster-${cluster.id}`)
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', maxDist + 50);
      });
    };

    // Tick handler
    simulation.on('tick', () => {
      link.select('.link-base')
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      link.select('.link-flow')
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      node.attr('transform', d => `translate(${(d as any).x},${(d as any).y})`);
      
      updateClusters();
    });

    // Animate flow particles
    const animateFlowParticles = () => {
      link.each(function(d: any) {
        const group = d3.select(this);
        const isActive = activeEdges.has(d.id);
        
        if (isActive) {
          const sx = d.source.x;
          const sy = d.source.y;
          const tx = d.target.x;
          const ty = d.target.y;
          
          group.selectAll('.flow-particle').each(function(_, i) {
            const particle = d3.select(this);
            const duration = 1500 + i * 300;
            const delay = i * 400;
            
            const animateParticle = () => {
              particle
                .attr('cx', sx)
                .attr('cy', sy)
                .attr('opacity', 0)
                .transition()
                .delay(delay)
                .duration(200)
                .attr('opacity', 0.8)
                .transition()
                .duration(duration)
                .ease(d3.easeLinear)
                .attr('cx', tx)
                .attr('cy', ty)
                .transition()
                .duration(200)
                .attr('opacity', 0)
                .on('end', animateParticle);
            };
            
            animateParticle();
          });
          
          group.select('.link-flow')
            .transition()
            .duration(300)
            .attr('stroke-opacity', 0.6);
        } else {
          group.selectAll('.flow-particle')
            .interrupt()
            .attr('opacity', 0);
          
          group.select('.link-flow')
            .transition()
            .duration(300)
            .attr('stroke-opacity', 0);
        }
      });
    };

    // Animate active nodes
    const animateActiveNodes = () => {
      node.each(function(d: any) {
        const group = d3.select(this);
        const isActive = activeNodes.has(d.id);
        
        if (isActive) {
          group.select('.node-ring')
            .transition()
            .duration(300)
            .attr('stroke-opacity', 0.8);
          
          group.select('.node-pulse')
            .attr('opacity', 0.6)
            .attr('r', getNodeSize(d) * 0.6)
            .transition()
            .duration(1000)
            .ease(d3.easeLinear)
            .attr('r', getNodeSize(d) * 1.5)
            .attr('opacity', 0)
            .on('end', function() {
              if (activeNodes.has(d.id)) {
                d3.select(this)
                  .attr('r', getNodeSize(d) * 0.6)
                  .attr('opacity', 0.6)
                  .transition()
                  .duration(1000)
                  .ease(d3.easeLinear)
                  .attr('r', getNodeSize(d) * 1.5)
                  .attr('opacity', 0);
              }
            });
        } else {
          group.select('.node-ring')
            .transition()
            .duration(300)
            .attr('stroke-opacity', 0);
          
          group.select('.node-pulse')
            .interrupt()
            .attr('opacity', 0);
        }
      });
    };

    // Store animation functions
    (window as any).__coordinationMapAnimations = {
      animateFlowParticles,
      animateActiveNodes,
    };

    // Zoom controls
    (window as any).__coordinationMapZoom = {
      zoomIn: () => svg.transition().duration(300).call(zoom.scaleBy, 1.3),
      zoomOut: () => svg.transition().duration(300).call(zoom.scaleBy, 0.7),
      resetZoom: () => svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity),
    };

  }, [selectedNode, showClusters, activeEdges, activeNodes]);

  // Handle timeline playback
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setCurrentEventIndex(prev => {
          if (prev >= timelineEvents.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1500);
      
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  // Update active elements based on current event
  useEffect(() => {
    const event = timelineEvents[currentEventIndex];
    setCurrentEvent(event);
    
    if (event) {
      // Accumulate active nodes up to current event
      const activeNodeSet = new Set<string>();
      const activeEdgeSet = new Set<string>();
      
      for (let i = 0; i <= currentEventIndex; i++) {
        const e = timelineEvents[i];
        e.actors.forEach(actor => activeNodeSet.add(actor));
        
        if (e.actors.length === 2) {
          activeEdgeSet.add(`${e.actors[0]}-${e.actors[1]}`);
          activeEdgeSet.add(`${e.actors[1]}-${e.actors[0]}`);
        }
      }
      
      setActiveNodes(activeNodeSet);
      setActiveEdges(activeEdgeSet);
    }
  }, [currentEventIndex]);

  // Trigger animations when active elements change
  useEffect(() => {
    const animations = (window as any).__coordinationMapAnimations;
    if (animations) {
      animations.animateFlowParticles();
      animations.animateActiveNodes();
    }
  }, [activeEdges, activeNodes]);

  useEffect(() => {
    initializeGraph();

    const handleResize = () => initializeGraph();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [initializeGraph]);

  const handleZoomIn = () => (window as any).__coordinationMapZoom?.zoomIn();
  const handleZoomOut = () => (window as any).__coordinationMapZoom?.zoomOut();
  const handleResetZoom = () => (window as any).__coordinationMapZoom?.resetZoom();

  const handleSkipBack = () => {
    setCurrentEventIndex(0);
    setIsPlaying(false);
  };

  const handleSkipForward = () => {
    setCurrentEventIndex(timelineEvents.length - 1);
    setIsPlaying(false);
  };

  const filteredNodes = coordinationNodes.filter(n => 
    n.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const progress = ((currentEventIndex + 1) / timelineEvents.length) * 100;

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search actors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-secondary/50 border border-border/50 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 w-64"
            />
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={handleZoomOut}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <ZoomOut className="w-4 h-4 text-muted-foreground" />
            </button>
            <span className="text-xs text-muted-foreground w-12 text-center">
              {(zoomLevel * 100).toFixed(0)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <ZoomIn className="w-4 h-4 text-muted-foreground" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-2 rounded-lg hover:bg-secondary transition-colors ml-1"
            >
              <Maximize2 className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          <div className="h-6 w-px bg-border" />

          <button
            onClick={() => setShowClusters(!showClusters)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors",
              showClusters ? "bg-primary/20 text-primary" : "bg-secondary/50 text-muted-foreground"
            )}
          >
            <Layers className="w-4 h-4" />
            Clusters
          </button>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-crimson" />
            <span className="text-muted-foreground">High Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gold" />
            <span className="text-muted-foreground">Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald" />
            <span className="text-muted-foreground">Low</span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-gold" />
            <span className="text-muted-foreground">Active Flow</span>
          </div>
        </div>
      </div>

      {/* Graph Container */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 glass-panel-elevated rounded-xl border border-border/50 relative overflow-hidden"
        ref={containerRef}
      >
        <svg ref={svgRef} className="w-full h-full" />

        {/* Tooltip */}
        <AnimatePresence>
          {tooltip && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute pointer-events-none glass-panel-elevated p-4 rounded-xl border border-border/50 z-50"
              style={{
                left: tooltip.x + 20,
                top: tooltip.y - 10,
                maxWidth: 280,
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: getRiskColor(tooltip.node.riskScore) }}
                />
                <span className="font-mono text-sm font-semibold">{tooltip.node.label}</span>
                {tooltip.node.clusterId !== undefined && tooltip.node.clusterId > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] bg-secondary rounded">
                    Cluster {tooltip.node.clusterId}
                  </span>
                )}
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="capitalize">{tooltip.node.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Risk Score</span>
                  <span className={cn(
                    "font-semibold",
                    tooltip.node.riskScore >= 80 ? "text-crimson" :
                    tooltip.node.riskScore >= 60 ? "text-gold" : "text-emerald"
                  )}>
                    {tooltip.node.riskScore}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Trading Volume</span>
                  <span className="font-mono">${(tooltip.node.tradingVolume / 1000000).toFixed(2)}M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Connections</span>
                  <span>{tooltip.node.connections}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Current Event Info */}
        <AnimatePresence>
          {currentEvent && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute top-4 right-4 glass-panel-elevated p-4 rounded-xl border border-border/50 max-w-xs"
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  currentEvent.type === 'anomaly' ? "bg-crimson animate-pulse" :
                  currentEvent.type === 'cluster_formation' ? "bg-gold" :
                  "bg-azure"
                )} />
                <span className="text-xs text-muted-foreground uppercase tracking-wider">
                  {currentEvent.type.replace('_', ' ')}
                </span>
              </div>
              <p className="text-sm">{currentEvent.description}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {new Date(currentEvent.timestamp).toLocaleTimeString()}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Corner Info */}
        <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs text-muted-foreground">
          <Info className="w-3 h-3" />
          <span>Drag nodes • Scroll to zoom • Use timeline to replay events</span>
        </div>
      </motion.div>

      {/* Timeline Scrubber */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-xl p-4 border border-border/50"
      >
        <div className="flex items-center gap-4 mb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSkipBack}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <SkipBack className="w-4 h-4 text-muted-foreground" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={cn(
                "p-2 rounded-lg transition-colors",
                isPlaying ? "bg-primary text-primary-foreground" : "hover:bg-secondary"
              )}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
            <button
              onClick={handleSkipForward}
              className="p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <SkipForward className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Event {currentEventIndex + 1} of {timelineEvents.length}</span>
              <span>{currentEvent ? new Date(currentEvent.timestamp).toLocaleTimeString() : ''}</span>
            </div>
            <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-gold rounded-full"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
              <input
                type="range"
                min={0}
                max={timelineEvents.length - 1}
                value={currentEventIndex}
                onChange={(e) => {
                  setCurrentEventIndex(parseInt(e.target.value));
                  setIsPlaying(false);
                }}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Timeline Event Markers */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {timelineEvents.map((event, i) => (
            <button
              key={event.id}
              onClick={() => {
                setCurrentEventIndex(i);
                setIsPlaying(false);
              }}
              className={cn(
                "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                i === currentEventIndex ? "bg-primary text-primary-foreground scale-110" :
                i < currentEventIndex ? "bg-secondary/80" : "bg-secondary/30",
                event.type === 'anomaly' && i <= currentEventIndex && "ring-1 ring-crimson"
              )}
            >
              <span className="text-[10px] font-mono">{i + 1}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Cluster Legend */}
      {showClusters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-panel rounded-xl p-4 border border-border/50"
        >
          <h4 className="text-sm font-medium mb-3">Detected Clusters</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {detectedClusters.map(cluster => (
              <div
                key={cluster.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30"
              >
                <div 
                  className="w-4 h-4 rounded-full shrink-0"
                  style={{ backgroundColor: cluster.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{cluster.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {cluster.nodes.length} nodes • Density: {cluster.density.toFixed(2)}
                  </p>
                </div>
                <div className={cn(
                  "text-sm font-semibold",
                  cluster.riskScore >= 80 ? "text-crimson" :
                  cluster.riskScore >= 60 ? "text-gold" : "text-emerald"
                )}>
                  {cluster.riskScore}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Search Results */}
      {searchQuery && filteredNodes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-panel rounded-xl p-4 border border-border/50"
        >
          <h4 className="text-sm font-medium mb-3">Search Results ({filteredNodes.length})</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {filteredNodes.map(node => (
              <div
                key={node.id}
                className="flex items-center gap-2 p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors cursor-pointer"
                onClick={() => setSelectedNode(node.id)}
              >
                <div 
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: getRiskColor(node.riskScore) }}
                />
                <span className="text-xs font-mono truncate">{node.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};
