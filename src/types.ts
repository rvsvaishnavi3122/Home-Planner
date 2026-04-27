/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AccommodationType = 'PG' | 'Flat' | 'Shared' | '';
export type PersonaType = 'The Organizer' | 'The Decorator' | 'The Budget Master';

export interface HomeItem {
  id: string;
  name: string;
  category: 'Bedroom' | 'Kitchen' | 'Bathroom' | 'Living Room' | 'Essentials' | 'Utility';
  priority: 'Buy Now' | 'Buy Later' | 'Skip';
  estimatedCost: number;
  actualCost?: number;
  completed: boolean;
}

export interface UserPreferences {
  accommodationType: AccommodationType;
  budget: number;
  targetCity?: string;
  assistantName?: string;
  assistantPersona?: PersonaType;
}

export interface AppState {
  step: 'landing' | 'assistant_setup' | 'chat' | 'setup' | 'planner';
  preferences: UserPreferences;
  items: HomeItem[];
}
