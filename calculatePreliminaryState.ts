/**
 * PRELIMINARY SCREENING STATE CALCULATOR
 * 
 * Determines the global preliminary screening state based on available data.
 * Ensures the system produces coherent reports even with incomplete data.
 * 
 * CORE PRINCIPLES:
 * - Missing data downgrades confidence, not functionality
 * - Never block exploration or drafting
 * - Never display prohibited values (0A, 0%, negative)
 * - Show what is known, hide what is unknown
 */

import { 
  KnownData, 
  PreliminaryScreeningState, 
  PreliminaryTrigger,
  DEFAULT_PRELIMINARY_STATE 
} from './types';

export interface PreliminaryStateInput {
  knownData: KnownData;
  escalationTier?: 'proceed' | 'deferral-required' | 'professional-required';
}

/**
 * Calculate the preliminary screening state based on known data.
 */
export function calculatePreliminaryState(input: PreliminaryStateInput): PreliminaryScreeningState {
  const { knownData, escalationTier = 'deferral-required' } = input;

  // Determine active triggers
  const activeTriggers: PreliminaryTrigger[] = [];
  
  if (!knownData.hasSquareFootage) {
    activeTriggers.push('missing-square-footage');
  }
  
  if (!knownData.hasPanelSize || !knownData.panelSizeConfirmed) {
    activeTriggers.push('unconfirmed-panel-size');
  }
  
  if (knownData.panelPhotoConfidence === 'low' || knownData.panelPhotoConfidence === 'none') {
    activeTriggers.push('low-confidence-panel-photos');
  }
  
  if (!knownData.hasEquipment) {
    activeTriggers.push('no-equipment-selected');
  }
  
  // Check for partial evidence
  const hasAnyEvidence = knownData.hasAddress || knownData.hasPanelPhotos || knownData.hasSquareFootage || knownData.hasEquipment;
  const hasSufficientEvidence = knownData.hasSquareFootage && knownData.hasPanelSize && (knownData.hasPanelPhotos || knownData.hasEquipment);
  
  if (hasAnyEvidence && !hasSufficientEvidence) {
    activeTriggers.push('partial-evidence-only');
  }

  // Build known items list
  const knownItems: string[] = [];
  if (knownData.hasAddress) knownItems.push('Property address');
  if (knownData.hasSquareFootage) {
    const sourceLabel = knownData.squareFootageSource === 'record' ? '(from records)' : 
                        knownData.squareFootageSource === 'manual' ? '(manual entry)' : '(estimated)';
    knownItems.push(`House square footage ${sourceLabel}`);
  }
  if (knownData.hasPanelSize) {
    knownItems.push(knownData.panelSizeConfirmed ? 'Main breaker size (confirmed)' : 'Main breaker size (unconfirmed)');
  }
  if (knownData.hasPanelPhotos) {
    const confidenceLabel = knownData.panelPhotoConfidence === 'high' ? 'clear' : 
                            knownData.panelPhotoConfidence === 'medium' ? 'partial' : 'limited';
    knownItems.push(`Panel photos (${confidenceLabel} visibility)`);
  }
  if (knownData.hasEquipment) {
    knownItems.push(`Equipment selections (${knownData.equipmentCount} items)`);
  }

  // Build needed items list
  const neededItems: string[] = [];
  if (!knownData.hasAddress) neededItems.push('Property address');
  if (!knownData.hasSquareFootage) neededItems.push('House square footage');
  if (!knownData.hasPanelPhotos) neededItems.push('Panel photos');
  if (!knownData.hasPanelSize) neededItems.push('Main breaker size');
  if (!knownData.hasEquipment) neededItems.push('Equipment selections');

  // Build improvement suggestions
  const improvementSuggestions: string[] = [];
  
  if (!knownData.hasSquareFootage) {
    improvementSuggestions.push('Enter house square footage to calculate baseline demand estimate.');
  }
  if (!knownData.hasPanelSize) {
    improvementSuggestions.push('Confirm main breaker size from panel label or photo.');
  } else if (!knownData.panelSizeConfirmed) {
    improvementSuggestions.push('Upload clearer panel photo to confirm main breaker size.');
  }
  if (knownData.panelPhotoConfidence === 'low') {
    improvementSuggestions.push('Higher quality panel photos would improve screening confidence.');
  }
  if (!knownData.hasEquipment) {
    improvementSuggestions.push('Select pool equipment to calculate proposed electrical load.');
  }

  // Determine what can be displayed
  // Demand estimate requires: square footage
  const canShowDemandEstimate = knownData.hasSquareFootage;
  
  // Utilization requires: square footage + panel size
  const canShowUtilization = knownData.hasSquareFootage && knownData.hasPanelSize;
  
  // Permit outputs require: Proceed escalation tier
  const canShowPermitOutputs = escalationTier === 'proceed' && canShowUtilization;

  // Determine confidence level
  let confidenceLevel: 'sufficient' | 'limited' | 'minimal';
  if (hasSufficientEvidence && activeTriggers.length === 0) {
    confidenceLevel = 'sufficient';
  } else if (hasAnyEvidence && activeTriggers.length <= 2) {
    confidenceLevel = 'limited';
  } else {
    confidenceLevel = 'minimal';
  }

  // Determine if in preliminary state
  const isPreliminary = activeTriggers.length > 0;

  // Build summary message
  let summaryMessage: string;
  if (!hasAnyEvidence) {
    summaryMessage = 'Awaiting initial project information.';
  } else if (confidenceLevel === 'minimal') {
    summaryMessage = 'Preliminary screening based on limited information.';
  } else if (confidenceLevel === 'limited') {
    summaryMessage = 'Screening estimate based on available evidence. Additional information would improve confidence.';
  } else {
    summaryMessage = 'Screening complete with sufficient evidence.';
  }

  return {
    isPreliminary,
    activeTriggers,
    knownItems,
    neededItems,
    improvementSuggestions,
    canShowDemandEstimate,
    canShowUtilization,
    canShowPermitOutputs,
    confidenceLevel,
    summaryMessage,
  };
}

/**
 * Format a value for display, respecting prohibited output rules.
 * Returns null if the value should not be displayed.
 */
export function formatSafeValue(
  value: number | null | undefined,
  type: 'amps' | 'percent' | 'number'
): string | null {
  // Null/undefined values are not displayable
  if (value === null || value === undefined) {
    return null;
  }
  
  // Zero and negative values are prohibited
  if (value <= 0) {
    return null;
  }
  
  // Format based on type
  switch (type) {
    case 'amps':
      // Round to nearest 5A
      const roundedAmps = Math.round(value / 5) * 5;
      return roundedAmps > 0 ? `~${roundedAmps}A` : null;
    
    case 'percent':
      // Round to nearest 5%
      const roundedPercent = Math.round(value / 5) * 5;
      return roundedPercent > 0 ? `~${roundedPercent}%` : null;
    
    case 'number':
      return value > 0 ? value.toString() : null;
    
    default:
      return null;
  }
}

/**
 * Check if a breaker sum can be displayed.
 * Breaker sums are reference-only and must never be labeled as demand.
 */
export function canDisplayBreakerSum(panelSizeKnown: boolean): boolean {
  // Breaker sums can only be shown when panel size is known
  // They must always be labeled as "Reference only"
  return panelSizeKnown;
}

/**
 * Get the display label for breaker sum (must include reference-only disclaimer).
 */
export function getBreakerSumLabel(): string {
  return 'Total breaker ratings (reference only, not demand)';
}
