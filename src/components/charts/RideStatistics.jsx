import React from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import theme from '../../styles/theme';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

// Common chart options
const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        padding: 20,
        font: {
          family: theme.fonts.body,
        }
      }
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      titleFont: {
        family: theme.fonts.body,
        size: 14,
      },
      bodyFont: {
        family: theme.fonts.body,
        size: 13,
      },
      padding: 12,
      cornerRadius: 8,
    }
  }
};

export const RidesByStatusChart = ({ data }) => {
  // Only use provided data, no fallbacks
  if (!data || !data.length) {
    return <div className="flex items-center justify-center h-[300px] bg-slate-50 dark:bg-slate-800 rounded-lg">
      <p className="text-slate-500 dark:text-slate-400">No data available</p>
    </div>;
  }
  
  const chartData = {
    labels: ['Pending', 'Accepted', 'Completed', 'Cancelled'],
    datasets: [
      {
        label: 'Rides by Status',
        data: data,
        backgroundColor: [
          theme.chartColors.warning[1],
          theme.chartColors.success[1],
          theme.chartColors.primary[1],
          theme.chartColors.danger[1],
        ],
        borderColor: [
          theme.chartColors.warning[0],
          theme.chartColors.success[0],
          theme.chartColors.primary[0],
          theme.chartColors.danger[0],
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    ...commonOptions,
    plugins: {
      ...commonOptions.plugins,
      title: {
        display: true,
        text: 'Rides by Status',
        font: {
          family: theme.fonts.heading,
          size: 16,
          weight: 'bold',
        }
      }
    }
  };

  return (
    <div style={{ height: '300px' }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export const RidesOverTimeChart = ({ data }) => {
  // Only use provided data, no fallbacks
  if (!data || !data.completed || !data.cancelled) {
    return <div className="flex items-center justify-center h-[300px] bg-slate-50 dark:bg-slate-800 rounded-lg">
      <p className="text-slate-500 dark:text-slate-400">No data available</p>
    </div>;
  }
  
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const chartData = {
    labels,
    datasets: [
      {
        label: 'Completed Rides',
        data: data.completed,
        borderColor: theme.chartColors.primary[0],
        backgroundColor: theme.chartColors.primary[0] + '40',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Cancelled Rides',
        data: data.cancelled,
        borderColor: theme.chartColors.danger[0],
        backgroundColor: theme.chartColors.danger[0] + '40',
        fill: true,
        tension: 0.4,
      }
    ],
  };

  const options = {
    ...commonOptions,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
    plugins: {
      ...commonOptions.plugins,
      title: {
        display: true,
        text: 'Rides Over Time',
        font: {
          family: theme.fonts.heading,
          size: 16,
          weight: 'bold',
        }
      }
    }
  };

  return (
    <div style={{ height: '300px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export const PopularLocationsChart = ({ data }) => {
  // Only use provided data, no fallbacks
  if (!data || !data.labels || !data.pickup || !data.dropoff) {
    return <div className="flex items-center justify-center h-[300px] bg-slate-50 dark:bg-slate-800 rounded-lg">
      <p className="text-slate-500 dark:text-slate-400">No data available</p>
    </div>;
  }
  
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Pickup Locations',
        data: data.pickup,
        backgroundColor: theme.chartColors.primary[1],
      },
      {
        label: 'Dropoff Locations',
        data: data.dropoff,
        backgroundColor: theme.chartColors.success[1],
      },
    ],
  };

  const options = {
    ...commonOptions,
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
    plugins: {
      ...commonOptions.plugins,
      title: {
        display: true,
        text: 'Popular Locations',
        font: {
          family: theme.fonts.heading,
          size: 16,
          weight: 'bold',
        }
      }
    }
  };

  return (
    <div style={{ height: '300px' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default {
  RidesByStatusChart,
  RidesOverTimeChart,
  PopularLocationsChart
};