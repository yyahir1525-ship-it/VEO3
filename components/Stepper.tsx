
import React from 'react';

interface Step {
  id: string;
  name: string;
}

interface StepperProps {
  steps: Step[];
  currentStepIndex: number;
  onStepClick: (stepId: string) => void;
}

export const Stepper: React.FC<StepperProps> = ({ steps, currentStepIndex, onStepClick }) => {
  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex flex-wrap items-center justify-center gap-y-4 gap-x-6">
        {steps.map((step, stepIdx) => (
          <li key={step.name} className={stepIdx < steps.length - 1 ? 'pr-8 sm:pr-12 relative' : ''}>
            <div className="flex items-center text-sm font-medium">
              {stepIdx < currentStepIndex ? (
                // Completed step
                <button onClick={() => onStepClick(step.id)} className="flex items-center">
                  <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-cyan-500 rounded-full group-hover:bg-cyan-600">
                    <svg className="w-5 h-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <span className="ml-3 text-gray-300 group-hover:text-white">{step.name}</span>
                </button>
              ) : stepIdx === currentStepIndex ? (
                // Current step
                <button onClick={() => onStepClick(step.id)} className="flex items-center" aria-current="step">
                  <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center border-2 border-cyan-500 rounded-full" aria-hidden="true">
                    <span className="h-2.5 w-2.5 bg-cyan-500 rounded-full" />
                  </span>
                  <span className="ml-3 text-cyan-400">{step.name}</span>
                </button>
              ) : (
                // Upcoming step
                <button onClick={() => onStepClick(step.id)} className="flex items-center cursor-not-allowed group" disabled>
                  <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center border-2 border-gray-600 rounded-full group-hover:border-gray-500">
                    <span className="h-2.5 w-2.5 bg-transparent rounded-full" />
                  </span>
                  <span className="ml-3 text-gray-500 group-hover:text-gray-400">{step.name}</span>
                </button>
              )}

              {stepIdx < steps.length - 1 && (
                <div className="absolute top-4 -right-4 sm:-right-8 w-4 sm:w-8 h-px bg-gray-600" aria-hidden="true" />
              )}
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
};
