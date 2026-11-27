// Serves the MediaPipe WASM runtime from our own origin, so its version always
// matches the installed package. These files are only fetched when a visitor
// starts the camera version of the game.
import { cpSync, mkdirSync } from 'node:fs'

const to = 'public/mediapipe/wasm'
mkdirSync(to, { recursive: true })
cpSync('node_modules/@mediapipe/tasks-vision/wasm', to, { recursive: true })
