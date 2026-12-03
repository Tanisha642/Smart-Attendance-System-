/* C:/Users/HP/.gemini/antigravity/scratch/ai-smart-attendance/src/components/MiniChart.jsx */
import React, { useState, useRef } from 'react';
import styles from './MiniChart.module.css';

const MiniChart = ({ title, data = [85, 90, 88, 92, 86, 89, 93], labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }) => {
  const [tooltip, setTooltip] = useState({ active: false, x: 0, y: 0, date: '', value: 0 });
  const containerRef = useRef(null);

  // SVG dimensions
  const width = 500;
  const height = 180;
  const paddingX = 40;
  const paddingY = 20;

  // Compute drawing boundaries
  const graphWidth = width - paddingX * 2;
  const graphHeight = height - paddingY * 2;

  // Max value is always 100 (since it's attendance percentage)
  const maxVal = 100;
  const minVal = 50; // Let's scale from 50% to 100% to show fluctuations clearly

  // Calculate coordinates
  const points = data.map((val, idx) => {
    const x = paddingX + (idx / (data.length - 1)) * graphWidth;
    // Normalized Y coordinate: (1 - (val - minVal) / (maxVal - minVal)) * graphHeight + paddingY
    const percentage = (val - minVal) / (maxVal - minVal);
    const y = paddingY + graphHeight - percentage * graphHeight;
    return { x, y, value: val, label: labels[idx] };
  });

  // Build the path definition
  let pathD = '';
  if (points.length > 0) {
    pathD = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ');
  }

  // Build glow area path (closes the shape at the bottom)
  const glowD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : '';

  const handleMouseEnterDot = (point, e) => {
    if (!containerRef.current) return;
    
    // Get relative mouse position within SVG container
    const rect = containerRef.current.getBoundingClientRect();
    
    // We want the tooltip centered over the dot.
    // SVG x is proportioned. We can find the dot's coordinate relative to the bounding client rect.
    const svgRatioX = rect.width / width;
    const svgRatioY = rect.height / height;
    
    setTooltip({
      active: true,
      x: point.x * svgRatioX,
      y: point.y * svgRatioY,
      date: point.label,
      value: point.value
    });
  };

  const handleMouseLeaveDot = () => {
    setTooltip(prev => ({ ...prev, active: false }));
  };

  return (
    <div className={`glass-panel ${styles.chartContainer}`} ref={containerRef}>
      <div className={styles.chartHeader}>
        <div>
          <h3 className={styles.chartTitle}>{title || 'Weekly Performance'}</h3>
          <span className={styles.chartSubtitle}>System Scan Check-in Ratios</span>
        </div>
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <span className={styles.legendColor} />
            <span>Attendance Rate (%)</span>
          </div>
        </div>
      </div>

      <div className={styles.chartBody}>
        {/* Tooltip Overlay */}
        <div 
          className={`${styles.tooltip} ${tooltip.active ? styles.tooltipActive : ''}`}
          style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
        >
          <span style={{ color: 'var(--text-secondary)' }}>{tooltip.date}</span>
          <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{tooltip.value}% Present</span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className={styles.svg} preserveAspectRatio="none">
          <defs>
            {/* Glow gradient */}
            <linearGradient id="chartGlowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} className={styles.gridLine} />
          <line x1={paddingX} y1={paddingY + graphHeight / 2} x2={width - paddingX} y2={paddingY + graphHeight / 2} className={styles.gridLine} />
          <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} className={styles.gridLine} />

          {/* Grid axis labels (Y-axis) */}
          <text x={paddingX - 10} y={paddingY + 4} textAnchor="end" className={styles.axisText}>100%</text>
          <text x={paddingX - 10} y={paddingY + graphHeight / 2 + 4} textAnchor="end" className={styles.axisText}>75%</text>
          <text x={paddingX - 10} y={height - paddingY + 4} textAnchor="end" className={styles.axisText}>50%</text>

          {/* Glow Area */}
          {glowD && <path d={glowD} className={styles.glowArea} />}

          {/* Glowing Trend Line */}
          {pathD && <path d={pathD} className={styles.trendLine} />}

          {/* Interactive Dots */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r={5}
                className={styles.dot}
                onMouseEnter={(e) => handleMouseEnterDot(p, e)}
                onMouseLeave={handleMouseLeaveDot}
              />
              {/* X Axis text */}
              <text
                x={p.x}
                y={height - paddingY + 16}
                textAnchor="middle"
                className={styles.axisText}
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

export default MiniChart;
