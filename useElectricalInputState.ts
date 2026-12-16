/**
 * ELECTRICAL INPUT STATE HOOK
 * 
 * Centralizes the global rendering rule logic for all electrical cards.
 * Computes what inputs exist, what's known, and what's needed.
 */

import { useMemo } from 'react';

export interface ElectricalInputFlags {
  hasAddress?: boolean;
  hasPanelEvidence?: boolean;
  hasSquareFootage?: boolean;
  hasEquipment?: boolean;
  hasPanelSize?: boolean;
}

export interface ElectricalInputState {
  /** Whether ANY electrical input exists */
  hasAnyElectricalInput: boolean;
  /** List of known/available items */
  knownItems: string[];
  /** List of needed/missing items */
  neededItems: string[];
  /** Current screening state label */
  screeningState: 'Empty' | 'Partial Data' | 'Complete';
}

export const useElectricalInputState = (flags: ElectricalInputFlags): ElectricalInputState => {
  return useMemo(() => {
    const {
      hasAddress = false,
      hasPanelEvidence = false,
      hasSquareFootage = false,
      hasEquipment = false,
      hasPanelSize = false,
    } = flags;

    // Global rendering rule: Check if ANY electrical input exists
    const hasAnyElectricalInput = hasAddress || hasPanelEvidence || hasSquareFootage || hasEquipment || hasPanelSize;

    // Build lists for what is known and what is needed
    const knownItems: string[] = [];
    const neededItems: string[] = [];

    if (hasAddress) knownItems.push('Property address');
    if (hasPanelEvidence) knownItems.push('Panel photos uploaded');
    if (hasSquareFootage) knownItems.push('House square footage');
    if (hasPanelSize) knownItems.push('Main breaker size');
    if (hasEquipment) knownItems.push('Equipment selections');

    if (!hasAddress) neededItems.push('Property address');
    if (!hasPanelEvidence) neededItems.push('Panel photos');
    if (!hasSquareFootage) neededItems.push('House square footage');
    if (!hasPanelSize) neededItems.push('Main breaker size');

    // Determine screening state
    let screeningState: 'Empty' | 'Partial Data' | 'Complete' = 'Empty';
    if (hasAnyElectricalInput) {
      // Complete requires: panel size + square footage + (panel evidence OR equipment)
      const hasMinimumForComplete = hasPanelSize && hasSquareFootage && (hasPanelEvidence || hasEquipment);
      screeningState = hasMinimumForComplete ? 'Complete' : 'Partial Data';
    }

    return {
      hasAnyElectricalInput,
      knownItems,
      neededItems,
      screeningState,
    };
  }, [flags]);
};

export default useElectricalInputState;
