import React from 'react';
import theme from '../styles/theme';

// Simple chart component that doesn't rely on Chart.js
export const SimpleBarChart = ({ data, labels, title }) => {
  const chartData = data || [];
  const chartLabels = labels || [];
  
  if (!chartData.length || !chartLabels.length) {
    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4 text-center">{title || 'Chart'}</h3>
        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
          No data available
        </div>
      </div>
    );
  }
  
  const maxValue = Math.max(...chartData);
  
  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4 text-center">{title || 'Chart'}</h3>
      <div className="space-y-3">
        {chartData.map((value, index) => (
          <div key={index} className="flex items-center">
            <div className="w-24 text-sm text-slate-600 dark:text-slate-400 truncate pr-2">
              {chartLabels[index]}
            </div>
            <div className="flex-1">
              <div className="h-6 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full"
                  style={{ 
                    width: `${maxValue > 0 ? (value / maxValue) * 100 : 0}%`,
                    backgroundColor: theme.colors.primary
                  }}
                ></div>
              </div>
            </div>
            <div className="w-10 text-right text-sm font-medium text-slate-700 dark:text-slate-300 pl-2">
              {value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SimplePieChart = ({ data, labels, title }) => {
  const chartData = data || [];
  const chartLabels = labels || [];
  
  if (!chartData.length || !chartLabels.length) {
    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4 text-center">{title || 'Chart'}</h3>
        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
          No data available
        </div>
      </div>
    );
  }
  
  const total = chartData.reduce((sum, value) => sum + value, 0);
  
  if (total === 0) {
    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4 text-center">{title || 'Chart'}</h3>
        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
          No data available
        </div>
      </div>
    );
  }
  
  // Calculate percentages and starting angles
  let startAngle = 0;
  const segments = chartData.map((value, index) => {
    const percentage = (value / total) * 100;
    const angle = (percentage / 100) * 360;
    const segment = {
      percentage,
      startAngle,
      endAngle: startAngle + angle,
      color: theme.chartColors.mixed[index % theme.chartColors.mixed.length],
      label: chartLabels[index]
    };
    startAngle += angle;
    return segment;
  });
  
  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4 text-center">{title || 'Chart'}</h3>
      <div className="flex justify-center mb-4">
        <div className="relative w-40 h-40">
          {segments.map((segment, index) => (
            <div 
              key={index}
              className="absolute inset-0"
              style={{
                background: `conic-gradient(transparent ${segment.startAngle}deg, ${segment.color} ${segment.startAngle}deg ${segment.endAngle}deg, transparent ${segment.endAngle}deg)`,
                borderRadius: '50%'
              }}
            />
          ))}
          <div className="absolute inset-4 bg-white dark:bg-slate-800 rounded-full"></div>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        {segments.map((segment, index) => (
          <div key={index} className="flex items-center">
            <div 
              className="w-3 h-3 rounded-full mr-1"
              style={{ backgroundColor: segment.color }}
            ></div>
            <span className="text-xs text-slate-700 dark:text-slate-300">
              {segment.label} ({segment.percentage.toFixed(1)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SimpleLineChart = ({ data, labels, title }) => {
  const chartData = data || [];
  const chartLabels = labels || [];
  
  if (!chartData.length || !chartLabels.length) {
    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4 text-center">{title || 'Chart'}</h3>
        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
          No data available
        </div>
      </div>
    );
  }
  
  const maxValue = Math.max(...chartData);
  const minValue = Math.min(...chartData);
  const range = maxValue - minValue || 1;
  
  // Calculate points for the line
  const points = chartData.map((value, index) => {
    const x = (index / (chartData.length - 1)) * 100;
    const y = 100 - ((value - minValue) / range) * 100;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4 text-center">{title || 'Chart'}</h3>
      <div className="relative h-60 mb-6">
        {/* Y-axis grid lines */}
        {[0, 25, 50, 75, 100].map((percent) => (
          <div 
            key={percent}
            className="absolute w-full border-t border-slate-200 dark:border-slate-700"
            style={{ top: `${percent}%` }}
          >
            <span className="absolute -left-6 -top-2 text-xs text-slate-500">
              {Math.round(maxValue - (percent / 100) * range)}
            </span>
          </div>
        ))}
        
        {/* Line chart */}
        <svg className="absolute inset-0 w-full h-full overflow-visible" preserveAspectRatio="none">
          <polyline
            points={points}
            fill="none"
            stroke={theme.colors.primary}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Data points */}
          {chartData.map((value, index) => {
            const x = (index / (chartData.length - 1)) * 100;
            const y = 100 - ((value - minValue) / range) * 100;
            return (
              <circle
                key={index}
                cx={`${x}%`}
                cy={`${y}%`}
                r="3"
                fill="white"
                stroke={theme.colors.primary}
                strokeWidth="2"
              />
            );
          })}
        </svg>
      </div>
      
      {/* X-axis labels */}
      <div className="flex justify-between">
        {chartLabels.map((label, index) => (
          <div 
            key={index} 
            className="text-xs text-slate-500"
            style={{ 
              width: `${100 / chartLabels.length}%`,
              textAlign: 'center',
              display: index % Math.ceil(chartLabels.length / 6) === 0 ? 'block' : 'none'
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default {
  SimpleBarChart,
  SimplePieChart,
  SimpleLineChart
};