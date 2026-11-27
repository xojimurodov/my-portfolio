// Camera and MediaPipe access. This module is only imported after the visitor
// presses "Start Game". Frames are processed on-device and never sent anywhere.
import type { HandLandmarker, NormalizedLandmark } from '@mediapipe/tasks-vision'

const WASM_PATH = `${import.meta.env.BASE_URL}mediapipe/wasm`
// Google's official model. To self-host it, put the file in public/ and set
// VITE_HAND_MODEL_URL=/hand_landmarker.task in .env.local.
const MODEL_URL =
  (import.meta.env.VITE_HAND_MODEL_URL as string | undefined) ||
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export type CameraProblem = 'denied' | 'missing' | 'busy' | 'unsupported' | 'tracker' | 'disconnected'

export class CameraError extends Error {
  readonly kind: CameraProblem
  constructor(kind: CameraProblem) {
    super(kind)
    this.kind = kind
  }
}

export async function openCamera(): Promise<MediaStream> {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported')
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
    })
  } catch (error) {
    const name = (error as DOMException).name
    if (name === 'NotAllowedError' || name === 'SecurityError') throw new CameraError('denied')
    if (name === 'NotFoundError' || name === 'OverconstrainedError') throw new CameraError('missing')
    throw new CameraError('busy')
  }
}

export const stopStream = (stream: MediaStream | null) => stream?.getTracks().forEach((t) => t.stop())

export async function createTracker(): Promise<HandLandmarker> {
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
  const files = await FilesetResolver.forVisionTasks(WASM_PATH)
  const create = (delegate: 'GPU' | 'CPU') =>
    HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      runningMode: 'VIDEO',
      numHands: 1,
      minHandDetectionConfidence: 0.55,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    })
  try {
    return await create('GPU')
  } catch {
    return await create('CPU')
  }
}

const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
]
export const INDEX_TIP = 8

export function drawHand(ctx: CanvasRenderingContext2D, hand: NormalizedLandmark[] | undefined) {
  const { width, height } = ctx.canvas
  ctx.clearRect(0, 0, width, height)
  if (!hand) return
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (const [a, b] of BONES) {
    ctx.moveTo(hand[a].x * width, hand[a].y * height)
    ctx.lineTo(hand[b].x * width, hand[b].y * height)
  }
  ctx.stroke()
  hand.forEach((p, i) => {
    ctx.fillStyle = i === INDEX_TIP ? '#1685f8' : '#fff'
    ctx.beginPath()
    ctx.arc(p.x * width, p.y * height, i === INDEX_TIP ? 7 : 2.8, 0, Math.PI * 2)
    ctx.fill()
  })
}
