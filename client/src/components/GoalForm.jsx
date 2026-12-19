import React, { useState, useEffect } from 'react';

const GoalForm = ({ goal, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'strength',
    targetValue: '',
    unit: 'reps',
    targetDate: '',
    milestones: [],
    reminderFrequency: 'weekly',
  });

  useEffect(() => {
    if (goal) {
      setFormData({
        name: goal.name || '',
        description: goal.description || '',
        type: goal.type || 'strength',
        targetValue: goal.targetValue || '',
        unit: goal.unit || 'reps',
        targetDate: goal.targetDate ? new Date(goal.targetDate).toISOString().slice(0, 10) : '',
        milestones: goal.milestones?.map(m => ({
          value: m.value,
          label: m.label || '',
        })) || [],
        reminderFrequency: goal.reminderFrequency || 'weekly',
      });
    } else {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      setFormData(prev => ({
        ...prev,
        targetDate: nextMonth.toISOString().slice(0, 10),
      }));
    }
  }, [goal]);

  const goalTypes = [
    { value: 'weight_loss', label: 'Weight Loss', unit: 'kg' },
    { value: 'weight_gain', label: 'Weight Gain', unit: 'kg' },
    { value: 'muscle_gain', label: 'Muscle Gain', unit: 'cm' },
    { value: 'strength', label: 'Strength', unit: 'kg' },
    { value: 'endurance', label: 'Endurance', unit: 'minutes' },
    { value: 'flexibility', label: 'Flexibility', unit: 'cm' },
    { value: 'workout_frequency', label: 'Workout Frequency', unit: 'workouts' },
    { value: 'volume', label: 'Training Volume', unit: 'kg' },
    { value: 'body_fat', label: 'Body Fat %', unit: 'body_fat_%' },
    { value: 'custom', label: 'Custom', unit: 'custom' },
  ];

  const units = [
    'kg', 'lbs', 'cm', 'inches', 'reps', 'sets',
    'minutes', 'hours', 'days', 'workouts', 'calories', 'body_fat_%', 'custom'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTypeChange = (type) => {
    const selectedType = goalTypes.find(t => t.value === type);
    if (selectedType) {
      handleInputChange('unit', selectedType.unit);
    }
    handleInputChange('type', type);
  };

  const addMilestone = () => {
    setFormData(prev => ({
      ...prev,
      milestones: [...prev.milestones, { value: '', label: '' }],
    }));
  };

  const removeMilestone = (index) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.filter((_, i) => i !== index),
    }));
  };

  const handleMilestoneChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      milestones: prev.milestones.map((m, i) =>
        i === index ? { ...m, [field]: value } : m
      ),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      targetValue: parseFloat(formData.targetValue),
      milestones: formData.milestones
        .filter(m => m.value !== '')
        .map(m => ({
          value: parseFloat(m.value),
          label: m.label,
        })),
    };
    onSubmit(submitData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="text-xl font-semibold text-gray-900">
            {goal ? 'Edit Goal' : 'Create Goal'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="mb-4">
            <label className="label">Goal Name *</label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="e.g., Bench Press 100kg"
              required
            />
          </div>

          <div className="mb-4">
            <label className="label">Type *</label>
            <select
              className="input"
              value={formData.type}
              onChange={(e) => handleTypeChange(e.target.value)}
              required
            >
              {goalTypes.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Target Value *</label>
              <input
                type="number"
                step="0.1"
                className="input"
                value={formData.targetValue}
                onChange={(e) => handleInputChange('targetValue', e.target.value)}
                placeholder="100"
                required
                min="0"
              />
            </div>
            <div>
              <label className="label">Unit *</label>
              <select
                className="input"
                value={formData.unit}
                onChange={(e) => handleInputChange('unit', e.target.value)}
                required
              >
                {units.map(u => (
                  <option key={u} value={u}>{u.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="label">Target Date *</label>
            <input
              type="date"
              className="input"
              value={formData.targetDate}
              onChange={(e) => handleInputChange('targetDate', e.target.value)}
              min={new Date().toISOString().slice(0, 10)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="label">Description</label>
            <textarea
              className="input min-h-[80px] resize-y"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Optional description..."
              rows={3}
            />
          </div>

          <div className="mb-4">
            <label className="label">Reminder Frequency</label>
            <select
              className="input"
              value={formData.reminderFrequency}
              onChange={(e) => handleInputChange('reminderFrequency', e.target.value)}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="none">None</option>
            </select>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Milestones</label>
              <button type="button" onClick={addMilestone} className="btn-outline btn-sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Milestone
              </button>
            </div>
            {formData.milestones.length === 0 && (
              <p className="text-sm text-gray-500 mb-2">Add milestones to track progress towards your goal</p>
            )}
            {formData.milestones.map((milestone, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="number"
                  step="0.1"
                  className="input w-24"
                  value={milestone.value}
                  onChange={(e) => handleMilestoneChange(index, 'value', e.target.value)}
                  placeholder="Value"
                  min="0"
                />
                <input
                  type="text"
                  className="input flex-1"
                  value={milestone.label}
                  onChange={(e) => handleMilestoneChange(index, 'label', e.target.value)}
                  placeholder="Label (optional)"
                />
                <button
                  type="button"
                  onClick={() => removeMilestone(index)}
                  className="p-2 text-gray-400 hover:text-red-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="btn-ghost" disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isLoading || !formData.name.trim() || !formData.targetValue}>
              {isLoading ? 'Saving...' : (goal ? 'Update Goal' : 'Create Goal')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GoalForm;