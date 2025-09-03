
import React, { useState } from 'react';
import type { WeeklyPlan, DailyWorkout, Exercise } from '../types';

interface CoachViewProps {
  plan: WeeklyPlan;
  onCheckIn: (feedback: string) => void;
}

const ExerciseDetail: React.FC<{ exercise: Exercise }> = ({ exercise }) => (
    <div className="border-t border-slate-700 py-3">
        <div className="grid grid-cols-3 gap-4 items-start">
            <div className="col-span-3 sm:col-span-1">
                <a 
                    href={exercise.videoUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-bold text-blue-400 hover:text-blue-300 transition-colors"
                >
                    {exercise.name}
                </a>
                <p className="text-sm font-mono text-slate-400">{exercise.sets} sets x {exercise.reps} reps</p>
            </div>
            <div className="col-span-3 sm:col-span-2">
                <p className="text-slate-300 text-sm">{exercise.muscleFocus}</p>
            </div>
        </div>
    </div>
);

const DailyWorkoutCard: React.FC<{ workout: DailyWorkout; isToday: boolean }> = ({ workout, isToday }) => (
    <div className={`rounded-lg p-4 transition-all duration-300 ${isToday ? 'bg-slate-800 ring-2 ring-blue-500' : 'bg-slate-900/50'}`}>
        <h4 className={`font-bold text-lg mb-2 ${isToday ? 'text-blue-400' : 'text-white'}`}>
            {workout.day}
            {isToday && <span className="text-xs font-medium bg-blue-500 text-white rounded-full px-2 py-0.5 ml-2">TODAY</span>}
        </h4>
        <div className="space-y-2">
            {workout.exercises.map((ex, exIndex) => (
                <ExerciseDetail key={exIndex} exercise={ex} />
            ))}
        </div>
    </div>
);

const WeeklyCheckIn: React.FC<{ weekNumber: number; onCheckIn: (feedback: string) => void }> = ({ weekNumber, onCheckIn }) => {
  return (
    <div className="bg-slate-800 rounded-xl p-6 text-center border-2 border-dashed border-slate-600">
      <h3 className="text-2xl font-bold text-white">End of Week {weekNumber} Check-in</h3>
      <p className="text-slate-400 mt-2 mb-4">How did this week's workouts feel? Your feedback will help tailor next week's plan.</p>
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <button onClick={() => onCheckIn("Too Easy")} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">
          Too Easy
        </button>
        <button onClick={() => onCheckIn("Just Right")} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">
          Just Right
        </button>
        <button onClick={() => onCheckIn("Too Hard")} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">
          Too Hard
        </button>
      </div>
    </div>
  )
};

export const CoachView: React.FC<CoachViewProps> = ({ plan, onCheckIn }) => {
  const dayOfWeek = new Date().getDay(); // Sunday = 0, Monday = 1, etc.
  // This is a simple heuristic. A more complex app might map workout days more directly.
  const todayWorkoutIndex = plan.dailyWorkouts.findIndex((w, i) => {
    // Assuming a Mon, Wed, Fri schedule for 3 workouts or Mon, Tue, Thu, Fri for 4
    if (plan.dailyWorkouts.length === 3) return [1,3,5].includes(dayOfWeek) && i === [1,3,5].indexOf(dayOfWeek);
    if (plan.dailyWorkouts.length === 4) return [1,2,4,5].includes(dayOfWeek) && i === [1,2,4,5].indexOf(dayOfWeek);
    return i === (dayOfWeek -1); // fallback
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center bg-slate-800/50 rounded-xl p-6 border border-slate-700">
          <p className="text-lg text-slate-400">Week {plan.week}</p>
          <h2 className="text-3xl font-bold text-white mt-1">
              <span className="text-blue-400">{plan.theme}</span>
          </h2>
          <p className="mt-3 max-w-2xl mx-auto text-slate-300">{plan.summary}</p>
      </div>

      {/* This Week's Workouts */}
      <div>
        <h3 className="text-2xl font-bold text-white mb-4">This Week's Workouts</h3>
        <div className="space-y-6">
            {plan.dailyWorkouts.map((workout, index) => (
                <DailyWorkoutCard key={index} workout={workout} isToday={index === todayWorkoutIndex} />
            ))}
        </div>
      </div>

      {/* Focus Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <h4 className="font-bold text-lg text-blue-300 mb-2">Nutrition Focus</h4>
            <p className="text-slate-300">{plan.nutritionFocus}</p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
            <h4 className="font-bold text-lg text-blue-300 mb-2">Habit Focus</h4>
            <p className="text-slate-300">{plan.habitFocus}</p>
        </div>
      </div>
      
      {/* Weekly Check-in */}
      <WeeklyCheckIn weekNumber={plan.week} onCheckIn={onCheckIn} />

      {/* Motivation */}
      <div className="bg-slate-900 border border-blue-500/30 rounded-lg p-4 text-center">
        <p className="text-slate-300 italic">"{plan.motivation}"</p>
      </div>
    </div>
  );
};
