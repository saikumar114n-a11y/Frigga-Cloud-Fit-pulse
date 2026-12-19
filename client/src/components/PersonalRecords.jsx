import React from 'react';

const PersonalRecords = ({ records }) => {
  if (!records) return null;

  const { strength, bodyweight, cardio } = records;

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="text-lg font-semibold text-gray-900">Personal Records</h3>
      </div>
      <div className="card-body p-0">
        {strength?.length > 0 && (
          <div className="p-4 border-b border-gray-100">
            <h4 className="font-medium text-gray-900 mb-3">Strength Exercises</h4>
            <div className="space-y-2">
              {strength.slice(0, 5).map((record, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-400 font-medium w-6">{index + 1}.</span>
                    <span className="font-medium text-gray-900">{record.exercise}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    {record.maxWeight && (
                      <span className="font-medium text-gray-900">{record.maxWeight} kg</span>
                    )}
                    {record.maxReps && (
                      <span>{record.maxReps} reps</span>
                    )}
                    {record.maxVolume && (
                      <span className="text-primary-600">{record.maxVolume} vol</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {bodyweight?.length > 0 && (
          <div className="p-4 border-b border-gray-100">
            <h4 className="font-medium text-gray-900 mb-3">Bodyweight Exercises</h4>
            <div className="space-y-2">
              {bodyweight.slice(0, 5).map((record, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-400 font-medium w-6">{index + 1}.</span>
                    <span className="font-medium text-gray-900">{record._id}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    {record.maxReps && (
                      <span className="font-medium text-gray-900">{record.maxReps} reps</span>
                    )}
                    {record.maxDuration && (
                      <span>{record.maxDuration}s hold</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {cardio?.length > 0 && (
          <div className="p-4">
            <h4 className="font-medium text-gray-900 mb-3">Cardio Sessions</h4>
            <div className="space-y-2">
              {cardio.slice(0, 5).map((record, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <span className="text-gray-400 font-medium w-6">{index + 1}.</span>
                    <span className="font-medium text-gray-900">{record._id}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    {record.maxDuration && (
                      <span className="font-medium text-gray-900">{record.maxDuration} min</span>
                    )}
                    {record.maxCalories && (
                      <span>{record.maxCalories} cal</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!strength?.length && !bodyweight?.length && !cardio?.length && (
          <div className="empty-state py-8">
            <svg className="empty-state-icon w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="empty-state-title">No Records Yet</p>
            <p className="empty-state-description">Complete workouts to set personal records</p>
          </div>
        )}
      </div>
    </div>
  );
};

export { PersonalRecords };