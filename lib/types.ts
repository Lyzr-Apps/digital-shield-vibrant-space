// TypeScript interfaces based on actual test response data

export interface ScamAnalysisResult {
  verdict: 'SAFE' | 'SUSPICIOUS' | 'SCAM'
  threat_level: 'GREEN' | 'YELLOW' | 'RED'
  confidence_score: number
  forensic_findings: string[]
  intelligence_findings: string[]
  summary: string
}

export interface ForensicAgentResult {
  red_flags_detected: string[]
  risk_indicators: string[]
  visual_anomalies: string[]
  urgency_score: number
}

export interface IntelligenceAgentResult {
  pattern_matches: string[]
  confidence_score: number
  scam_category: string
  known_threat_actors: string[]
  database_hits: number
}

export interface ResponseAgentResult {
  cybercrime_report: string
  action_checklist: string[]
  urgency_level: 'GREEN' | 'YELLOW' | 'RED'
  next_steps: string[]
}

export interface AgentLog {
  timestamp: string
  agent: string
  message: string
}

export interface AnalysisState {
  isAnalyzing: boolean
  result: ScamAnalysisResult | null
  logs: AgentLog[]
  error: string | null
}

export interface ReportState {
  isGenerating: boolean
  report: ResponseAgentResult | null
  error: string | null
}
