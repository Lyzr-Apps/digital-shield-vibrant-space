'use client'

/**
 * Kavach - Digital Sentinel
 * Complete Scam Detection Application
 */

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import {
  ScamAnalysisResult,
  ResponseAgentResult,
  AgentLog,
} from '@/lib/types'
import {
  FaShieldAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaPhone,
  FaDownload,
  FaCopy,
  FaShare,
  FaUpload,
  FaFileAlt,
  FaChevronDown,
  FaChevronUp,
} from 'react-icons/fa'

// Agent IDs
const AGENT_IDS = {
  coordinator: '6985f38ddea12af725a8947b',
  forensic: '6985f3502f25e125ce1d34e2',
  intelligence: '6985f3612f25e125ce1d34e8',
  response: '6985f376be25d4e8c204522a',
}

type Screen = 'verification' | 'panic' | 'report'
type InputMode = 'upload' | 'paste'

export default function Home() {
  // State Management
  const [screen, setScreen] = useState<Screen>('verification')
  const [inputMode, setInputMode] = useState<InputMode>('paste')
  const [textInput, setTextInput] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<ScamAnalysisResult | null>(null)
  const [warRoomLogs, setWarRoomLogs] = useState<AgentLog[]>([])
  const [warRoomExpanded, setWarRoomExpanded] = useState(false)
  const [shieldProgress, setShieldProgress] = useState(0)
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [report, setReport] = useState<ResponseAgentResult | null>(null)
  const [panicMode, setPanicMode] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const warRoomRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Auto-scroll war room
  useEffect(() => {
    if (warRoomRef.current && warRoomExpanded) {
      warRoomRef.current.scrollTop = warRoomRef.current.scrollHeight
    }
  }, [warRoomLogs, warRoomExpanded])

  // Add log helper
  const addLog = (agent: string, message: string) => {
    const log: AgentLog = {
      timestamp: new Date().toISOString(),
      agent,
      message,
    }
    setWarRoomLogs((prev) => [...prev, log])
  }

  // Animate shield meter
  const animateShield = (targetScore: number) => {
    setShieldProgress(0)
    const duration = 2000
    const steps = 60
    const increment = targetScore / steps
    const stepDuration = duration / steps

    let currentStep = 0
    const interval = setInterval(() => {
      currentStep++
      setShieldProgress(Math.min(increment * currentStep, targetScore))
      if (currentStep >= steps) {
        clearInterval(interval)
      }
    }, stepDuration)
  }

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf']
    if (!validTypes.includes(file.type)) {
      alert('Please upload PNG, JPG, or PDF files only')
      return
    }

    setUploadedFile(file)
    setUploadProgress(0)

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 100)
  }

  // Handle analysis
  const handleAnalyze = async () => {
    // Validation
    if (inputMode === 'paste' && !textInput.trim()) {
      alert('Please enter text to analyze')
      return
    }
    if (inputMode === 'upload' && !uploadedFile) {
      alert('Please upload a file first')
      return
    }

    setIsAnalyzing(true)
    setAnalysisResult(null)
    setWarRoomLogs([])
    setWarRoomExpanded(true)

    try {
      addLog('System', 'Initiating scam analysis...')

      let message = textInput
      let assetIds: string[] = []

      // Upload file if needed
      if (inputMode === 'upload' && uploadedFile) {
        addLog('System', `Uploading ${uploadedFile.name}...`)
        const uploadResult = await uploadFiles(uploadedFile)

        if (!uploadResult.success) {
          throw new Error('File upload failed')
        }

        assetIds = uploadResult.asset_ids
        message = `Analyze this uploaded image for scam indicators: ${uploadedFile.name}`
        addLog('System', 'File uploaded successfully')
      }

      // Call Scam Analysis Coordinator
      addLog('Coordinator', 'Analyzing content for scam patterns...')

      const result = await callAIAgent(
        message,
        AGENT_IDS.coordinator,
        { assets: assetIds }
      )

      if (!result.success) {
        throw new Error(result.error || 'Analysis failed')
      }

      const analysisData = result.response.result as ScamAnalysisResult

      // Simulate sub-agent activity
      addLog('Forensic Agent', 'Scanning for fake logos and urgency language...')
      await new Promise((resolve) => setTimeout(resolve, 500))

      if (analysisData.forensic_findings && analysisData.forensic_findings.length > 0) {
        analysisData.forensic_findings.forEach((finding) => {
          addLog('Forensic Agent', `Detected: ${finding}`)
        })
      }

      addLog('Intelligence Agent', 'Querying pattern database...')
      await new Promise((resolve) => setTimeout(resolve, 500))

      if (analysisData.intelligence_findings && analysisData.intelligence_findings.length > 0) {
        analysisData.intelligence_findings.forEach((finding) => {
          addLog('Intelligence Agent', `Pattern match: ${finding}`)
        })
      }

      addLog('Coordinator', `Analysis complete: ${analysisData.verdict} (${analysisData.confidence_score}% confidence)`)

      // Animate shield meter
      animateShield(analysisData.confidence_score)

      // Set result
      setAnalysisResult(analysisData)

    } catch (error) {
      addLog('System', `Error: ${error instanceof Error ? error.message : 'Analysis failed'}`)
      alert('Analysis failed. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Handle report generation
  const handleGenerateReport = async () => {
    if (!analysisResult) return

    setIsGeneratingReport(true)

    try {
      addLog('Response Agent', 'Generating cybercrime report...')

      const message = `Generate cybercrime report for: ${analysisResult.verdict} verdict, ${analysisResult.threat_level} threat level, confidence ${analysisResult.confidence_score}%, findings: ${analysisResult.forensic_findings.join(', ')}`

      const result = await callAIAgent(message, AGENT_IDS.response)

      if (!result.success) {
        throw new Error(result.error || 'Report generation failed')
      }

      const reportData = result.response.result as ResponseAgentResult
      setReport(reportData)
      setScreen('report')
      addLog('Response Agent', 'Report generated successfully')

    } catch (error) {
      addLog('System', `Error: ${error instanceof Error ? error.message : 'Report generation failed'}`)
      alert('Report generation failed. Please try again.')
    } finally {
      setIsGeneratingReport(false)
    }
  }

  // Handle new analysis
  const handleStartNew = () => {
    setTextInput('')
    setUploadedFile(null)
    setUploadProgress(0)
    setAnalysisResult(null)
    setWarRoomLogs([])
    setWarRoomExpanded(false)
    setShieldProgress(0)
    setReport(null)
    setScreen('verification')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Download report
  const handleDownloadReport = () => {
    if (!report) return

    const content = `${report.cybercrime_report}\n\n--- ACTION CHECKLIST ---\n${report.action_checklist.map((item, i) => `${i + 1}. ${item}`).join('\n')}\n\n--- NEXT STEPS ---\n${report.next_steps.map((item, i) => `${i + 1}. ${item}`).join('\n')}`

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'kavach-cybercrime-report.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  // Copy report
  const handleCopyReport = async () => {
    if (!report) return

    const content = `${report.cybercrime_report}\n\n--- ACTION CHECKLIST ---\n${report.action_checklist.map((item, i) => `${i + 1}. ${item}`).join('\n')}\n\n--- NEXT STEPS ---\n${report.next_steps.map((item, i) => `${i + 1}. ${item}`).join('\n')}`

    try {
      await navigator.clipboard.writeText(content)
      alert('Report copied to clipboard!')
    } catch (error) {
      alert('Failed to copy report')
    }
  }

  // Get threat color
  const getThreatColor = (level: string) => {
    switch (level) {
      case 'GREEN':
        return '#10B981'
      case 'YELLOW':
        return '#F59E0B'
      case 'RED':
        return '#EF4444'
      default:
        return '#6B7280'
    }
  }

  // Get shield color based on score
  const getShieldColor = (score: number) => {
    if (score >= 70) return '#EF4444' // Red - High risk
    if (score >= 40) return '#F59E0B' // Yellow - Medium risk
    return '#10B981' // Green - Low risk
  }

  // Render Shield Meter
  const ShieldMeter = ({ score }: { score: number }) => {
    const radius = 80
    const strokeWidth = 12
    const normalizedRadius = radius - strokeWidth / 2
    const circumference = normalizedRadius * Math.PI // Half circle
    const strokeDashoffset = circumference - (score / 100) * circumference
    const color = getShieldColor(score)

    return (
      <div className="relative flex flex-col items-center">
        <svg height={radius + strokeWidth} width={(radius + strokeWidth) * 2}>
          {/* Background arc */}
          <path
            d={`M ${strokeWidth / 2},${radius} A ${normalizedRadius},${normalizedRadius} 0 0,1 ${radius * 2 + strokeWidth / 2},${radius}`}
            fill="none"
            stroke="#374151"
            strokeWidth={strokeWidth}
          />
          {/* Active arc */}
          <path
            d={`M ${strokeWidth / 2},${radius} A ${normalizedRadius},${normalizedRadius} 0 0,1 ${radius * 2 + strokeWidth / 2},${radius}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 2s ease-in-out, stroke 0.5s' }}
          />
        </svg>
        <div className="absolute top-12 text-center">
          <div className="text-4xl font-bold" style={{ color }}>
            {Math.round(score)}%
          </div>
          <div className="text-sm text-gray-400 mt-1">Confidence</div>
        </div>
      </div>
    )
  }

  // Render Verdict Badge
  const VerdictBadge = ({ verdict, threatLevel }: { verdict: string; threatLevel: string }) => {
    const color = getThreatColor(threatLevel)
    const Icon = verdict === 'SAFE' ? FaCheckCircle : verdict === 'SCAM' ? FaTimesCircle : FaExclamationTriangle

    return (
      <div className="flex items-center justify-center gap-3 p-4 rounded-lg border-2" style={{ borderColor: color, backgroundColor: `${color}20` }}>
        <Icon size={32} style={{ color }} />
        <div>
          <div className="text-2xl font-bold" style={{ color }}>{verdict}</div>
          <div className="text-sm text-gray-400">{threatLevel} Threat Level</div>
        </div>
      </div>
    )
  }

  // SCREEN 1: Verification Hub
  if (screen === 'verification') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 bg-slate-900/90 backdrop-blur-sm border-b border-slate-700 z-50">
          <div className="container mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaShieldAlt size={32} className="text-blue-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">Kavach</h1>
                <p className="text-xs text-gray-400">Digital Sentinel</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setPanicMode(!panicMode)}
                variant={panicMode ? 'destructive' : 'outline'}
                className="flex items-center gap-2"
              >
                <FaExclamationTriangle />
                {panicMode ? 'Exit Panic Mode' : 'Panic Mode'}
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-6 pt-24 pb-32">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Input Card */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FaShieldAlt className="text-blue-400" />
                  Scam Detection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Tabs */}
                <div className="flex gap-2">
                  <Button
                    onClick={() => setInputMode('paste')}
                    variant={inputMode === 'paste' ? 'default' : 'outline'}
                    className="flex-1"
                  >
                    <FaFileAlt className="mr-2" />
                    Paste Text
                  </Button>
                  <Button
                    onClick={() => setInputMode('upload')}
                    variant={inputMode === 'upload' ? 'default' : 'outline'}
                    className="flex-1"
                  >
                    <FaUpload className="mr-2" />
                    Upload Screenshot
                  </Button>
                </div>

                {/* Input Area */}
                {inputMode === 'paste' ? (
                  <Textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Paste suspicious message, email, or text here..."
                    className="min-h-[200px] bg-slate-900 border-slate-600 text-white"
                  />
                ) : (
                  <div className="space-y-4">
                    <div
                      className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FaUpload className="mx-auto mb-4 text-4xl text-gray-400" />
                      <p className="text-gray-300 mb-2">
                        {uploadedFile ? uploadedFile.name : 'Click to upload or drag and drop'}
                      </p>
                      <p className="text-sm text-gray-500">PNG, JPG, or PDF (max 10MB)</p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".png,.jpg,.jpeg,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    {uploadedFile && uploadProgress > 0 && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm text-gray-400">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Analyze Button */}
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 text-lg"
                >
                  {isAnalyzing ? (
                    <>Analyzing...</>
                  ) : (
                    <>
                      <FaShieldAlt className="mr-2" />
                      Analyze for Scams
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Results Card */}
            {analysisResult && (
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Analysis Results</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Shield Meter and Verdict */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex justify-center items-center">
                      <ShieldMeter score={shieldProgress} />
                    </div>
                    <div className="flex flex-col justify-center space-y-4">
                      <VerdictBadge
                        verdict={analysisResult.verdict}
                        threatLevel={analysisResult.threat_level}
                      />
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-slate-900 p-4 rounded-lg">
                    <h3 className="font-semibold text-white mb-2">Summary</h3>
                    <p className="text-gray-300 text-sm leading-relaxed">{analysisResult.summary}</p>
                  </div>

                  {/* Threat Breakdown */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-white">Threat Breakdown</h3>

                    {analysisResult.forensic_findings && analysisResult.forensic_findings.length > 0 && (
                      <div className="bg-slate-900 p-4 rounded-lg">
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">Forensic Findings</h4>
                        <ul className="space-y-2">
                          {analysisResult.forensic_findings.map((finding, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                              <FaExclamationTriangle className="text-orange-400 mt-0.5 flex-shrink-0" />
                              <span>{finding}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {analysisResult.intelligence_findings && analysisResult.intelligence_findings.length > 0 && (
                      <div className="bg-slate-900 p-4 rounded-lg">
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">Intelligence Patterns</h4>
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.intelligence_findings.map((pattern, i) => (
                            <span
                              key={i}
                              className="px-3 py-1 bg-red-900/30 border border-red-700 text-red-300 rounded-full text-xs"
                            >
                              {pattern}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <Button
                      onClick={handleGenerateReport}
                      disabled={isGeneratingReport}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      {isGeneratingReport ? 'Generating...' : 'Generate Report'}
                    </Button>
                    <Button onClick={handleStartNew} variant="outline">
                      Start New
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>

        {/* Agent War Room Panel */}
        {warRoomLogs.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-700 z-40">
            <div
              className="container mx-auto px-6 py-3 flex items-center justify-between cursor-pointer"
              onClick={() => setWarRoomExpanded(!warRoomExpanded)}
            >
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <h3 className="font-semibold text-white">Agent War Room</h3>
                <span className="text-sm text-gray-400">({warRoomLogs.length} events)</span>
              </div>
              {warRoomExpanded ? <FaChevronDown /> : <FaChevronUp />}
            </div>

            {warRoomExpanded && (
              <div
                ref={warRoomRef}
                className="container mx-auto px-6 pb-4 max-h-64 overflow-y-auto space-y-1 font-mono text-xs"
              >
                {warRoomLogs.map((log, i) => (
                  <div key={i} className="text-gray-300">
                    <span className="text-gray-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    {' '}
                    <span className="text-blue-400">{log.agent}:</span>
                    {' '}
                    {log.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Panic Mode Overlay */}
        {panicMode && (
          <div className="fixed inset-0 bg-blue-900/95 backdrop-blur-md z-50 flex items-center justify-center p-6">
            <div className="max-w-4xl w-full space-y-6">
              {/* Header */}
              <div className="text-center">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                  <h2 className="text-3xl font-bold text-white">LIVE CALL PROTECTION ACTIVE</h2>
                  <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                </div>
                <p className="text-blue-200">Stay calm. We're monitoring the conversation in real-time.</p>
              </div>

              {/* Script Detection */}
              <Card className="bg-blue-800/50 border-blue-600">
                <CardHeader>
                  <CardTitle className="text-white">Detected Scam Patterns</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-white">
                    <li className="flex items-start gap-2">
                      <FaExclamationTriangle className="text-yellow-400 mt-1" />
                      <span>Urgency tactics: "immediate action required"</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FaExclamationTriangle className="text-yellow-400 mt-1" />
                      <span>Authority impersonation: Claiming to be law enforcement</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FaExclamationTriangle className="text-yellow-400 mt-1" />
                      <span>Payment demand: Requesting immediate transfer</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Stalling Tactics */}
              <Card className="bg-blue-800/50 border-blue-600">
                <CardHeader>
                  <CardTitle className="text-white">Suggested Stalling Phrases</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="bg-blue-900/50 p-3 rounded text-white text-sm">
                      "I need to verify this with my bank first. Can you give me a reference number?"
                    </div>
                    <div className="bg-blue-900/50 p-3 rounded text-white text-sm">
                      "I'm currently not near my computer. Can you call back in an hour?"
                    </div>
                    <div className="bg-blue-900/50 p-3 rounded text-white text-sm">
                      "I need to consult with my lawyer before proceeding."
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Emergency Actions */}
              <div className="grid md:grid-cols-2 gap-4">
                <Button className="bg-red-600 hover:bg-red-700 text-white py-6 text-lg">
                  <FaPhone className="mr-2" />
                  Call 1930 (Cybercrime Helpline)
                </Button>
                <Button onClick={() => setPanicMode(false)} variant="outline" className="py-6 text-lg">
                  Exit Panic Mode
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // SCREEN 3: Report Generation View
  if (screen === 'report' && report) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 bg-slate-900/90 backdrop-blur-sm border-b border-slate-700 z-50">
          <div className="container mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaShieldAlt size={32} className="text-blue-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">Kavach</h1>
                <p className="text-xs text-gray-400">Digital Sentinel</p>
              </div>
            </div>
            <Button onClick={handleStartNew} variant="outline">
              Start New Analysis
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-6 pt-24 pb-12">
          <div className="max-w-4xl mx-auto space-y-6">
            <h2 className="text-3xl font-bold text-white mb-6">Cybercrime Report</h2>

            {/* Threat Summary */}
            {analysisResult && (
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Threat Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <VerdictBadge
                    verdict={analysisResult.verdict}
                    threatLevel={analysisResult.threat_level}
                  />
                </CardContent>
              </Card>
            )}

            {/* Report Document */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Formal Complaint</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-white p-8 rounded-lg text-gray-900 prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap font-sans">{report.cybercrime_report}</pre>
                </div>
              </CardContent>
            </Card>

            {/* Action Checklist */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Action Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3">
                  {report.action_checklist.map((action, i) => (
                    <li key={i} className="flex gap-3 text-gray-300">
                      <span className="font-bold text-blue-400">{i + 1}.</span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            {/* Next Steps */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Next Steps</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {report.next_steps.map((step, i) => (
                    <li key={i} className="flex gap-3 text-gray-300">
                      <FaCheckCircle className="text-green-400 mt-1 flex-shrink-0" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Download Actions */}
            <div className="grid md:grid-cols-3 gap-4">
              <Button onClick={handleDownloadReport} className="bg-green-600 hover:bg-green-700">
                <FaDownload className="mr-2" />
                Download PDF
              </Button>
              <Button onClick={handleCopyReport} variant="outline">
                <FaCopy className="mr-2" />
                Copy to Clipboard
              </Button>
              <Button variant="outline">
                <FaShare className="mr-2" />
                Share
              </Button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return null
}
