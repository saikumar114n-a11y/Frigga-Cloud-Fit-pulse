import React, { useMemo } from 'react';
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
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: '#1e293b',
      titleColor: '#f8fafc',
      bodyColor: '#f8fafc',
      borderColor: '#334155',
      borderWidth: 1,
      padding: 12,
      displayColors: false,
      cornerRadius: 8,
    },
  },
  interaction: {
    intersect: false,
    mode: 'index',
  },
};

const lineChartOptions = {
  ...chartOptions,
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#94a3b8', font: { size: 11 } },
    },
    y: {
      grid: { color: '#e2e8f0' },
      ticks: { color: '#94a3b8', font: { size: 11 } },
      beginAtZero: true,
    },
  },
};

const barChartOptions = {
  ...chartOptions,
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#94a3b8', font: { size: 11 } },
    },
    y: {
      grid: { color: '#e2e8f0' },
      ticks: { color: '#94a3b8', font: { size: 11 } },
      beginAtZero: true,
    },
  },
};

const doughnutChartOptions = {
  ...chartOptions,
  cutout: '70%',
  plugins: {
    ...chartOptions.plugins,
    legend: {
      display: true,
      position: 'bottom',
      labels: {
        color: '#64748b',
        font: { size: 11 },
        padding: 16,
        usePointStyle: true,
        pointStyle: 'circle',
      },
    },
  },
};

const generateGradient = (context, color1, color2) => {
  const ctx = context?.chart?.ctx;
  if (!ctx) return color1;
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);
  return gradient;
};

const ProgressChart = ({ data, type = 'line', title, height = 256, colors }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return null;

    const primaryColor = colors?.primary || '#22c55e';
    const secondaryColor = colors?.secondary || '#16a34a';

    const baseDataset = {
      borderColor: primaryColor,
      backgroundColor: (ctx) => generateGradient(ctx, `${primaryColor}33`, `${primaryColor}00`),
      tension: 0.4,
      fill: true,
      pointRadius: 0,
      pointHoverRadius: 6,
      pointBackgroundColor: primaryColor,
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
    };

    const barDataset = {
      backgroundColor: (ctx) => generateGradient(ctx, primaryColor, secondaryColor),
      borderRadius: 6,
      borderSkipped: false,
      maxBarThickness: 40,
    };

    switch (type) {
      case 'line':
        return {
          labels: data.map(d => d.date || d.label || d._id),
          datasets: [{ ...baseDataset, data: data.map(d => d.count || d.volume || d.duration || d.calories || d.avgRPE || 0) }],
        };
      case 'bar':
        return {
          labels: data.map(d => d.date || d.label || d._id),
          datasets: [{ ...barDataset, data: data.map(d => d.count || d.volume || d.duration || d.calories || 0) }],
        };
      case 'doughnut':
        return {
          labels: data.map(d => d.type || d.muscleGroup || d._id),
          datasets: [{
            data: data.map(d => d.count || d.volume || 1),
            backgroundColor: [
              '#22c55e', '#16a34a', '#15803d', '#166534', '#14532d',
              '#d97706', '#b45309', '#92400e', '#78350f', '#632b0c',
              '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af', '#1e3a8a',
            ],
            borderWidth: 0,
            hoverOffset: 8,
          }],
        };
      default:
        return null;
    }
  }, [data, type, colors]);

  if (!chartData) {
    return (
      <div className="chart-container flex items-center justify-center bg-gray-50 rounded-xl">
        <div className="empty-state">
          <svg className="empty-state-icon w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="empty-state-title">No Data Available</p>
          <p className="empty-state-description">Complete workouts to see your progress charts</p>
        </div>
      </div>
    );
  }

  const ChartComponent = type === 'line' ? Line : type === 'bar' ? Bar : Doughnut;
  const options = type === 'line' ? lineChartOptions : type === 'bar' ? barChartOptions : doughnutChartOptions;

  return (
    <div className="card">
      {title && (
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
      )}
      <div className="card-body p-4">
        <div className="chart-container" style={{ height }}>
          <ChartComponent data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
};

export const WorkoutFrequencyChart = ({ data }) => (
  <ProgressChart data={data} type="bar" title="Workout Frequency" height={256} />
);

export const VolumeChart = ({ data }) => (
  <ProgressChart data={data} type="line" title="Training Volume" height={256} colors={{ primary: '#22c55e', secondary: '#16a34a' }} />
);

export const DurationChart = ({ data }) => (
  <ProgressChart data={data} type="line" title="Training Duration" height={256} colors={{ primary: '#3b82f6', secondary: '#2563eb' }} />
);

export const CaloriesChart = ({ data }) => (
  <ProgressChart data={data} type="line" title="Calories Burned" height={256} colors={{ primary: '#f59e0b', secondary: '#d97706' }} />
);

export const RPEChart = ({ data }) => (
  <ProgressChart data={data} type="line" title="Average RPE" height={256} colors={{ primary: '#ef4444', secondary: '#dc2626' }} />
);

export const WorkoutTypeChart = ({ data }) => (
  <ProgressChart data={data} type="doughnut" title="Workout Types" height={280} />
);

export const MuscleGroupChart = ({ data }) => (
  <ProgressChart data={data} type="doughnut" title="Muscle Group Distribution" height={280} />
);

export const WeeklyActivityChart = ({ data }) => {
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return null;
    return {
      labels: dayLabels,
      datasets: [{
        data: dayLabels.map((_, i) => {
          const found = data.find(d => d.day === i + 1 || d._id === i + 1);
          return found?.count || 0;
        }),
        backgroundColor: '#22c55e',
        borderRadius: 6,
        maxBarThickness: 30,
      }],
    };
  }, [data]);

  if (!chartData) {
    return (
      <div className="chart-container flex items-center justify-center bg-gray-50 rounded-xl">
        <div className="empty-state">
          <p className="empty-state-title">No Weekly Data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="text-lg font-semibold text-gray-900">Weekly Activity</h3>
      </div>
      <div className="card-body p-4">
        <div className="chart-container" style={{ height: 200 }}>
          <Bar data={chartData} options={barChartOptions} />
        </div>
      </div>
    </div>
  );
};

export default ProgressChart;