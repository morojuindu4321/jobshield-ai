export interface AnalysisResult {
  id: string;
  status: 'SAFE' | 'SUSPICIOUS' | 'SCAM';
  confidence: number;
  reason: string;
  messageText: string;
  timestamp: string;
  flags: string[];
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  isFormInput?: boolean;
  formDetails?: {
    companyName: string;
    jobTitle: string;
    requestedFee: string;
    platform: string;
    email: string;
    description: string;
  };
}

export interface PresetSample {
  id: string;
  name: string;
  type: string;
  text: string;
  description: string;
}
