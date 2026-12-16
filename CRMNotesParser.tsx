import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { FileText, Sparkles, ChevronDown, ChevronUp, Check, AlertCircle, Globe, Loader2, MapPin, Download } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { parseGeocodeResponse } from '@/lib/geocoding';
import { toast } from 'sonner';
import ExtractedDataCards, { ExtractedClientData } from './ExtractedDataCards';
import { PoolData } from './PoolAnalysisForm';
import SiteIntelligenceResults, { SiteIntelligenceData } from './SiteIntelligenceResults';

interface CRMNotesParserProps {
  onApplyData: (updates: Partial<PoolData>) => void;
}

const emptyExtractedData: ExtractedClientData = {
  clientName: { value: '', confidence: 0 },
  projectAddress: { value: '', confidence: 0 },
  phoneNumber: { value: '', confidence: 0 },
  email1: { value: '', confidence: 0 },
  email2: { value: '', confidence: 0 },
  parcelNumber: { value: '', confidence: 0 },
  lotNumber: { value: '', confidence: 0 },
  jurisdiction: { value: '', confidence: 0 },
  areaSoilType: { value: '', confidence: 0 },
  geologicReport: { value: '', confidence: 0 },
  latitude: { value: '', confidence: 0 },
  longitude: { value: '', confidence: 0 },
};

