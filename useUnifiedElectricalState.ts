// Unified Electrical State Hook
// Manages cascading state updates across all electrical modules

import { useState, useCallback, useMemo } from 'react';
import type {
  UnifiedElectricalState,
  CRMIngestionData,
  AddressResolutionData,
  PanelPhotoData,
  EquipmentIngestionData,
  FeederConfigInputs,
  PanelIndicator,
} from './types';
import { INITIAL_UNIFIED_STATE, DEFAULT_FEEDER_CONFIG } from './types';
import { executeCascadingUpdate, type CascadeTrigger } from './cascadeEngine';
import type { SelectedEquipment, EquipmentDatabase } from '../equipmentData';
import type { ConductorMaterial } from '../feederSizing';

export function useUnifiedElectricalState() {
  const [state, setState] = useState<UnifiedElectricalState>(INITIAL_UNIFIED_STATE);
  
  /**
   * Trigger cascading update
   */
  const triggerUpdate = useCallback((trigger: CascadeTrigger) => {
    setState(current => executeCascadingUpdate(current, trigger));
  }, []);
  
  /**
   * Ingest CRM text
   */
  const ingestCRMText = useCallback((
    rawText: string,
    extractedAddress: string | null,
    extractedClientName?: string | null,
    extractedPhone?: string | null,
    extractedEmail?: string | null,
    confidence?: number
  ) => {
    const crmData: CRMIngestionData = {
      rawText,
      parsedAt: new Date().toISOString(),
      extractedAddress,
      extractedClientName: extractedClientName || null,
      extractedPhone: extractedPhone || null,
      extractedEmail: extractedEmail || null,
      confidence: confidence || 0,
    };
    
    setState(current => {
      const updated = {
        ...current,
        crm: crmData,
        // If address extracted, initialize address resolution
        address: extractedAddress ? {
          address: extractedAddress,
          geocodedAt: null,
          latitude: null,
          longitude: null,
          geocodeSuccess: false,
          squareFootage: null,
          squareFootageSource: null,
          squareFootageFetchedAt: null,
          squareFootageConfidence: null,
          squareFootageManualReason: null,
        } : current.address,
      };
      return executeCascadingUpdate(updated, 'crm-parsed');
    });
  }, []);
  
  /**
   * Update address resolution (geocoding result)
   */
  const updateAddressResolution = useCallback((
    latitude: number,
    longitude: number,
    squareFootage?: number | null,
    squareFootageConfidence?: 'high' | 'medium' | 'low' | 'none'
  ) => {
    setState(current => {
      if (!current.address) return current;
      
      const updated: UnifiedElectricalState = {
        ...current,
        address: {
          ...current.address,
          geocodedAt: new Date().toISOString(),
          latitude,
          longitude,
          geocodeSuccess: true,
          squareFootage: squareFootage || current.address.squareFootage,
          squareFootageSource: squareFootage ? 'fetched' : current.address.squareFootageSource,
          squareFootageFetchedAt: squareFootage ? new Date().toISOString() : current.address.squareFootageFetchedAt,
          squareFootageConfidence: squareFootageConfidence || current.address.squareFootageConfidence,
        },
      };
      return executeCascadingUpdate(updated, 'address-resolved');
    });
  }, []);
  
  /**
   * Set address manually (without CRM parsing)
   */
  const setAddress = useCallback((address: string) => {
    setState(current => {
      const updated: UnifiedElectricalState = {
        ...current,
        address: {
          address,
          geocodedAt: null,
          latitude: null,
          longitude: null,
          geocodeSuccess: false,
          squareFootage: null,
          squareFootageSource: null,
          squareFootageFetchedAt: null,
          squareFootageConfidence: null,
          squareFootageManualReason: null,
        },
      };
      return updated;
    });
  }, []);
  
  /**
   * Update square footage (manual override)
   */
  const setSquareFootageManual = useCallback((
    squareFootage: number,
    reason: string
  ) => {
    setState(current => {
      const updated: UnifiedElectricalState = {
        ...current,
        address: current.address ? {
          ...current.address,
          squareFootage,
          squareFootageSource: 'manual',
          squareFootageManualReason: reason,
        } : {
          address: '',
          geocodedAt: null,
          latitude: null,
          longitude: null,
          geocodeSuccess: false,
          squareFootage,
          squareFootageSource: 'manual',
          squareFootageFetchedAt: null,
          squareFootageConfidence: null,
          squareFootageManualReason: reason,
        },
      };
      return executeCascadingUpdate(updated, 'sqft-updated');
    });
  }, []);
  
  /**
   * Update panel photo analysis results
   */
  const updatePanelPhotos = useCallback((
    photos: File[],
    panelSize: number | null,
    panelSizeConfidence: 'detected' | 'likely' | 'uncertain' | 'unknown',
    detectedIndicators: PanelIndicator[],
    analysisNotes: string[]
  ) => {
    setState(current => {
      const updated: UnifiedElectricalState = {
        ...current,
        panelPhotos: {
          photos,
          analyzedAt: new Date().toISOString(),
          panelSize,
          panelSizeConfidence,
          detectedIndicators,
          analysisNotes,
        },
      };
      return executeCascadingUpdate(updated, 'panel-analyzed');
    });
  }, []);
  
  /**
   * Update panel size only (manual entry)
   */
  const setPanelSizeManual = useCallback((panelSize: number) => {
    setState(current => {
      const updated: UnifiedElectricalState = {
        ...current,
        panelPhotos: {
          photos: current.panelPhotos?.photos || [],
          analyzedAt: new Date().toISOString(),
          panelSize,
          panelSizeConfidence: 'detected', // Manual entry is considered high confidence
          detectedIndicators: current.panelPhotos?.detectedIndicators || [],
          analysisNotes: [...(current.panelPhotos?.analysisNotes || []), 'Panel size entered manually.'],
        },
      };
      return executeCascadingUpdate(updated, 'panel-analyzed');
    });
  }, []);
  
  /**
   * Update equipment selection
   */
  const updateEquipment = useCallback((
    selectedEquipment: SelectedEquipment,
    equipmentDatabase: EquipmentDatabase | null,
    source: 'image' | 'text' | 'manual',
    rawInput?: string
  ) => {
    setState(current => {
      const updated: UnifiedElectricalState = {
        ...current,
        equipment: {
          source,
          rawInput: rawInput || null,
          parsedAt: new Date().toISOString(),
          selectedEquipment,
          equipmentDatabase,
          fallbacksUsed: [],
          isProvisional: equipmentDatabase === null,
        },
      };
      return executeCascadingUpdate(updated, 'equipment-updated');
    });
  }, []);
  
  /**
   * Update feeder configuration
   */
  const updateFeederConfig = useCallback((config: Partial<FeederConfigInputs>) => {
    setState(current => {
      const updated: UnifiedElectricalState = {
        ...current,
        feederConfig: {
          ...current.feederConfig,
          ...config,
        },
      };
      return executeCascadingUpdate(updated, 'feeder-config-updated');
    });
  }, []);
  
  /**
   * Force full recalculation
   */
  const refreshAll = useCallback(() => {
    triggerUpdate('manual-refresh');
  }, [triggerUpdate]);
  
  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setState(INITIAL_UNIFIED_STATE);
  }, []);
  
  /**
   * Computed convenience values
   */
  const hasAnyData = useMemo(() => {
    return !!(
      state.crm ||
      state.address?.address ||
      state.panelPhotos?.photos?.length ||
      state.equipment?.selectedEquipment
    );
  }, [state]);
  
  const canGenerateReport = useMemo(() => {
    return !!(
      (state.address?.squareFootage || state.panelPhotos?.panelSize) &&
      state.equipment?.selectedEquipment
    );
  }, [state]);
  
  return {
    // State
    state,
    
    // Ingestion actions
    ingestCRMText,
    setAddress,
    updateAddressResolution,
    setSquareFootageManual,
    updatePanelPhotos,
    setPanelSizeManual,
    updateEquipment,
    updateFeederConfig,
    
    // Control actions
    refreshAll,
    reset,
    
    // Computed
    hasAnyData,
    canGenerateReport,
    
    // Direct access to computed results
    houseBaseline: state.houseBaseline,
    houseServiceUtilization: state.houseServiceUtilization,
    controllerSelection: state.controllerSelection,
    poolSubpanel: state.poolSubpanel,
    feederSizing: state.feederSizing,
    unifiedReport: state.unifiedReport,
  };
}
