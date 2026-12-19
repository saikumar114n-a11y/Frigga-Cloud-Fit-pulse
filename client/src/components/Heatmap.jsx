import React, { useMemo } from 'react';

const Heatmap = ({ heatmap, year }) => {
  const currentYear = year || new Date().getFullYear();
  const startDate = new Date(currentYear, 0, 1);
  const endDate = new Date(currentYear, 11, 31);

  const cells = useMemo(() => {
    const result = [];
    const dayOfWeek = startDate.getDay();
    let week = 0;
    let day = 1 - dayOfWeek;

    while (day <= 366) {
      const date = new Date(currentYear, 0, day);
      if (date.getFullYear() !== currentYear) break;

      const weekData = [];
      for (let i = 0; i < 7; i++) {
        const cellDate = new Date(currentYear, 0, day + i);
        if (cellDate.getFullYear() === currentYear) {
          const dateStr = cellDate.toISOString().split('T')[0];
          const data = heatmap?.[dateStr] || { count: 0, totalDuration: 0, totalVolume: 0 };
          weekData.push({ date: dateStr, ...data, day: cellDate.getDay() });
        } else {
          weekData.push(null);
        }
      }
      if (weekData.some(d => d !== null)) {
        result.push(weekData);
      }
      day += 7;
      week++;
    }
    return result;
  }, [heatmap, currentYear]);

  const months = useMemo(() => {
    const result = [];
    let month = 0;
    let week = 0;
    cells.forEach((weekData, weekIndex) => {
      const firstValidDay = weekData.find(d => d !== null);
      if (firstValidDay && firstValidDay.day === 0) {
        const date = new Date(firstValidDay.date);
        if (date.getMonth() !== month) {
          result.push({ month: date.getMonth(), week: weekIndex });
          month = date.getMonth();
        }
      }
    });
    return result;
  }, [cells]);

  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getColorIntensity = (count) => {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count <= 4) return 3;
    return 4;
  };

  const colors = [
    '#ebfbee',
    '#22c55e',
    '#16a34a',
    '#15803d',
    '#14532d',
  ];

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="text-lg font-semibold text-gray-900">Activity Heatmap</h3>
        <p className="text-sm text-gray-500">{currentYear}</p>
      </div>
      <div className="card-body p-4">
        <div className="overflow-x-auto">
          <svg width="100%" height="140" style={{ minWidth: '700px' }}>
            <defs>
              <linearGradient id="heatmap-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ebfbee" />
                <stop offset="25%" stopColor="#22c55e" />
                <stop offset="50%" stopColor="#16a34a" />
                <stop offset="75%" stopColor="#15803d" />
                <stop offset="100%" stopColor="#14532d" />
              </linearGradient>
            </defs>

            <g transform="translate(50, 20)">
              {months.map((m, i) => (
                <text
                  key={m.month}
                  x={m.week * 13}
                  y={-5}
                  fontSize="10"
                  fill="#94a3b8"
                  textAnchor="start"
                >
                  {monthLabels[m.month]}
                </text>
              ))}

              {dayLabels.map((day, i) => (
                <text
                  key={day}
                  x={-35}
                  y={i * 13 + 8}
                  fontSize="9"
                  fill="#94a3b8"
                  textAnchor="end"
                  dominantBaseline="middle"
                >
                  {day.slice(0, 1)}
                </text>
              ))}

              {cells.map((weekData, weekIndex) => (
                <g key={weekIndex}>
                  {weekData.map((cell, dayIndex) => {
                    if (!cell) return null;
                    const intensity = getColorIntensity(cell.count);
                    return (
                      <rect
                        key={cell.date}
                        x={weekIndex * 13}
                        y={dayIndex * 13}
                        width={11}
                        height={11}
                        rx={2}
                        fill={colors[intensity]}
                        onMouseEnter={(e) => showTooltip(e, cell)}
                        onMouseLeave={hideTooltip}
                        style={{ cursor: cell.count > 0 ? 'pointer' : 'default' }}
                      />
                    );
                  })}
                </g>
              ))}
            </g>
          </svg>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>Less</span>
            <div className="flex gap-1">
              {colors.map((color, i) => (
                <div key={i} className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
              ))}
            </div>
            <span>More</span>
          </div>
          <div className="text-sm text-gray-500">
            {Object.values(heatmap || {}).reduce((sum, d) => sum + d.count, 0)} workouts this year
          </div>
        </div>

        <div id="heatmap-tooltip" className="fixed z-50 pointer-events-none opacity-0 transition-opacity duration-200 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm shadow-lg" style={{ display: 'none' }}>
          <div id="tooltip-content"></div>
        </div>
      </div>
    </div>
  );
};

const showTooltip = (event, cell) => {
  const tooltip = document.getElementById('heatmap-tooltip');
  const content = document.getElementById('tooltip-content');
  if (tooltip && content) {
    const date = new Date(cell.date);
    content.innerHTML = `
      <p className="font-medium">${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
      <p>${cell.count} workout${cell.count !== 1 ? 's' : ''}</p>
      ${cell.totalDuration > 0 ? `<p>${cell.totalDuration} min</p>` : ''}
      ${cell.totalVolume > 0 ? `<p>${cell.totalVolume.toLocaleString()} volume</p>` : ''}
    `;
    tooltip.style.left = `${event.clientX + 10}px`;
    tooltip.style.top = `${event.clientY - 40}px`;
    tooltip.style.display = 'block';
    tooltip.style.opacity = '1';
  }
};

const hideTooltip = () => {
  const tooltip = document.getElementById('heatmap-tooltip');
  if (tooltip) {
    tooltip.style.opacity = '0';
    setTimeout(() => { tooltip.style.display = 'none'; }, 200);
  }
};

export { Heatmap };