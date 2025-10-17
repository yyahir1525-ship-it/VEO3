
import type { Step } from './types';

interface StepConfig {
  id: Step;
  name: string;
}

export const STEPS: StepConfig[] = [
  { id: 'Upload', name: '1. Upload & Configure' },
  { id: 'Concept', name: '2. Creative Concept' },
  { id: 'Posters', name: '3. Posters' },
  { id: 'Scenes', name: '4. Scenes' },
  { id: 'Animate', name: '5. Animation Plan' },
  { id: 'Export', name: '6. Export Manifest' },
];
