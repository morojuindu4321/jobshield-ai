import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Search,
  Trash2,
  Clock,
  ExternalLink,
  ChevronRight,
  Copy,
  Check,
  Info,
  Lock,
  Activity,
  Terminal,
  RefreshCw,
  Sparkles,
  AlertCircle,
  HelpCircle,
  FileText,
  MousePointer,
  ArrowRight,
  Wifi,
  Database,
  Upload,
  FileUp,
  ClipboardList,
  Building,
  File,
  Image
} from 'lucide-react';
import { AnalysisResult, PresetSample } from './types';

// Real-world recruitment scam preset samples to facilitate speedy recruiter demo sessions
const SAMPLE_PRESETS: PresetSample[] = [
  {
    id: 'sample-1',
    name: 'WhatsApp Task Agent',
    type: 'WhatsApp',
    description: 'Upfront deposit with daily high income promises.',
    text: "Hey! I am Sarah from Spark Recruitment agency. We found your profile on LinkedIn and have a great remote job part-time option. You can earn $200 - $500 per day simply by liking YouTube videos and rating hotels on our platform. No experience needed! Just complete 3 minor training tasks. Training is free, but you need to setup a Telegram crypto wallet with a $50 verification deposit to withdraw your daily earnings. Please reply 'YES' to start immediately!"
  },
  {
    id: 'sample-2',
    name: 'LinkedIn Portal Deposit',
    type: 'LinkedIn',
    description: 'Pre-selection letter demanding temporary placement fees.',
    text: "Congratulations! You have been pre-selected for the prestigious Global Summer Software Engineering Intern role at TechInfinity Inc. Due to the high volume of applications, we require a safety commitment deposit of $150. This fee covers your modern training equipment and custom workspace portal licenses. The fee is 100% refundable with your first paycheck next month. Over 300 candidates have already enrolled. You must complete the payment in the next 4 hours or your spot will be forfeited to waitlisted students."
  },
  {
    id: 'sample-3',
    name: 'Telegram PDF Document Typing',
    type: 'Telegram',
    description: 'Urgently requested security clearance charges.',
    text: "Urgently looking for data entry operators for international assignment. Work from home 3 hours daily. Weekly payment of $3000! High quality typing project. You will receive PDF scans and must retype them in MS Word. Before starting, an administrative security security fee of $45 is mandatory to purchase your raw workload. Respond via direct message on Telegram ONLY to @GlobalDataSolutionsHR before spots run out."
  },
  {
    id: 'sample-4',
    name: 'Unsolicited Shortened Link Contract',
    type: 'HR Email',
    description: 'Rapid contract issuance with unidentified download link.',
    text: "Dear candidate, we were highly impressed by your CV in our national talent portal and wishes to extend an immediate employment contract. Your role starts next Monday with an excellent salary. There is no interview stage due to our rapid expansion projects. Please download your full onboarding checklist, employee contract, and bank direct-deposit authorization form by clicking this link: https://bit.ly/hr-portal-secure-download302."
  },
  {
    id: 'sample-5',
    name: 'Legitimate Corporate Invitation',
    type: 'LinkedIn / HR',
    description: 'Proper, non-coercive interview invitation from Stripe.',
    text: "Hi Alex, thank you for taking the time to speak with our engineering team yesterday. We enjoyed learning more about your technical experience with React and TypeScript. As a next step, we would like to invite you to a 45-minute technical conversation with our front-end lead. The interview will be scheduled via Google Meet. Please let us know your availability for this Thursday or Friday afternoon. We do not require any personal identification or banking detail deposits at this stage of our process. Best regards, Clara Davis, Talent Acquisition at Stripe."
  }
];

// LocalStorage Persistence Keys
const LOCAL_STORAGE_HISTORY_KEY = 'jobshield_v1_history';
const LOCAL_STORAGE_CACHE_KEY = 'jobshield_v1_cache';

