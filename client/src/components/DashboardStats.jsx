import React from 'react';

const DashboardStats = ({ stats }) => {
  const statCards = [
    {
      label: 'Total Workouts',
      value: stats?.totalWorkouts || 0,
      icon: DumbbellIcon,
      color: 'primary',
      change: stats?.thisWeekWorkouts !== undefined ? `+${stats.thisWeekWorkouts} this week` : null,
      changePositive: true,
    },
    {
      label: 'Total Volume',
      value: formatVolume(stats?.totalVolume || 0),
      icon: BarbellIcon,
      color: 'secondary',
      change: stats?.thisMonthWorkouts !== undefined ? `+${stats.thisMonthWorkouts} this month` : null,
      changePositive: true,
    },
    {
      label: 'Hours Trained',
      value: formatDuration(stats?.totalDuration || 0),
      icon: ClockIcon,
      color: 'blue',
      change: stats?.thisYearWorkouts !== undefined ? `${stats.thisYearWorkouts} this year` : null,
      changePositive: true,
    },
    {
      label: 'Current Streak',
      value: `${stats?.currentStreak || 0} days`,
      icon: FireIcon,
      color: 'orange',
      change: stats?.longestStreak !== undefined ? `Best: ${stats.longestStreak} days` : null,
      changePositive: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((stat, index) => (
        <div key={index} className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="stat-label">{stat.label}</p>
              <p className="stat-value">{stat.value}</p>
              {stat.change && (
                <p className={`stat-change ${stat.changePositive ? 'stat-change-positive' : 'stat-change-negative'}`}>
                  {stat.change}
                </p>
              )}
            </div>
            <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
              <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const formatVolume = (volume) => {
  if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)}K`;
  return volume.toLocaleString();
};

const formatDuration = (minutes) => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${minutes}m`;
};

const DumbbellIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const BarbellIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
  </svg>
);

const ClockIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const FireIcon = () => (
  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
  </svg>
);

export default DashboardStats;