const CRMNotesParser: React.FC<CRMNotesParserProps> = ({ onApplyData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedClientData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [siteIntelligence, setSiteIntelligence] = useState<SiteIntelligenceData | null>(null);
  const [isSiteCheckLoading, setIsSiteCheckLoading] = useState(false);
  const [isGeocodingLoading, setIsGeocodingLoading] = useState(false);
  const [analysisTimestamp, setAnalysisTimestamp] = useState<string | null>(null);

  const geocodeAddress = async (address: string): Promise<{ latitude: string; longitude: string; confidence: number } | null> => {
    try {
      const invokeResult = await supabase.functions.invoke('geocode-address', {
        body: { address }
      });

      const parsed = parseGeocodeResponse(invokeResult);

      if (parsed.status !== 'SUCCESS') {
        const msg = parsed.status === 'FAILURE' ? parsed.errorMessage : (parsed.errorMessage ?? 'No coordinates');
        console.log('Geocoding did not return coords:', msg);
        return null;
      }

      return {
        latitude: String(parsed.lat),
        longitude: String(parsed.lng),
        confidence: 0.9 // parseGeocodeResponse doesn't track geocode confidence, default high
      };
    } catch (err) {
      console.error('Geocoding error:', err);
      return null;
    }
  };

  const handleExtract = async () => {
    if (!notes.trim()) {
      toast.error('Please paste some CRM notes first');
      return;
    }

    setIsLoading(true);
    setError(null);
    setExtractedData(null);
    setSiteIntelligence(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('parse-crm-notes', {
        body: { rawText: notes.trim() }
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      let extracted = data.data as ExtractedClientData;
      setExtractedData(extracted);
      setAnalysisTimestamp(new Date().toISOString());
      toast.success('Data extracted successfully!');

      // Auto-geocode if we have an address but no coordinates
      if (extracted.projectAddress.value && (!extracted.latitude.value || !extracted.longitude.value)) {
        setIsGeocodingLoading(true);
        toast.info('Geocoding address...');
        
        const coords = await geocodeAddress(extracted.projectAddress.value);
        
        if (coords) {
          extracted = {
            ...extracted,
            latitude: { value: coords.latitude, confidence: coords.confidence },
            longitude: { value: coords.longitude, confidence: coords.confidence }
          };
          setExtractedData(extracted);
          toast.success('Address geocoded successfully!');
        } else {
          toast.warning('Could not geocode address. You can enter coordinates manually.');
        }
        setIsGeocodingLoading(false);
      }
    } catch (err) {
      console.error('Extraction error:', err);
      const message = err instanceof Error ? err.message : 'Failed to extract data';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyToForm = () => {
    if (!extractedData) return;

    const updates: Partial<PoolData> = {};
    
    if (extractedData.clientName.value) updates.clientName = extractedData.clientName.value;
    if (extractedData.projectAddress.value) updates.projectAddress = extractedData.projectAddress.value;
    if (extractedData.phoneNumber.value) updates.phoneNumber = extractedData.phoneNumber.value;
    if (extractedData.email1.value) updates.email1 = extractedData.email1.value;
    if (extractedData.email2.value) updates.email2 = extractedData.email2.value;
    if (extractedData.parcelNumber.value) updates.parcelNumber = extractedData.parcelNumber.value;
    if (extractedData.lotNumber.value) updates.lotNumber = extractedData.lotNumber.value;
    if (extractedData.jurisdiction.value) updates.jurisdiction = extractedData.jurisdiction.value;
    if (extractedData.areaSoilType.value) updates.areaSoilType = extractedData.areaSoilType.value;
    if (extractedData.geologicReport.value) updates.geologicReport = extractedData.geologicReport.value;
    if (extractedData.latitude.value) updates.latitude = extractedData.latitude.value;
    if (extractedData.longitude.value) updates.longitude = extractedData.longitude.value;

    onApplyData(updates);
    toast.success('Data applied to form!');
    
    // Reset parser state
    setNotes('');
    setExtractedData(null);
    setSiteIntelligence(null);
    setIsOpen(false);
  };

  const handleRunSiteCheck = async () => {
    if (!extractedData?.latitude.value || !extractedData?.longitude.value) {
      toast.error('Latitude and longitude are required for site check');
      return;
    }

    setIsSiteCheckLoading(true);
    setSiteIntelligence(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('site-intelligence', {
        body: {
          latitude: extractedData.latitude.value,
          longitude: extractedData.longitude.value,
          address: extractedData.projectAddress.value
        }
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setSiteIntelligence(data.data);
      toast.success('Site intelligence check complete!');
    } catch (err) {
      console.error('Site intelligence error:', err);
      const message = err instanceof Error ? err.message : 'Failed to run site check';
      toast.error(message);
    } finally {
      setIsSiteCheckLoading(false);
    }
  };

  const handleClear = () => {
    setNotes('');
    setExtractedData(null);
    setSiteIntelligence(null);
    setError(null);
    setAnalysisTimestamp(null);
  };

  const handleExportJson = () => {
    if (!extractedData) return;

    const exportData = {
      rawInput: {
        notesText: notes,
        characterCount: notes.length,
      },
      clientInfo: {
        name: { value: extractedData.clientName.value, confidence: extractedData.clientName.confidence },
        phone: { value: extractedData.phoneNumber.value, confidence: extractedData.phoneNumber.confidence },
        email1: { value: extractedData.email1.value, confidence: extractedData.email1.confidence },
        email2: { value: extractedData.email2.value, confidence: extractedData.email2.confidence },
      },
      propertyInfo: {
        address: { value: extractedData.projectAddress.value, confidence: extractedData.projectAddress.confidence },
        parcelNumber: { value: extractedData.parcelNumber.value, confidence: extractedData.parcelNumber.confidence },
        lotNumber: { value: extractedData.lotNumber.value, confidence: extractedData.lotNumber.confidence },
        jurisdiction: { value: extractedData.jurisdiction.value, confidence: extractedData.jurisdiction.confidence },
      },
      locationData: {
        latitude: { value: extractedData.latitude.value, confidence: extractedData.latitude.confidence },
        longitude: { value: extractedData.longitude.value, confidence: extractedData.longitude.confidence },
        geocoded: !!(extractedData.latitude.value && extractedData.longitude.value),
      },
      siteConditions: {
        soilType: { value: extractedData.areaSoilType.value, confidence: extractedData.areaSoilType.confidence },
        geologicReport: { value: extractedData.geologicReport.value, confidence: extractedData.geologicReport.confidence },
      },
      siteIntelligence: siteIntelligence ? {
        approved: siteIntelligence.approved,
        category: siteIntelligence.category,
        summary: siteIntelligence.summary,
        fema: siteIntelligence.fema,
        soil: siteIntelligence.soil,
        county: siteIntelligence.county,
        erosionSetback: siteIntelligence.erosionSetback,
      } : null,
      metadata: {
        analysisTimestamp: analysisTimestamp,
        hasSiteIntelligence: !!siteIntelligence,
        fieldsExtracted: Object.entries(extractedData).filter(([_, v]) => v.value).length,
        averageConfidence: Math.round(
          Object.values(extractedData)
            .filter(v => v.value)
            .reduce((sum, v) => sum + v.confidence, 0) /
          Math.max(1, Object.values(extractedData).filter(v => v.value).length)
        ),
      },
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    a.download = `crm-extraction-${timestamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('CRM extraction exported');
  };

  return (
    <Card className="border-dashed border-2 border-primary/30 bg-primary/5">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-primary/10 transition-colors rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">CRM Notes Parser</CardTitle>
                  <CardDescription>
                    Paste CRM notes or emails to auto-extract client information
                  </CardDescription>
                </div>
              </div>
              {isOpen ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-4 pt-0">
            {/* Input Section */}
            <div className="space-y-3">
              <Textarea
                placeholder="Paste CRM notes, email threads, or meeting notes here...

Example:
Client: John Smith
Phone: (520) 555-1234
Email: john@example.com
Property: 123 Desert View Dr, Tucson, AZ 85750
Parcel: 123-45-6789
Notes: Interested in a 30x15 pool with spa..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[150px] font-mono text-sm"
                disabled={isLoading}
              />
              
              <div className="flex gap-2">
                <Button 
                  onClick={handleExtract} 
                  disabled={isLoading || !notes.trim()}
                  className="flex-1"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  {isLoading ? 'Extracting...' : 'Extract Data'}
                </Button>
                {(notes || extractedData) && (
                  <Button variant="outline" onClick={handleClear} disabled={isLoading}>
                    Clear
                  </Button>
                )}
              </div>
            </div>

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardHeader className="pb-3">
                      <Skeleton className="h-5 w-32" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {[1, 2, 3, 4].map((j) => (
                        <div key={j} className="space-y-2">
                          <Skeleton className="h-3 w-16" />
                          <Skeleton className="h-8 w-full" />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Results */}
            {extractedData && !isLoading && (
              <div className="space-y-4">
                <ExtractedDataCards 
                  data={extractedData} 
                  onDataChange={setExtractedData} 
                />

                {/* Geocode Button - show when we have address but no/uncertain coords */}
                {extractedData.projectAddress.value && (!extractedData.latitude.value || !extractedData.longitude.value || extractedData.latitude.confidence < 80) && (
                  <div className="flex items-center gap-2">
                    <Button 
                      onClick={async () => {
                        setIsGeocodingLoading(true);
                        const coords = await geocodeAddress(extractedData.projectAddress.value);
                        if (coords) {
                          setExtractedData({
                            ...extractedData,
                            latitude: { value: coords.latitude, confidence: coords.confidence },
                            longitude: { value: coords.longitude, confidence: coords.confidence }
                          });
                          toast.success('Address geocoded successfully!');
                        } else {
                          toast.error('Could not geocode address');
                        }
                        setIsGeocodingLoading(false);
                      }}
                      disabled={isGeocodingLoading}
                      variant="outline"
                      size="sm"
                    >
                      {isGeocodingLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Geocoding...
                        </>
                      ) : (
                        <>
                          <MapPin className="h-4 w-4 mr-2" />
                          Geocode Address
                        </>
                      )}
                    </Button>
                    <span className="text-xs text-muted-foreground">Convert address to coordinates</span>
                  </div>
                )}

                {/* Site Intelligence Section */}
                {extractedData.latitude.value && extractedData.longitude.value && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Button 
                        onClick={handleRunSiteCheck}
                        disabled={isSiteCheckLoading}
                        variant="secondary"
                        className="flex-1"
                      >
                        {isSiteCheckLoading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Running Site Check...
                          </>
                        ) : (
                          <>
                            <Globe className="h-4 w-4 mr-2" />
                            Run Site Intelligence Check
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Site Intelligence Loading */}
                    {isSiteCheckLoading && (
                      <div className="space-y-3">
                        <Skeleton className="h-16 w-full" />
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                          {[1, 2, 3, 4, 5, 6].map((i) => (
                            <Skeleton key={i} className="h-20 w-full" />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Site Intelligence Results */}
                    {siteIntelligence && !isSiteCheckLoading && (
                      <SiteIntelligenceResults data={siteIntelligence} />
                    )}
                  </div>
                )}
                
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={handleExportJson}>
                    <Download className="h-4 w-4 mr-2" />
                    Export JSON
                  </Button>
                  <Button variant="outline" onClick={handleClear}>
                    Cancel
                  </Button>
                  <Button onClick={handleApplyToForm}>
                    <Check className="h-4 w-4 mr-2" />
                    Apply to Form
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default CRMNotesParser;