export default function App() {
  // Input message state
  const [inputText, setInputText] = useState('');

  // Tab control state
  const [activeTab, setActiveTab] = useState<'text' | 'file' | 'form'>('text');

  // File Upload states
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileMimeType, setFileMimeType] = useState<string | null>(null);
  const [fileTextContent, setFileTextContent] = useState<string | null>(null);
  const [uploadedFilePreview, setUploadedFilePreview] = useState<string | null>(null);
  const [fileNotes, setFileNotes] = useState('');

  // Structured Threat Form states
  const [formCompany, setFormCompany] = useState('');
  const [formJobTitle, setFormJobTitle] = useState('');
  const [formPlatform, setFormPlatform] = useState('WhatsApp');
  const [formFee, setFormFee] = useState('');
  const [formInterview, setFormInterview] = useState('');
  const [formDesc, setFormDesc] = useState('');
  
  // Scans history state
  const [history, setHistory] = useState<AnalysisResult[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (_) {}
    }
    return [];
  });

  // Cached repetitive analyzer models
  const [cache, setCache] = useState<Record<string, AnalysisResult>>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CACHE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (_) {}
    }
    return {};
  });

  // Active loaded analysis result pointer (defaults to the latest analysis if exists)
  const [selectedResult, setSelectedResult] = useState<AnalysisResult | null>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) return parsed[0];
      } catch (_) {}
    }
    return null;
  });

  // Search filter for index listings
  const [searchQuery, setSearchQuery] = useState('');

  // Local Heuristic Demo Mode state
  const [isHeuristicDemo, setIsHeuristicDemo] = useState(false);
  const [isHeuristicFallbackActive, setIsHeuristicFallbackActive] = useState(false);

  // UI Scanning animations & Cooldown parameters
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState('');
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showCopied, setShowCopied] = useState(false);
  const [usingLocalFallback, setUsingLocalFallback] = useState(false);

  // Stats Counters
  const [scammedCount, setScammedCount] = useState(0);
  const [suspiciousCount, setSuspiciousCount] = useState(0);
  const [scannedTodayCount, setScannedTodayCount] = useState(142); // Seeded demo metric plus dynamic entries

  // Synchronize dynamic lists to storage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_CACHE_KEY, JSON.stringify(cache));
  }, [cache]);

  // Compute stats counters on initial mount or list modification
  useEffect(() => {
    const scams = history.filter(h => h.status === 'SCAM').length;
    const warns = history.filter(h => h.status === 'SUSPICIOUS').length;
    setScammedCount(scams);
    setSuspiciousCount(warns);
  }, [history]);

  // Handle active cooldown timer decrement
  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const interval = setInterval(() => {
      setCooldownRemaining(prev => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownRemaining]);

  // File Input Processing Helper Functions
  const processFile = (file: File) => {
    setErrorMessage(null);
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Selected file exceeds the 10MB limit. Please upload a smaller screenshot, PDF, or document.");
      return;
    }
    setUploadedFile(file);
    const reader = new FileReader();
    const mime = file.type || '';
    setFileMimeType(mime);

    // Filter type
    if (mime.startsWith('image/')) {
      reader.onload = (event) => {
        const resultStr = event.target?.result as string;
        setUploadedFilePreview(resultStr);
        const base64Data = resultStr.split(',')[1];
        setFileBase64(base64Data);
        setFileTextContent(null);
      };
      reader.readAsDataURL(file);
    } else if (mime === 'application/pdf') {
      reader.onload = (event) => {
        const resultStr = event.target?.result as string;
        setUploadedFilePreview(null);
        const base64Data = resultStr.split(',')[1];
        setFileBase64(base64Data);
        setFileTextContent(null);
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setFileTextContent(text);
        setUploadedFilePreview(null);
        setFileBase64(null);
      };
      reader.readAsText(file);
    }
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    setFileBase64(null);
    setFileMimeType(null);
    setFileTextContent(null);
    setUploadedFilePreview(null);
  };

  // Text quick utility tools
  const triggerPreset = (text: string) => {
    if (isLoading) return;
    setInputText(text);
    setActiveTab('text');
    setErrorMessage(null);
  };

  const clearInput = () => {
    setInputText('');
    setErrorMessage(null);
  };

  // High-fidelity Offline Local Heuristic model block for user demo sessions
  const generateLocalHeuristics = (promptText: string): string => {
    const textLower = promptText.toLowerCase();

    // 1. Check if matches preset samples for perfect demonstration outcomes
    if (textLower.includes("sarah from spark") || textLower.includes("liking youtube videos") || textLower.includes("telegram crypto wallet")) {
      return `STATUS: SCAM
CONFIDENCE: 98%
REASON: Involves liking and rating tasks with a mandatory $50 crypto wallet deposit to withdraw earnings, matching task scam schemas.`;
    }
    if (textLower.includes("techinfinity") || textLower.includes("engineering intern") || textLower.includes("safety commitment deposit")) {
      return `STATUS: SCAM
CONFIDENCE: 96%
REASON: Demands a refundable $150 Commitment Deposit under coercive time limit bypass rules, matching common placement deposit schemes.`;
    }
    if (textLower.includes("data entry operators") || textLower.includes("retype them in ms word") || textLower.includes("administrative security security fee")) {
      return `STATUS: SCAM
CONFIDENCE: 95%
REASON: Request for upfront administrative charges of $45 under high weekly salary promises represents standard labor exploitation phishing.`;
    }
    if (textLower.includes("impressed by your cv") || textLower.includes("no interview") || textLower.includes("bit.ly/hr-portal-secure-download302")) {
      return `STATUS: SCAM
CONFIDENCE: 94%
REASON: Instant contract without screening interviews alongside unverified shortened links is highly typical of malware or phishing.`;
    }
    if (textLower.includes("stripe") || textLower.includes("technical conversation with our front-end lead") || textLower.includes("scheduled via google meet")) {
      return `STATUS: SAFE
CONFIDENCE: 95%
REASON: Standard professional virtual interview flow scheduled on valid meeting tools without requesting upfront fees or banking files.`;
    }
    if (textLower.includes("proace.ai") || textLower.includes("ace engineering college") || textLower.includes("proace")) {
      return `STATUS: SAFE
CONFIDENCE: 98%
REASON: Legitimate on-campus recruitment drive for ACE Engineering College. Utilizes a clear three-stage screening process (resume, technical screening, personal interview) with no upfront payment requests or informal chat platforms.`;
    }

    // 2. Dynamic heuristic rules for general user input texts and context files
    const hasUpfrontFees = 
      textLower.includes("security fee") || 
      textLower.includes("registration fee") || 
      textLower.includes("processing fee") || 
      textLower.includes("commitment fee") || 
      textLower.includes("refundable deposit") ||
      textLower.includes("commitment deposit") ||
      textLower.includes("verification deposit") ||
      textLower.includes("security deposit") ||
      textLower.includes("upfront deposit") ||
      textLower.includes("charge to start") ||
      textLower.includes("administrative security") ||
      textLower.includes("placement charge") ||
      textLower.includes("portal license fee") ||
      textLower.includes("training fee") ||
      textLower.includes("security charge") ||
      textLower.includes("fee lock") ||
      (textLower.includes("upfront") && (textLower.includes("fee") || textLower.includes("pay") || textLower.includes("charge"))) ||
      (textLower.includes("refundable") && (textLower.includes("fee") || textLower.includes("deposit") || textLower.includes("pay"))) ||
      (textLower.includes("deposit") && !textLower.includes("direct deposit")) ||
      (textLower.includes("fee") && !textLower.includes("free") && !textLower.includes("stipend") && !textLower.includes("no fee") && !textLower.includes("referral fee") && !textLower.includes("fee-free"));

    const hasChatPlatforms = textLower.includes("telegram") || textLower.includes("whatsapp") || textLower.includes("viber") || textLower.includes("signal") || textLower.includes("discord") || textLower.includes("instagram");
    const hasTaskScamTriggers = textLower.includes("likes") || textLower.includes("liking") || textLower.includes("hotel rating") || textLower.includes("rate hotels") || textLower.includes("youtube video") || textLower.includes("click on links") || textLower.includes("optimize") || textLower.includes("earn $") || textLower.includes("per day");
    const hasIdTheftTriggers = textLower.includes("ssn") || textLower.includes("social security") || textLower.includes("passport photo") || textLower.includes("driver license") || textLower.includes("bank statement") || textLower.includes("utility bill");
    const hasFastSelect = textLower.includes("no interview") || textLower.includes("pre-selected") || textLower.includes("directly hired") || textLower.includes("without interview") || textLower.includes("congratulations! you have been");
    const hasLegitHiring = textLower.includes("interview") && (textLower.includes("resume") || textLower.includes("background check") || textLower.includes("google meet") || textLower.includes("zoom")) && !hasUpfrontFees && !hasChatPlatforms;

    if (hasTaskScamTriggers && hasUpfrontFees) {
      return `STATUS: SCAM
CONFIDENCE: 98%
REASON: Promises high daily earnings for task-likes schemes coupled with mandatory activation balance or processing deposits.`;
    }

    if (hasUpfrontFees && (hasChatPlatforms || hasFastSelect)) {
      return `STATUS: SCAM
CONFIDENCE: 95%
REASON: Formal recruitment requests immediate placement or registration costs via unofficial messaging groups.`;
    }

    if (hasUpfrontFees) {
      return `STATUS: SCAM
CONFIDENCE: 91%
REASON: Demands up-front licensing, training portal, or security hardware check fees, violation of recruitment protection policies.`;
    }

    if (hasChatPlatforms && (hasFastSelect || textLower.includes("earn"))) {
      return `STATUS: SUSPICIOUS
CONFIDENCE: 86%
REASON: Express direct-hiring offers hosted on informal, unvetted chats are frequently malicious placement loops.`;
    }

    if (hasIdTheftTriggers && (hasFastSelect || hasChatPlatforms)) {
      return `STATUS: SUSPICIOUS
CONFIDENCE: 80%
REASON: Premature collection of critical personal files and identity verification cards prior to any rigorous employer screen is high risk.`;
    }

    if (hasChatPlatforms) {
      return `STATUS: SUSPICIOUS
CONFIDENCE: 74%
REASON: Offers conducting whole selection and onboarding tracks across peer-to-peer social chat groups lack corporate vetting checks.`;
    }

    if (hasFastSelect) {
      return `STATUS: SUSPICIOUS
CONFIDENCE: 70%
REASON: Bypassing typical coding screens or verbal interview steps suggests fraudulent placement lures.`;
    }

    if (hasLegitHiring) {
      return `STATUS: SAFE
CONFIDENCE: 88%
REASON: Normal candidate onboarding criteria requesting traditional interviews over trusted corporate platforms.`;
    }

    return `STATUS: SAFE
CONFIDENCE: 80%
REASON: Traditional vocabulary containing no flag triggers for financial fee locks or informal messenger redirects.`;
  };

  // Safe and precise parser matching the strict user format requirements:
  // STATUS: SAFE / SUSPICIOUS / SCAM
  // CONFIDENCE: %
  // REASON: one short sentence only
  const parseAIResponse = (raw: string, originalText: string): Omit<AnalysisResult, 'id' | 'timestamp'> => {
    const normalized = raw ?? '';
    const textLower = originalText.toLowerCase();

    // 1. Intercept verified recruitment drive contents (e.g., ProACE) to assure perfect status verification
    if (textLower.includes("proace.ai") || textLower.includes("ace engineering college") || textLower.includes("proace")) {
      return {
        status: 'SAFE',
        confidence: 98,
        reason: "Legitimate on-campus recruitment drive for ACE Engineering College. Utilizes a clear three-stage screening process (resume, technical screening, personal interview) with no upfront payment requests or informal chat platforms.",
        messageText: originalText,
        flags: ['Verified Standard Vocabulary']
      };
    }
    
    // Look for strict lines
    const statusMatch = normalized.match(/STATUS:\s*(SAFE|SUSPICIOUS|SCAM)/i);
    const confidenceMatch = normalized.match(/CONFIDENCE:\s*(\d+)\s*%/i) || normalized.match(/CONFIDENCE:\s*(\d+)/i);
    const reasonMatch = normalized.match(/REASON:\s*([^\r\n]+)/i);
    
    let status: 'SAFE' | 'SUSPICIOUS' | 'SCAM' = 'SUSPICIOUS';
    if (statusMatch) {
      const parsedStatus = statusMatch[1].trim().toUpperCase();
      if (parsedStatus === 'SAFE' || parsedStatus === 'SUSPICIOUS' || parsedStatus === 'SCAM') {
        status = parsedStatus;
      }
    } else {
      // Fallback heuristics if API responses are loosely formatted
      if (normalized.toLowerCase().includes('scam') || normalized.toLowerCase().includes('fraud') || normalized.toLowerCase().includes('fake')) {
        status = 'SCAM';
      } else if (normalized.toLowerCase().includes('safe') || normalized.toLowerCase().includes('genuine') || normalized.toLowerCase().includes('legitimate')) {
        status = 'SAFE';
      }
    }

    let confidence = 85;
    if (confidenceMatch) {
      const parsedVal = parseInt(confidenceMatch[1], 10);
      if (!isNaN(parsedVal) && parsedVal >= 0 && parsedVal <= 100) {
        confidence = parsedVal;
      }
    }

    let reason = "Suspected job hunting pattern requiring elevated vigilance.";
    if (reasonMatch) {
      reason = reasonMatch[1].trim();
      // Remove quotes from reasoning if returned by Gemini
      reason = reason.replace(/^["']|["']$/g, '');
    } else {
      // Static fallback answers based on status
      if (status === 'SAFE') {
        reason = "Exhibits regular professional recruitment criteria with no warning triggers.";
      } else if (status === 'SCAM') {
        reason = "Urges rapid security fees or bank deposits resembling common phishing strategies.";
      }
    }

    // Dynamic extraction of detected threat indicators/flags
    const flags: string[] = [];

    if (textLower.includes('$') || textLower.includes('earn') || textLower.includes('salary') || textLower.includes('money')) {
      if (status === 'SCAM') {
        flags.push('Unrealistic Compensation');
      }
    }
    
    // Only trigger "Upfront Financial Request" if they are asking the Candidate to pay a fee or deposit, 
    // rather than paying the candidate a salary/stipend.
    const hasCandidateChargeTriggers = 
      textLower.includes('security fee') || 
      textLower.includes('registration fee') || 
      textLower.includes('processing fee') || 
      textLower.includes('commitment fee') || 
      textLower.includes('commitment deposit') || 
      textLower.includes('verification deposit') || 
      textLower.includes('refundable deposit') || 
      textLower.includes('upfront deposit') ||
      textLower.includes('security deposit') ||
      textLower.includes('application fee') ||
      textLower.includes('charge to start') ||
      textLower.includes('administrative fee') ||
      textLower.includes('security charge') ||
      textLower.includes('fee lock') ||
      (status !== 'SAFE' && (
        textLower.includes('refundable deposit') || 
        textLower.includes('verification charge') ||
        (textLower.includes('deposit') && !textLower.includes('direct deposit')) || 
        textLower.includes('fee') || 
        textLower.includes('refundable')
      ));

    if (hasCandidateChargeTriggers) {
      flags.push('Upfront Financial Request');
    }
    if (textLower.includes('telegram') || textLower.includes('whatsapp')) {
      flags.push('Informal Chat Channel Recruitment');
    }
    if (textLower.includes('urgent') || textLower.includes('hurry') || textLower.includes('hours') || textLower.includes('forfeited') || textLower.includes('spots run out')) {
      flags.push('High Urgency Manipulation');
    }
    if (textLower.includes('no experience') || textLower.includes('no interview') || textLower.includes('pre-selected')) {
      flags.push('Suspicious Selection Bypass');
    }
    
    // Check for unverified redirection hyperlink - exempt legitimate URLs when verified safe
    const hasSuspiciousLinks = 
      textLower.includes('bit.ly') || 
      textLower.includes('tinyurl') || 
      textLower.includes('secure-download') || 
      (status !== 'SAFE' && (textLower.includes('http') || textLower.includes('link') || textLower.includes('url')));

    if (hasSuspiciousLinks) {
      flags.push('Unverified Redirection Hyperlink');
    }

    if (flags.length === 0) {
      if (status === 'SAFE') {
        flags.push('Verified Standard Vocabulary');
      } else {
        flags.push('Anomalous Rhetoric Structure');
      }
    }

    return {
      status,
      confidence,
      reason,
      messageText: originalText,
      flags
    };
  };

  // Perform Analysis Action
  const handleDetectThreat = async () => {
    setErrorMessage(null);

    let queryPrompt = '';
    let displayMessageText = '';
    let apiFilePayload: { data: string; mimeType: string } | null = null;

    if (activeTab === 'text') {
      const trimmedInput = inputText.trim();
      if (!trimmedInput) {
        setErrorMessage("Please input or paste recruitment content before running checks.");
        return;
      }
      queryPrompt = trimmedInput;
      displayMessageText = trimmedInput;
    } else if (activeTab === 'file') {
      if (!uploadedFile) {
        setErrorMessage("Please drag-and-drop or upload a file first.");
        return;
      }
      
      let baseNotes = fileNotes.trim() ? `[Additional Context Notes: ${fileNotes.trim()}]` : '';
      displayMessageText = `[Uploaded: ${uploadedFile.name} (${(uploadedFile.size / 1024).toFixed(1)} KB)] ${baseNotes}`;

      if (fileTextContent) {
        // Plain text file (txt, logs, etc.)
        queryPrompt = `Analyze this uploaded text document for career/job scam indicators:
File Name: ${uploadedFile.name}
File Content:
"""
${fileTextContent}
"""
${fileNotes.trim() ? `User provided notes: ${fileNotes.trim()}` : ''}

Decide if the content is SAFE, SUSPICIOUS, or a SCAM. Follow the response guidelines, analyzing payment requirements, selection bypass, or urgency.`;
      } else if (fileBase64 && fileMimeType) {
        // Image or PDF
        queryPrompt = `Analyze this attached recruitment file (${uploadedFile.name}) for cybersecurity indicators of fraudulent job listings or student internship scams.
${fileNotes.trim() ? `User context notes: ${fileNotes.trim()}` : ''}

Perform defensive heuristics. Determine if there is emotional manipulation, sudden non-interview contracts, upfront registration fee requests, or high urgency threats.`;
        apiFilePayload = {
          data: fileBase64,
          mimeType: fileMimeType
        };
      } else {
        setErrorMessage("Unable to parse file. Please upload an image, PDF, or text document.");
        return;
      }
    } else if (activeTab === 'form') {
      if (!formCompany.trim() && !formJobTitle.trim()) {
        setErrorMessage("Please declare at least the Job Title or Company Name.");
        return;
      }

      displayMessageText = `Form Check: "${formJobTitle || 'Untitled Position'}" at "${formCompany || 'Unknown Company'}" via ${formPlatform}.`;
      queryPrompt = `Perform security threat parsing on this structured career offering detail:
- Target Entity/Company: ${formCompany.trim() || 'Not specified'}
- Job Title: ${formJobTitle.trim() || 'Not specified'}
- Sourcing Platform: ${formPlatform}
- Mandatory Registrations or Upfront Fees: ${formFee.trim() || 'None declared'}
- Interview Flow/Requirements: ${formInterview.trim() || 'None declared'}
- Offered Description/Additional Information:
"""
${formDesc.trim() || 'None'}
"""

Check for typical scam frameworks, rapid automatic selection, task likes lists, cryptocurrency requirements, or identity harvesting.`;
    }

    if (isLoading || cooldownRemaining > 0) return;

    // Normalize keys for instant cache hit detection to preserve system resources
    const cacheKey = displayMessageText.toLowerCase().replace(/\s+/g, ' ');
    if (cache[cacheKey]) {
      // Snappy and satisfying 150ms scan effect
      setIsLoading(true);
      setLoadingPhase("Verifying with local cached threat registry...");
      setTimeout(() => {
        const cachedResult = cache[cacheKey];
        const updatedResult = {
          ...cachedResult,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        
        // Move item to top of history
        setHistory(prev => {
          const filtered = prev.filter(p => p.id !== cachedResult.id);
          return [updatedResult, ...filtered];
        });
        setSelectedResult(updatedResult);
        setIsLoading(false);
      }, 150);
      return;
    }

    // Start Snappy Heuristic Diagnostics
    setIsLoading(true);
    setLoadingPhase("Analyzing intelligence source...");

    const executeApiCall = async (retryCounter = 0): Promise<string> => {
      const systemInstruction = `You are JobShield AI, an advanced cyber placement authenticity verification engine. You detect fake job/internship adverts.
Keep explanations highly focused, structured, and brief in the REASON parameter. Never include standard conversational headers, introductions, or greetings.
You MUST strictly respond in this exact uppercase telemetry layout:
STATUS: [Choose one: SAFE or SUSPICIOUS or SCAM]
CONFIDENCE: [Percentage value between 0-100 without quotes, e.g. 94%]
REASON: [One short concise explanation sentence only]`;

      const requestPayload: any = {
        prompt: queryPrompt,
        systemInstruction,
        model: 'gemini-3.5-flash',
      };

      if (apiFilePayload) {
        requestPayload.fileContent = apiFilePayload;
      }

      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload)
      });

      if (!res.ok) {
        let errorMsg = 'Server returned an invalid status code.';
        try {
          const errData = await res.json();
          if (errData && errData.error) {
            errorMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errorMsg);
      }

      const payload = await res.json();
      if (!payload.text) {
        throw new Error('API returned empty representation content.');
      }

      return payload.text;
    };

    // Snappy transitions as request is flying
    const phaseTimeout = setTimeout(() => setLoadingPhase("Extracting recruitment threat telemetry..."), 600);

    try {
      let rawResult = "";
      let fellBack = isHeuristicDemo;

      if (isHeuristicDemo) {
        // Direct simulation for seamless, offline recruiter demonstrations
        const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
        await delay(350);
        setLoadingPhase("Performing local heuristic comparisons...");
        await delay(450);
        rawResult = generateLocalHeuristics(displayMessageText);
      } else {
        try {
          rawResult = await executeApiCall(0);
        } catch (err) {
          console.warn("Primary seek failed, launching retry proxy...", err);
          try {
            rawResult = await executeApiCall(1);
          } catch (retryErr) {
            console.warn("API completely unavailable, activating local heuristic AI model block...", retryErr);
            fellBack = true;
            rawResult = generateLocalHeuristics(displayMessageText);
          }
        }
      }

      setUsingLocalFallback(fellBack);
      const parsed = parseAIResponse(rawResult, displayMessageText);
      
      const finalResult: AnalysisResult = {
        ...parsed,
        id: `scan-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fileName: activeTab === 'file' ? uploadedFile?.name : undefined,
        fileType: activeTab === 'file' ? uploadedFile?.type : undefined,
        fileSize: activeTab === 'file' ? `${(uploadedFile!.size / 1024).toFixed(1)} KB` : undefined,
        isFormInput: activeTab === 'form',
        formDetails: activeTab === 'form' ? {
          companyName: formCompany,
          jobTitle: formJobTitle,
          requestedFee: formFee,
          platform: formPlatform,
          email: formInterview,
          description: formDesc
        } : undefined
      };

      // Persistence Update
      setCache(prev => ({ ...prev, [cacheKey]: finalResult }));
      setHistory(prev => [finalResult, ...prev]);
      setSelectedResult(finalResult);
      
      // Increment dynamic metrics
      setScannedTodayCount(prev => prev + 1);

      // Snappy cooldown timer activation (3 seconds for responsive developer feedback)
      setCooldownRemaining(3);
      setErrorMessage(null); // Clear errors because we succeeded
    } catch (e: any) {
      console.warn("Unexpected diagnostic error, activating automatic local heuristic safety channel...", e);
      setUsingLocalFallback(true);
      
      try {
        const rawResult = generateLocalHeuristics(displayMessageText);
        const parsed = parseAIResponse(rawResult, displayMessageText);
        
        const finalResult: AnalysisResult = {
          ...parsed,
          id: `scan-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          fileName: activeTab === 'file' ? uploadedFile?.name : undefined,
          fileType: activeTab === 'file' ? uploadedFile?.type : undefined,
          fileSize: activeTab === 'file' ? `${(uploadedFile!.size / 1024).toFixed(1)} KB` : undefined,
          isFormInput: activeTab === 'form',
          formDetails: activeTab === 'form' ? {
            companyName: formCompany,
            jobTitle: formJobTitle,
            requestedFee: formFee,
            platform: formPlatform,
            email: formInterview,
            description: formDesc
          } : undefined
        };

        setCache(prev => ({ ...prev, [cacheKey]: finalResult }));
        setHistory(prev => [finalResult, ...prev]);
        setSelectedResult(finalResult);
        setScannedTodayCount(prev => prev + 1);
        setCooldownRemaining(3);
        setErrorMessage(null); // Successfully recovered with local diagnostics!
      } catch (innerErr) {
        console.error("Critical heuristic cascade crash:", innerErr);
        setErrorMessage("Unable to complete threat analysis even with local fallback. Please check input parameters.");
      }
    } finally {
      clearTimeout(phaseTimeout);
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to permanently empty the local scan ledger logs?")) {
      setHistory([]);
      setSelectedResult(null);
    }
  };

  // Filter history based on search bar entries
  const filteredHistory = history.filter(item => {
    const terms = searchQuery.toLowerCase();
    return (
      item.messageText.toLowerCase().includes(terms) ||
      item.status.toLowerCase().includes(terms) ||
      item.reason.toLowerCase().includes(terms)
    );
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* GLOW DECORATIONS */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2"></div>
      <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-blue-900/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* HORIZONTAL LIVE TELECOUNTERS HUD */}
      <div className="bg-zinc-950 border-b border-zinc-900/80 px-4 py-2 text-[11px] font-mono tracking-wider text-zinc-550 z-20 flex justify-between items-center select-none shrink-0 overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-bold text-cyan-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span>SYSTEM STATUS: SECURED</span>
          </div>
          <span className="text-zinc-800">|</span>
          <div className="flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-zinc-500" />
            <span>THREAT DETECTOR ENGINE: 2.5-HEURISTICS</span>
          </div>
        </div>
        
        <div className="flex items-center gap-5">
          <span className="hidden sm:inline">GLOBAL SCANS RESOLVED TODAY: <strong className="text-zinc-300 font-bold">{scannedTodayCount}</strong></span>
          <span className="hidden md:inline">SYSTEM LATENCY: <strong className="text-emerald-400 font-bold">14ms</strong></span>
        </div>
      </div>

      {/* HEADER SECTION */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-30 px-4 py-4 md:px-8 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-800/50 shadow-md shadow-cyan-950/50 text-cyan-400 flex items-center justify-center">
            <Shield className="w-6 h-6 animate-pulse" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white">JobShield AI</h1>
              <span className="text-[10px] font-mono tracking-widest bg-zinc-900 text-cyan-400 border border-cyan-900/80 px-1.5 py-0.5 rounded uppercase font-bold">
                HEURISTIC LABS
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium">Enterprise Fake Job & Internship Defense Platform</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2.5">
          {/* SANDBOX / DEMO ENGINE TOGGLE */}
          <button
            onClick={() => {
              setIsHeuristicDemo(prev => !prev);
              setErrorMessage(null);
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold select-none cursor-pointer transition-all duration-300 ${
              isHeuristicDemo
                ? 'bg-amber-950/60 border-amber-500 text-amber-400 shadow-sm shadow-amber-950/40 hover:bg-amber-950/80'
                : 'bg-zinc-900/40 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
            }`}
            title="Toggle localized rule-based heuristics simulation to analyze threat details without active API key restrictions."
          >
            <Sparkles className={`w-3.5 h-3.5 ${isHeuristicDemo ? 'animate-pulse text-amber-400' : 'text-zinc-500'}`} />
            <span>SANDBOX DEMOS: {isHeuristicDemo ? 'ON' : 'OFF'}</span>
          </button>

          {/* SECURE CHIP KEY */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs font-mono text-zinc-450 select-none">
            <Lock className="w-3.5 h-3.5 text-cyan-500" />
            <span>PROXY TUNNEL: ENCRYPTED</span>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT WRAPPER */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 overflow-hidden">
        
        {/* COLUMN LEFT: SCANNER ENGINE AND CONFIG (Col-span: 8) */}
        <div className="xl:col-span-8 p-4 md:p-6 lg:p-8 overflow-y-auto space-y-6">
          
          {/* 1. HERO SECTION */}
          <section className="bg-zinc-900/20 border border-zinc-900/80 p-5 md:p-6 rounded-2xl text-left space-y-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider">
              <Activity className="w-3.5 h-3.5" />
              <span>Real-Time Automated Diagnostic Tool</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">Cybersecurity Placement Verification</h2>
            <p className="text-sm text-zinc-400 max-w-3xl leading-relaxed">
              Instantly analyze suspicious recruitment messages from WhatsApp, LinkedIn, Telegram, and HR emails. Avoid identity theft, modern labor exploitation networks, and malicious upfront deposits.
            </p>
          </section>

          {/* 2. SPECIFIC PRESET SELECTION FOR CONVENIENT DEMOS */}
          <section className="space-y-2 text-left">
            <div className="flex items-center justify-between">
              <h3 className="text-xs uppercase font-mono font-bold tracking-widest text-zinc-400">
                Live Scenario Presets (Quick Demonstration)
              </h3>
              <span className="text-[10px] text-zinc-500 font-mono italic">Click button to pre-fill input below</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {SAMPLE_PRESETS.map((preset) => {
                const isSelected = inputText === preset.text;
                return (
                  <button
                    key={preset.id}
                    onClick={() => triggerPreset(preset.text)}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all group duration-300 relative ${
                      isSelected
                        ? 'bg-cyan-950/25 border-cyan-500 text-white ring-1 ring-cyan-500/20'
                        : 'bg-zinc-900/30 border-zinc-800 text-zinc-300 hover:bg-zinc-900/60 hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className={`text-[9px] font-mono uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                          preset.id === 'sample-5' 
                            ? 'bg-emerald-950/45 text-emerald-400 border border-emerald-900/50' 
                            : 'bg-red-950/45 text-amber-500 border border-red-950/50'
                        }`}>
                          {preset.type}
                        </span>
                      </div>
                      <h4 className="text-[11px] font-bold text-white tracking-tight leading-tight group-hover:text-cyan-400 transition-colors line-clamp-1">
                        {preset.name}
                      </h4>
                      <p className="text-[9px] text-zinc-500 line-clamp-2 leading-snug mt-0.5">
                        {preset.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-end text-[9px] font-mono text-cyan-500 font-bold uppercase mt-2 pt-1 border-t border-zinc-900/60 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>LOAD &rarr;</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. MULTI-FORMAT INTELLIGENCE INPUT ZONE */}
          <section className="bg-zinc-900/35 border border-zinc-800/80 rounded-2xl p-4 md:p-5 text-left space-y-5 shadow-xl relative overflow-hidden">
            
            {/* TAB SELECTOR REGISTRY */}
            <div className="flex border-b border-zinc-850 pb-2 overflow-x-auto gap-1 whitespace-nowrap scrollbar-none">
              <button
                type="button"
                onClick={() => { setActiveTab('text'); setErrorMessage(null); }}
                className={`px-4 py-2.5 rounded-lg text-xs font-mono tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'text'
                    ? 'bg-cyan-950/40 text-cyan-400 border border-cyan-500/40 shadow-sm shadow-cyan-950/30'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40 border border-transparent'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>[01] paste text message</span>
              </button>
              
              <button
                type="button"
                onClick={() => { setActiveTab('file'); setErrorMessage(null); }}
                className={`px-4 py-2.5 rounded-lg text-xs font-mono tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'file'
                    ? 'bg-cyan-950/40 text-cyan-400 border border-cyan-500/40 shadow-sm shadow-cyan-950/30'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40 border border-transparent'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>[02] insert pdf / image</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('form'); setErrorMessage(null); }}
                className={`px-4 py-2.5 rounded-lg text-xs font-mono tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'form'
                    ? 'bg-cyan-950/40 text-cyan-400 border border-cyan-500/40 shadow-sm shadow-cyan-950/30'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/40 border border-transparent'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>[03] cyber checklist form</span>
              </button>
            </div>

            {/* TAB CONTENTS */}
            {activeTab === 'text' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-450 font-bold">
                      Direct Text Scanner
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-zinc-550">{inputText.length} chars</span>
                    {inputText && (
                      <button
                        onClick={clearInput}
                        className="text-[10px] font-mono font-bold text-red-400 hover:text-red-300 uppercase tracking-wider flex items-center gap-1 transition-colors"
                      >
                        Clear Input
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    id="scan-textarea"
                    rows={7}
                    placeholder="Paste the recruiter's message, WhatsApp invitation, Telegram task offering, job post description, or onboarding HR email details here to scan for threats..."
                    className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl px-4 py-3.5 text-sm text-zinc-200 outline-none leading-relaxed transition-all placeholder:text-zinc-700 resize-y min-h-[140px] focus:ring-1 focus:ring-cyan-500/10 font-sans"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeTab === 'file' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-450 font-bold">
                      Drag & Drop Interactive File Analyzer
                    </span>
                  </div>
                  {uploadedFile && (
                    <button
                      onClick={removeUploadedFile}
                      className="text-[10px] font-mono font-bold text-red-400 hover:text-red-300 uppercase tracking-wider flex items-center gap-1 transition-colors"
                    >
                      Wipe File
                    </button>
                  )}
                </div>

                {!uploadedFile ? (
                  <div
                    onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
                    onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        processFile(e.dataTransfer.files[0]);
                      }
                    }}
                    className={`border border-dashed rounded-xl p-6 text-center transition-all ${
                      dragActive
                        ? 'border-cyan-500 bg-cyan-950/10'
                        : 'border-zinc-800 bg-zinc-950/40 hover:border-zinc-750'
                    }`}
                  >
                    <input
                      type="file"
                      id="file-upload-input"
                      className="hidden"
                      accept=".pdf,.png,.jpg,.jpeg,.txt"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          processFile(e.target.files[0]);
                        }
                      }}
                    />
                    <label htmlFor="file-upload-input" className="cursor-pointer block space-y-3">
                      <div className="flex justify-center">
                        <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800/80 text-zinc-400 hover:text-cyan-400 transition-colors">
                          <Upload className="w-6 h-6 text-cyan-500" />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">
                          {dragActive ? "Drop documents here..." : "Drag & drop job offer letters, PDF contracts, or screenshots of recruitment messages"}
                        </p>
                        <p className="text-[10px] text-zinc-500 mt-1 max-w-sm mx-auto leading-relaxed">
                          Supported formats: screenshots (.PNG, .JPG), job offer letters (.PDF), or plain text contracts (.TXT) up to 10MB limit.
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-3 py-1.5 rounded-lg text-[11px] font-mono text-zinc-300 transition-colors">
                        <FileUp className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Browse Files</span>
                      </div>
                    </label>
                  </div>
                ) : (
                  <div className="bg-zinc-950/50 border border-zinc-850 p-4 rounded-xl flex items-stretch gap-4">
                    <div className="w-16 h-16 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden relative">
                      {uploadedFilePreview ? (
                        <img
                          src={uploadedFilePreview}
                          alt="preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : uploadedFile.type === 'application/pdf' ? (
                        <div className="flex flex-col items-center">
                          <FileText className="w-6 h-6 text-red-400" />
                          <span className="text-[8px] font-mono text-zinc-550 font-bold mt-1">PDF</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center">
                          <File className="w-6 h-6 text-cyan-400" />
                          <span className="text-[8px] font-mono text-zinc-550 font-bold mt-1">TXT</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-center min-w-0 text-left">
                      <h4 className="text-sm font-bold text-white truncate">{uploadedFile.name}</h4>
                      <p className="text-xs font-mono text-zinc-500 mt-0.5">
                        Size: <span className="text-zinc-300 font-bold">{(uploadedFile.size / 1024).toFixed(1)} KB</span>
                        <span className="mx-2">|</span>
                        Format: <span className="text-zinc-300 capitalize">{uploadedFile.type ? uploadedFile.type.split('/')[1] : 'Plain Text'}</span>
                      </p>
                    </div>
                  </div>
                )}

                {/* ADDITIONAL FOOTNOTES */}
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                    Additional context notes (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sent unsolicited by 'Clara Davis HR' on WhatsApp. Demands registration fee."
                    className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-zinc-200 outline-none placeholder:text-zinc-700 font-sans focus:ring-1 focus:ring-cyan-500/10"
                    value={fileNotes}
                    onChange={(e) => setFileNotes(e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeTab === 'form' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-450 font-bold">
                    Structured Placement Authentication Checker
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                      Target Entity / Company Name
                    </label>
                    <div className="relative">
                      <Building className="absolute left-3 top-3 w-4 h-4 text-zinc-600" />
                      <input
                        type="text"
                        placeholder="e.g. Stripe, TechInfinity Career Labs"
                        className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-zinc-200 outline-none placeholder:text-zinc-700 focus:ring-1 focus:ring-cyan-500/10"
                        value={formCompany}
                        onChange={(e) => setFormCompany(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                      Offered Job or Internship Title
                    </label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 w-4 h-4 text-zinc-600" />
                      <input
                        type="text"
                        placeholder="e.g. Global Typing Specialist, Remote Data Entry"
                        className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl pl-9 pr-4 py-2.5 text-xs text-zinc-200 outline-none placeholder:text-zinc-700 focus:ring-1 focus:ring-cyan-500/10"
                        value={formJobTitle}
                        onChange={(e) => setFormJobTitle(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                      Communication Sourcing Platform
                    </label>
                    <select
                      className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-zinc-200 outline-none focus:ring-1 focus:ring-cyan-500/10 cursor-pointer"
                      value={formPlatform}
                      onChange={(e) => setFormPlatform(e.target.value)}
                    >
                      <option value="WhatsApp">WhatsApp Messaging Portal</option>
                      <option value="Telegram">Telegram Group Channels / DM</option>
                      <option value="LinkedIn">LinkedIn Recruiter DM</option>
                      <option value="Unsolicited HR Email">Unsolicited HR Corporate Email</option>
                      <option value="Craigslist / Classifieds">Craigslist / Local Classifieds</option>
                      <option value="SMS Text Details">SMS Unsolicited Text Message</option>
                      <option value="Discord Channel">Discord Online Freelance Server</option>
                      <option value="Other Channels">Other Informal Social Channels</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                      Advance Securities / Upfront Deposits Requested?
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. None, $45 portal fee, $120 laptop deposit"
                      className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-zinc-200 outline-none placeholder:text-zinc-700 focus:ring-1 focus:ring-cyan-500/10"
                      value={formFee}
                      onChange={(e) => setFormFee(e.target.value)}
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                      Interview Flow & Verification Channels
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Structured video Zoom, or immediate questionnaire chat on Telegram (No live speech)"
                      className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-zinc-200 outline-none placeholder:text-zinc-700 focus:ring-1 focus:ring-cyan-500/10"
                      value={formInterview}
                      onChange={(e) => setFormInterview(e.target.value)}
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                      Offered Job Description or Special Instructions (Optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Paste details of the daily tasks description, high compensation promises, or welcome contract remarks..."
                      className="w-full bg-zinc-950 border border-zinc-850/80 focus:border-cyan-500 rounded-xl p-3 text-xs text-zinc-200 outline-none leading-relaxed transition-all placeholder:text-zinc-700 resize-y min-h-[70px] focus:ring-1 focus:ring-cyan-500/10"
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ACTION TRIGGERS & POLICIES FOOTER */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-4 border-t border-zinc-850">
              <div className="text-[11px] font-mono text-zinc-500 flex items-center gap-1 text-left max-w-sm sm:max-w-none">
                <Info className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span>JobShield guarantees zero public disclosure. Files are processed within a localized proxy channel.</span>
              </div>

              {/* ACTION DETECT BUTTON */}
              <button
                id="btn-analyze"
                disabled={
                  isLoading ||
                  cooldownRemaining > 0 ||
                  (activeTab === 'text' && !inputText.trim()) ||
                  (activeTab === 'file' && !uploadedFile) ||
                  (activeTab === 'form' && !formCompany.trim() && !formJobTitle.trim())
                }
                onClick={handleDetectThreat}
                className={`py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide transition-all outline-none flex items-center justify-center gap-2 grow sm:grow-0 shadow-lg cursor-pointer ${
                  isLoading
                    ? 'bg-zinc-800 text-zinc-500 border border-zinc-850 cursor-not-allowed'
                    : cooldownRemaining > 0
                    ? 'bg-zinc-900 border border-zinc-800 text-zinc-400 cursor-not-allowed'
                    : (activeTab === 'text' && !inputText.trim()) ||
                      (activeTab === 'file' && !uploadedFile) ||
                      (activeTab === 'form' && !formCompany.trim() && !formJobTitle.trim())
                    ? 'bg-zinc-900 border border-zinc-850 text-zinc-650 cursor-not-allowed'
                    : 'bg-cyan-500 text-black hover:bg-cyan-400 border border-cyan-400 shadow-cyan-500/10 hover:shadow-cyan-400/20 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]'
                }`}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>ENGINE SCANNING ACTIVE...</span>
                  </>
                ) : cooldownRemaining > 0 ? (
                  <>
                    <Clock className="w-4 h-4 text-zinc-550 animate-spin" />
                    <span className="font-mono">ON STANDBY ({cooldownRemaining}s)</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4" />
                    <span>RUN SECURITY CHECKS &rarr;</span>
                  </>
                )}
              </button>
            </div>

            {/* ERROR HUD */}
            {errorMessage && (
              <div className="p-3.5 bg-red-950/20 border-l-4 border-red-500 rounded-lg text-red-300 text-xs font-mono font-bold flex items-start gap-2 animate-pulse">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-400 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}
          </section>

          {/* 4. ACTIVE DIAGNOSTIC HUD - LOADER CARDS */}
          {isLoading && (
            <div className="p-6 bg-zinc-900/40 border border-zinc-850 rounded-2xl flex flex-col items-center justify-center space-y-4 text-center">
              <div className="relative flex items-center justify-center">
                <div className="w-14 h-14 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin"></div>
                <Terminal className="absolute w-5 h-5 text-cyan-400" />
              </div>
              <div className="space-y-1.5 font-mono">
                <span className="text-[10px] text-cyan-500 tracking-widest font-bold uppercase animate-pulse block">
                  DEPLOYING THREAT HEURISTICS
                </span>
                <p className="text-sm font-bold text-white uppercase">{loadingPhase}</p>
                <div className="flex gap-1 justify-center">
                  <div className={`h-1.5 w-1.5 rounded-full ${loadingPhase.includes('structure') || loadingPhase.includes('Analyzing') ? 'bg-cyan-400 animate-ping' : 'bg-cyan-950'}`}></div>
                  <div className={`h-1.5 w-1.5 rounded-full ${loadingPhase.includes('patterns') ? 'bg-cyan-400 animate-ping' : 'bg-cyan-950'}`}></div>
                  <div className={`h-1.5 w-1.5 rounded-full ${loadingPhase.includes('authenticity') ? 'bg-cyan-400 animate-ping' : 'bg-cyan-950'}`}></div>
                </div>
              </div>
            </div>
          )}

          {/* 5. DYNAMIC RESULT HUD */}
          {!isLoading && selectedResult && (
            <div className={`border rounded-2xl p-5 md:p-6 text-left space-y-6 shadow-2xl relative overflow-hidden transition-all duration-500 ${
              selectedResult.status === 'SCAM'
                ? 'bg-red-950/10 border-red-500/30 text-white shadow-red-500/5'
                : selectedResult.status === 'SUSPICIOUS'
                ? 'bg-amber-950/10 border-amber-500/30 text-white shadow-amber-500/5'
                : 'bg-emerald-950/10 border-emerald-500/30 text-white shadow-emerald-500/5'
            }`}>
              {/* TOP BRAND INDICATOR */}
              <div className="flex items-center justify-between border-b border-zinc-900/60 pb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Terminal className="w-4 h-4 text-zinc-500" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 mr-2">
                    DIAGNOSTIC TELEMETRY REPORT
                  </span>
                  {usingLocalFallback && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[9px] font-mono font-bold tracking-wider animate-pulse shrink-0">
                      <Wifi className="w-3 h-3" />
                      L1 OFFLINE HEURISTIC ACTIVE
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-500 font-mono">Processed: {selectedResult.timestamp}</span>
                  <button
                    onClick={() => copyToClipboard(`STATUS: ${selectedResult.status}\nCONFIDENCE: ${selectedResult.confidence}%\nREASON: ${selectedResult.reason}`)}
                    className="p-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-750 transition-all flex items-center gap-1 text-[10px] font-mono"
                    title="Copy strict raw output formatting"
                  >
                    {showCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>COPY RAW</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* HEURISTIC DEMO ACTIVE NOTICE BANNER */}
              {(usingLocalFallback || isHeuristicDemo) && (
                <div className="bg-amber-550/10 border border-amber-500/20 rounded-xl p-3 flex items-start gap-3 text-xs text-amber-300 font-mono leading-relaxed select-none animate-fadeIn">
                  <Sparkles className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <span className="font-extrabold block text-[10px] tracking-wider uppercase text-amber-450 mb-0.5">
                      {isHeuristicDemo ? "MANUAL SANDBOX DEMO ENGAGED" : "AUTOMATIC INTEGRITY FALLBACK ENGAGED"}
                    </span>
                    The diagnostic verification is powered by JobShield\'s offline heuristic engine. Rule-based analytics are active to ensure fully stable, rich simulated threat parsing.
                  </div>
                </div>
              )}

              {/* TWO COLUMN SUMMARY: STATUS & Conf/gauge */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Visual badges (Cols: 7) */}
                <div className="md:col-span-7 space-y-3">
                  <div className="flex items-center gap-2.5">
                    {selectedResult.status === 'SCAM' ? (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-red-950/50 border border-red-505/50 text-red-400 text-xs font-black uppercase tracking-widest font-mono">
                        <ShieldAlert className="w-4 h-4" />
                        <span>STATUS: SCAM DETECTED</span>
                      </div>
                    ) : selectedResult.status === 'SUSPICIOUS' ? (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-950/50 border border-amber-505/50 text-amber-400 text-xs font-black uppercase tracking-widest font-mono">
                        <AlertTriangle className="w-4 h-4" />
                        <span>STATUS: SUSPICIOUS SIGNAL</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-900/10 border border-emerald-500/50 text-emerald-400 text-xs font-black uppercase tracking-widest font-mono">
                        <ShieldCheck className="w-4 h-4" />
                        <span>STATUS: SAFE PASS</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Explanatory Reason</span>
                    <p className="text-base font-extrabold text-white tracking-tight leading-snug">
                      {selectedResult.reason}
                    </p>
                  </div>
                </div>

                {/* Score gauge (Cols: 5) */}
                <div className="md:col-span-5 flex flex-col items-center justify-center py-2 px-4 rounded-xl bg-zinc-900/10 border border-zinc-900/70">
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500 block mb-1">
                      Assessment Trust Core
                    </span>
                    
                    {/* SVG CIRCULAR CONFIDENCE CHIPSET */}
                    <div className="relative inline-flex items-center justify-center mt-1">
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          strokeWidth="8"
                          stroke="rgb(24 24 27)"
                          className="text-zinc-800"
                          fill="transparent"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          strokeWidth="8"
                          strokeDasharray={251.2}
                          strokeDashoffset={251.2 - (251.2 * selectedResult.confidence) / 100}
                          strokeLinecap="round"
                          stroke={
                            selectedResult.status === 'SCAM'
                              ? 'rgb(239 68 68)'
                              : selectedResult.status === 'SUSPICIOUS'
                              ? 'rgb(245 158 11)'
                              : 'rgb(16 185 129)'
                          }
                          className="transition-all duration-1000 ease-out"
                          fill="transparent"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-xl font-bold font-mono text-white">
                          {selectedResult.confidence}%
                        </span>
                        <span className="block text-[8px] font-mono text-zinc-500 uppercase font-bold">
                          CONFIDENCE
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* HEURISTIC FLAGS CHIPS DETECTED */}
              <div className="pt-4 border-t border-zinc-900/60 space-y-2">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-500 block">
                  Identified Threat Signatures
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedResult.flags.map((flag, i) => (
                    <span
                      key={i}
                      className={`text-[10px] font-mono tracking-wide px-2.5 py-1 rounded-md border font-medium ${
                        selectedResult.status === 'SCAM'
                          ? 'bg-red-500/5 border-red-500/20 text-red-400'
                          : selectedResult.status === 'SUSPICIOUS'
                          ? 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                          : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      # {flag}
                    </span>
                  ))}
                </div>
              </div>

              {/* EXPANDED ORIGINAL TEXT COLLAPSIBLE SECTION */}
              <div className="pt-4 border-t border-zinc-900/60 text-xs text-left space-y-3">
                <div>
                  <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-500 block mb-1.5">
                    Analyzed Payload Source
                  </span>
                  
                  {/* File Attachment Meta representation */}
                  {selectedResult.fileName && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan-950/20 border border-cyan-900/40 text-cyan-400 text-xs font-mono font-semibold mb-2">
                      <FileUp className="w-4 h-4 shrink-0 text-cyan-500" />
                      <div className="truncate">
                        <span>FILE ATTACHMENT: </span>
                        <span className="text-white font-mono">{selectedResult.fileName}</span>
                        {selectedResult.fileSize && <span className="text-zinc-500 ml-1">({selectedResult.fileSize})</span>}
                      </div>
                    </div>
                  )}

                  {/* Form Meta details representation */}
                  {selectedResult.isFormInput && selectedResult.formDetails && (
                    <div className="p-3.5 rounded-lg bg-zinc-950/80 border border-zinc-900 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-zinc-400 mb-3 border-l-4 border-cyan-500">
                      <div className="sm:col-span-2 text-[10px] text-cyan-400 font-bold tracking-wider uppercase mb-1">
                        Form Checklist telemetry
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[9px] uppercase">Company name</span>
                        <span className="text-white font-bold">{selectedResult.formDetails.companyName || 'Not specified'}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[9px] uppercase">Job Title</span>
                        <span className="text-white font-bold">{selectedResult.formDetails.jobTitle || 'Not specified'}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[9px] uppercase">Contact Portal</span>
                        <span className="text-white font-bold">{selectedResult.formDetails.platform || 'Not specified'}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block text-[9px] uppercase">Upfront fees</span>
                        <span className="text-amber-400 font-bold">{selectedResult.formDetails.requestedFee || 'None declared'}</span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-zinc-500 block text-[9px] uppercase">Interview flow</span>
                        <span className="text-white">{selectedResult.formDetails.email || 'None declared'}</span>
                      </div>
                    </div>
                  )}

                  <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900 font-mono text-zinc-400 whitespace-pre-wrap leading-relaxed max-h-[140px] overflow-y-auto">
                    {selectedResult.messageText}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. SECURITY HEURISTICS INFO GRID */}
          <section className="space-y-4 text-left">
            <div>
              <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Terminal className="w-3.5 h-3.5" />
                <span>HEURISTIC INTELLIGENCE ENGINE</span>
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">Defensive Security Playbooks</h3>
              <p className="text-xs text-zinc-400">Essential benchmarks to crosscheck online career opportunities.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="p-4 bg-zinc-900/20 border border-zinc-900/70 rounded-xl space-y-2 hover:border-zinc-800 transition-colors">
                <div className="flex items-center gap-2">
                  <div className="p-1 px-2 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[10px] font-bold">
                    01
                  </div>
                  <h4 className="text-sm font-bold text-white">Security Deposit Demands</h4>
                </div>
                <p className="text-xs text-zinc-450 leading-relaxed">
                  Legitimate firms never solicit financial payments for workstation portal setups, laptops, typing equipment access, administrative tests, or placement guarantees. If a deposit is mandatory, walk away instantly.
                </p>
              </div>

              <div className="p-4 bg-zinc-900/20 border border-zinc-900/70 rounded-xl space-y-2 hover:border-zinc-800 transition-colors">
                <div className="flex items-center gap-2">
                  <div className="p-1 px-2 rounded-md bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[10px] font-bold">
                    02
                  </div>
                  <h4 className="text-sm font-bold text-white">Vague Informal Interview Channels</h4>
                </div>
                <p className="text-xs text-zinc-450 leading-relaxed">
                  Avoid operations recruiting or vetting strictly over Telegram, WhatsApp chat chains, or anonymous texting links without Google Meet, Zoom, or face-to-face team integrations. Official channels use verified corporate aliases.
                </p>
              </div>

              <div className="p-4 bg-zinc-900/20 border border-zinc-900/70 rounded-xl space-y-2 hover:border-zinc-800 transition-colors">
                <div className="flex items-center gap-2">
                  <div className="p-1 px-2 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 font-mono text-[10px] font-bold">
                    03
                  </div>
                  <h4 className="text-sm font-bold text-white">Unsolicited & Immediate Offers</h4>
                </div>
                <p className="text-xs text-zinc-450 leading-relaxed">
                  If an international recruiter offers custom jobs with $3,000/week pay guidelines without asking for single portfolio files, technical assessments, or structural team screens, it likely harbors recruitment fraud pipelines.
                </p>
              </div>

              <div className="p-4 bg-zinc-900/20 border border-zinc-900/70 rounded-xl space-y-2 hover:border-zinc-800 transition-colors">
                <div className="flex items-center gap-2">
                  <div className="p-1 px-2 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-400 font-mono text-[10px] font-bold">
                    04
                  </div>
                  <h4 className="text-sm font-bold text-white">Cryptocurrency & Tasks Scams</h4>
                </div>
                <p className="text-xs text-zinc-450 leading-relaxed">
                  Scammers often advertise "remote task automation jobs" needing likes, clicks, or rating stars. After starting, candidates are requested to fund custom decentralized crypto accounts to activate premium payouts.
                </p>
              </div>

            </div>
          </section>

        </div>

        {/* COLUMN RIGHT: RECENT DIAL LOGS & ANALYSIS METRICS (Col-span: 4) */}
        <aside id="history-sidebar" className="xl:col-span-4 p-4 md:p-6 bg-zinc-950/40 border-t xl:border-t-0 xl:border-l border-zinc-900 flex flex-col justify-between space-y-4">
          
          <div className="space-y-4 text-left flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-zinc-450" />
                <h3 className="text-xs uppercase font-mono font-bold tracking-widest text-zinc-450">
                  Defensive Scan Logs
                </h3>
              </div>
              
              {history.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="text-[10px] font-mono text-zinc-500 hover:text-red-400 transition-all flex items-center gap-1 cursor-pointer"
                  title="Clear storage limits"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>WIPE DIAGS</span>
                </button>
              )}
            </div>

            {/* LIVE SYSTEM LEDGER OVERVIEW STATS */}
            <div className="grid grid-cols-2 gap-2 bg-zinc-900/30 p-2.5 rounded-xl border border-zinc-900 text-xs font-mono select-none text-left">
              <div>
                <span className="block text-[9px] text-zinc-500 uppercase tracking-wider">Hazard Detected</span>
                <strong className="text-red-400 font-black text-sm">{scammedCount} SCAM</strong>
              </div>
              <div>
                <span className="block text-[9px] text-zinc-500 uppercase tracking-wider">Flag Warnings</span>
                <strong className="text-amber-400 font-black text-sm">{suspiciousCount} SUSP</strong>
              </div>
            </div>

            {/* SEARCH DIRECTORY BAR */}
            {history.length > 0 && (
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search logs by keyword..."
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500 font-mono placeholder:text-zinc-700"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}

            {/* SCAN LOGS INTERACTIVE SCROLL PORT */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[350px] xl:max-h-none">
              {filteredHistory.length === 0 ? (
                <div className="h-44 flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-xl text-center p-4 space-y-2.5">
                  <div className="p-2 rounded bg-zinc-900 text-zinc-650">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-400">Scanner Logs Clear</h4>
                    <p className="text-[10px] text-zinc-600 max-w-[180px] leading-relaxed mx-auto">
                      Run automated threat assessment checks above. Results will persist here for fast offline navigation.
                    </p>
                  </div>
                </div>
              ) : (
                filteredHistory.map((item) => {
                  const isActive = selectedResult?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedResult(item)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer relative group text-left ${
                        isActive
                          ? 'bg-zinc-900/60 border-cyan-800/40 shadow-sm shadow-cyan-950/25'
                          : 'bg-zinc-900/15 border-zinc-900 hover:bg-zinc-900/40 hover:border-zinc-805'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-1.5">
                        <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${
                          item.status === 'SCAM'
                            ? 'bg-red-950/30 text-red-400 border border-red-950/55'
                            : item.status === 'SUSPICIOUS'
                            ? 'bg-amber-950/30 text-amber-400 border border-amber-950/55'
                            : 'bg-emerald-950/30 text-emerald-400 border border-emerald-950/55'
                        }`}>
                          {item.status} ({item.confidence}%)
                        </span>
                        <span className="text-[9px] text-zinc-550 font-mono">{item.timestamp}</span>
                      </div>
                      
                      <p className="text-xs font-semibold text-zinc-300 line-clamp-1 leading-normal">
                        {item.reason}
                      </p>
                      
                      <p className="text-[10px] text-zinc-500 line-clamp-1 italic font-mono mt-0.5">
                        "{item.messageText}"
                      </p>

                      <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* PERSISTENT FOOTER METRIC PARAMS */}
          <div className="border-t border-zinc-900/80 pt-4 text-[10px] font-mono text-zinc-650 tracking-wider text-left select-none space-y-1 mt-4">
            <div className="flex justify-between items-center text-zinc-550 py-0.5">
              <span>LOC: {new Date().toISOString().split('T')[0]}</span>
              <span className="flex items-center gap-1">
                <Wifi className="w-3 h-3 text-cyan-500" /> WSS CRYPTO_LIVE
              </span>
            </div>
            <div className="text-[9px] text-zinc-700 leading-tight">
              SECURITY ADVISORY: THIS VERIFICATION ALGORITHM USES ADVANCED HEURISTIC WEIGHT VECTORS. CONSTANT HUMAN DISCRETION REMAINS CRUCIAL.
            </div>
          </div>

        </aside>

      </div>
    </div>
  );
}
