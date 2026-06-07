'use client'

import { useRef, useEffect, useState } from 'react'
import {
  initializeFaceDetection,
  captureFromWebcam,
  processFaceForAttendance,
} from '@/lib/utils/faceRecognition'
import toast from 'react-hot-toast'

interface FaceRecognitionProps {
  courseId: string
  sessionId: string
  courseStudents: any[]
  onAttendanceMarked: (studentId: string, confidence: number) => void
}

export default function FaceRecognitionComponent({
  courseId,
  sessionId,
  courseStudents,
  onAttendanceMarked,
}: FaceRecognitionProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [lastDetection, setLastDetection] = useState<{
    studentName: string
    confidence: number
    time: string
  } | null>(null)
  const [detectionHistory, setDetectionHistory] = useState<any[]>([])

  useEffect(() => {
    const init = async () => {
      try {
        const initialized = await initializeFaceDetection()
        setIsInitialized(initialized)
        if (!initialized) {
          toast.error('Failed to initialize face detection')
        }
      } catch (error) {
        console.error('Error initializing face detection:', error)
        toast.error('Error initializing face detection')
      }
    }

    init()
  }, [])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsCameraActive(true)
      }
    } catch (error) {
      console.error('Error accessing camera:', error)
      toast.error('Could not access camera. Please check permissions.')
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach((track) => track.stop())
      setIsCameraActive(false)
    }
  }

  const captureAndProcess = async () => {
    if (!videoRef.current || !isInitialized) {
      toast.error('Camera not ready')
      return
    }

    setIsProcessing(true)

    try {
      // Capture image from video
      const imageData = await captureFromWebcam(videoRef.current)

      if (!imageData) {
        toast.error('Failed to capture image')
        return
      }

      // Process face for attendance
      const result = await processFaceForAttendance(imageData, courseStudents)

      if (result.success && result.matchedStudent) {
        const matched = result.matchedStudent

        // Update last detection
        setLastDetection({
          studentName: matched.name,
          confidence: parseFloat((matched.confidence * 100).toFixed(2)),
          time: new Date().toLocaleTimeString(),
        })

        // Add to history
        setDetectionHistory((prev) => [
          {
            studentId: matched.studentId,
            studentName: matched.name,
            confidence: matched.confidence,
            timestamp: new Date(),
          },
          ...prev,
        ])

        // Call callback to mark attendance
        onAttendanceMarked(matched.studentId, matched.confidence)

        toast.success(
          `Attendance marked for ${matched.name} (${(matched.confidence * 100).toFixed(2)}% confidence)`
        )
      } else {
        toast.error(result.error || 'Could not recognize face')
      }
    } catch (error) {
      console.error('Error processing face:', error)
      toast.error('Error processing face')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Face Recognition Attendance</h3>

        <div className="space-y-4">
          {/* Video Stream */}
          <div className="bg-black rounded-lg overflow-hidden aspect-video">
            {isCameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-800">
                <p className="text-gray-400 text-center">
                  {isInitialized ? 'Camera not active' : 'Face detection not ready'}
                </p>
              </div>
            )}
          </div>

          {/* Canvas for image capture (hidden) */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Controls */}
          <div className="flex gap-3">
            {!isCameraActive ? (
              <button
                onClick={startCamera}
                disabled={!isInitialized}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition"
              >
                Start Camera
              </button>
            ) : (
              <>
                <button
                  onClick={captureAndProcess}
                  disabled={isProcessing}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition"
                >
                  {isProcessing ? 'Processing...' : 'Capture & Mark Attendance'}
                </button>
                <button
                  onClick={stopCamera}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                >
                  Stop Camera
                </button>
              </>
            )}
          </div>

          {/* Last Detection */}
          {lastDetection && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Last Detection</p>
              <p className="text-lg font-semibold text-green-900">{lastDetection.studentName}</p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-gray-600">Confidence: {lastDetection.confidence}%</span>
                <span className="text-sm text-gray-600">{lastDetection.time}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detection History */}
      {detectionHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Detection History</h4>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {detectionHistory.map((detection, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium text-gray-900">{detection.studentName}</p>
                  <p className="text-xs text-gray-600">
                    {new Date(detection.timestamp).toLocaleTimeString()}
                  </p>
                </div>
                <span className="text-sm font-semibold text-indigo-600">
                  {(detection.confidence * 100).toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
