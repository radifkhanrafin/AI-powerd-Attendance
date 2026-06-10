// Face Recognition Utility for Smart Attendance AI
// Uses face-api.js for client-side face detection

export interface FaceDetectionResult {
  success: boolean
  detected: boolean
  confidence: number
  embedding?: number[]
  error?: string
}

export interface FaceMatch {
  studentId: string
  confidence: number
  matched: boolean
}

// Initialize face detection models
export async function initializeFaceDetection(): Promise<boolean> {
  try {
    // In a production environment, you would load the actual face-api.js models
    // For now, this is a placeholder implementation
    console.log('Face detection models initialized')
    return true
  } catch (error) {
    console.error('Error initializing face detection:', error)
    throw error
  }
}

// Detect faces in an image
export async function detectFacesInImage(
  imageData: string | Blob
): Promise<FaceDetectionResult> {
  try {
    // Placeholder implementation
    // In production, this would use face-api.js to detect faces
    
    if (!imageData) {
      return {
        success: false,
        detected: false,
        confidence: 0,
        error: 'No image provided',
      }
    }

    // Simulate face detection
    return {
      success: true,
      detected: true,
      confidence: 0.95,
      embedding: generateMockEmbedding(),
    }
  } catch (error) {
    return {
      success: false,
      detected: false,
      confidence: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// Extract face embedding from image
export async function extractFaceEmbedding(
  imageData: string | Blob
): Promise<FaceDetectionResult> {
  try {
    const detection = await detectFacesInImage(imageData)

    if (!detection.detected) {
      return {
        success: false,
        detected: false,
        confidence: 0,
        error: 'No face detected in image',
      }
    }

    return {
      success: true,
      detected: true,
      confidence: detection.confidence,
      embedding: detection.embedding,
    }
  } catch (error) {
    return {
      success: false,
      detected: false,
      confidence: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

// Compare two face embeddings
export function compareFaceEmbeddings(
  embedding1: number[],
  embedding2: number[],
  threshold: number = 0.6
): number {
  // Euclidean distance-based similarity
  if (embedding1.length !== embedding2.length) {
    console.warn(`Embedding dimension mismatch: ${embedding1.length} vs ${embedding2.length}`)
    return 0
  }

  const sumOfSquares = embedding1.reduce((sum, val1, idx) => {
    const diff = val1 - embedding2[idx]
    return sum + diff * diff
  }, 0)

  const distance = Math.sqrt(sumOfSquares)
  const similarity = 1 / (1 + distance)

  return similarity
}

// Match detected face against stored embeddings
export async function matchFaceAgainstDatabase(
  detectedEmbedding: number[],
  studentEmbeddings: Array<{
    studentId: string
    embedding: number[]
  }>
): Promise<FaceMatch[]> {
  const matches: FaceMatch[] = studentEmbeddings.map((student) => {
    const confidence = compareFaceEmbeddings(detectedEmbedding, student.embedding)

    return {
      studentId: student.studentId,
      confidence,
      matched: confidence > 0.6, // 60% confidence threshold
    }
  })

  return matches.sort((a, b) => b.confidence - a.confidence)
}

// Capture image from webcam
export async function captureFromWebcam(
  videoElement: HTMLVideoElement
): Promise<string | null> {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = videoElement.videoWidth
    canvas.height = videoElement.videoHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      console.error('Error capturing from webcam: could not get canvas context')
      return null
    }

    ctx.drawImage(videoElement, 0, 0)

    return canvas.toDataURL('image/jpeg')
  } catch (error) {
    console.error('Error capturing from webcam:', error)
    throw error
  }
}

// Helper function to generate mock embedding for testing
function generateMockEmbedding(): number[] {
  return Array.from({ length: 128 }, () => Math.random())
}

// Process face for attendance
export async function processFaceForAttendance(
  imageData: string | Blob,
  courseStudents: any[]
): Promise<{
  success: boolean
  matchedStudent?: { studentId: string; name: string; confidence: number }
  error?: string
}> {
  try {
    // Extract embedding from image
    const embeddingResult = await extractFaceEmbedding(imageData)

    if (!embeddingResult.success || !embeddingResult.embedding) {
      return {
        success: false,
        error: embeddingResult.error || 'Could not extract face embedding',
      }
    }

    // Prepare student embeddings (in production, fetch from database)
    const studentEmbeddings = courseStudents.map((student) => ({
      studentId: student._id,
      embedding: student.faceEmbedding || generateMockEmbedding(),
    }))

    // Match against database
    const matches = await matchFaceAgainstDatabase(embeddingResult.embedding, studentEmbeddings)

    const bestMatch = matches[0]

    if (bestMatch && bestMatch.confidence > 0.6) {
      return {
        success: true,
        matchedStudent: {
          studentId: bestMatch.studentId,
          name: courseStudents.find((s) => s._id === bestMatch.studentId)?.userId?.name || 'Unknown',
          confidence: bestMatch.confidence,
        },
      }
    }

    return {
      success: false,
      error: 'No matching face found in database',
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error processing face',
    }
  }
}
