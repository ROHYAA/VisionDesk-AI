import { Injectable, inject } from '@angular/core';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import { VisionStore } from './vision.store';

@Injectable({
  providedIn: 'root'
})
export class EyeTrackingService {
  private store = inject(VisionStore);
  private faceLandmarker!: FaceLandmarker;
  private lastVideoTime = -1;
  private focusTimer: any;
  private currentFocusElement: HTMLElement | null = null;
  private smoothedX = -1;
  private smoothedY = -1;
  private missCount = 0;
  
  constructor() {
    // Load saved calibration profile
    const savedCalibration = localStorage.getItem('visiondesk_calibration');
    if (savedCalibration) {
      this.store.updateState({ calibration: JSON.parse(savedCalibration) });
    }
  }

  async initialize(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    
    this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        delegate: "GPU"
      },
      outputFaceBlendshapes: true,
      runningMode: "VIDEO",
      numFaces: 1
    });
  }

  detect(videoElement: HTMLVideoElement, timestamp: number) {
    if (!this.faceLandmarker) return;

    if (timestamp !== this.lastVideoTime) {
      const result = this.faceLandmarker.detectForVideo(videoElement, timestamp);
      this.lastVideoTime = timestamp;

      if (result.faceLandmarks.length > 0) {
        this.store.updateState({ isPresent: true });
        this.processEyeGaze(result.faceLandmarks[0]);
      } else {
        this.store.updateState({ isPresent: false, focusedCardId: null, focusProgress: 0 });
        this.currentFocusElement = null;
        this.smoothedX = -1;
        this.smoothedY = -1;
        clearInterval(this.focusTimer);
      }
    }
  }

  private processEyeGaze(landmarks: any[]) {
    // Map landmarks 468 (Iris) to screen coordinates
    const rawX = landmarks[468].x;
    const rawY = landmarks[468].y;
    
    // Apply Exponential Moving Average (EMA) for jitter smoothing
    if (this.smoothedX === -1) {
      this.smoothedX = rawX;
      this.smoothedY = rawY;
    } else {
      const alpha = 0.12; // Smoothing factor for natural, fluid movement
      this.smoothedX = this.smoothedX * (1 - alpha) + rawX * alpha;
      this.smoothedY = this.smoothedY * (1 - alpha) + rawY * alpha;
    }

    const cal = this.store.calibration();
    
    // Invert X (mirrored feed), apply calibration, and map to screen
    const screenX = (((1 - this.smoothedX) * cal.scaleX) + cal.offsetX) * window.innerWidth;
    const screenY = ((this.smoothedY * cal.scaleY) + cal.offsetY) * window.innerHeight;
    
    // Record Heatmap Data
    if (this.store.isRecordingHeatmap()) {
       const points = this.store.heatmapPoints();
       if (points.length < 5000) this.store.updateState({ heatmapPoints: [...points, { x: screenX, y: screenY }] });
    }

    // If hand is currently controlling the cursor, yield cursor control to the hand
    if (this.store.isHandPresent()) {
       return; 
    }

    // Dynamic Hit Testing (Ignores the pointer-events-none cursor)
    const targetElement = (screenX >= 0 && screenX <= window.innerWidth && screenY >= 0 && screenY <= window.innerHeight) 
      ? document.elementFromPoint(screenX, screenY) as HTMLElement | null
      : null;

    const clickableElement = targetElement?.closest('a, button, input, [routerLink]') as HTMLElement | null;
    
    const focusedId = clickableElement ? (clickableElement.id || 'interactive-element') : null;
    this.store.updateState({ cursorX: screenX, cursorY: screenY, focusedCardId: focusedId });

    // 1.5 Second Focus Timer Logic with Jitter Tolerance
    if (clickableElement) {
      this.missCount = 0; // Reset miss count on successful hit
      
      if (clickableElement !== this.currentFocusElement) {
        this.currentFocusElement = clickableElement;
        this.store.updateState({ focusProgress: 0 });
        clearInterval(this.focusTimer);
        
        this.focusTimer = setInterval(() => {
          let progress = this.store.focusProgress() + 10;
          if (progress >= 100) {
            clearInterval(this.focusTimer);
            this.currentFocusElement?.click(); // Auto-Click
            this.store.updateState({ focusProgress: 0 });
            this.currentFocusElement = null; // Reset to allow clicking again later
          }
          else { this.store.updateState({ focusProgress: progress }); }
        }, 150);
      }
    } else {
      // Tolerate a few frames of missing the element due to eye micro-saccades
      this.missCount++;
      if (this.missCount > 15) { // About 250ms tolerance at 60fps
        this.currentFocusElement = null;
        this.store.updateState({ focusProgress: 0 });
        clearInterval(this.focusTimer);
      }
    }
  }
}