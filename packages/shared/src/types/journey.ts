export type JourneyPhase =
  | 'explore' | 'prepare' | 'apply' | 'offer'
  | 'finance' | 'visa' | 'travel' | 'arrival'
  | 'settle' | 'study' | 'work' | 'graduate' | 'career';

export interface JourneyChecklistItem {
  id: string;
  text: string;
  category: 'required' | 'recommended' | 'optional';
  helpUrl?: string;
}

export interface JourneyResource {
  label: string;
  type: 'internal_route' | 'whatsapp' | 'external_url' | 'calendly' | 'email' | 'chat';
  target: string;
  isPrimary: boolean;
}

export interface JourneyStage {
  id: number;
  phase: JourneyPhase;
  title: string;
  subtitle: string;
  icon: string;
  quote: string;
  checklist: JourneyChecklistItem[];
  helpText: string;
  resources: JourneyResource[];
}

export interface UserJourneyProgress {
  userId: string;
  currentStage: number;
  travelDate?: string;
  completedItems: string[];
  updatedAt: string;
}
