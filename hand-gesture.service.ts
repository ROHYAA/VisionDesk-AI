import { Injectable, inject } from '@angular/core';
import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';
import { VisionStore } from './vision.store';

@Injectable({
  providedIn: 'root'
})
export class HandGestureService {
  private store = inject(VisionStore);
  private gestureRecognizer!: GestureRecognizer;
  private lastVideoTime = -1;
  private lastGesture: string | null = null;
  private smoothedX = -1;
  private smoothedY = -1;

  async initialize(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    
    this.gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO"
    });
  }

  detect(videoElement: HTMLVideoElement, timestamp: number) {
    if (!this.gestureRecognizer) return;

    if (timestamp !== this.lastVideoTime) {
      const result = this.gestureRecognizer.recognizeForVideo(videoElement, timestamp);
      this.lastVideoTime = timestamp;

      if (result.gestures.length > 0) {
        this.store.updateState({ isHandPresent: true });
        
        const categoryName = result.gestures[0][0].categoryName;
        const score = result.gestures[0][0].score;
        
        if (score > 0.6) {
          // Smooth Hand Cursor (Tip of Index Finger)
          const indexFinger = result.landmarks[0][8]; 
          const rawX = indexFinger.x;
          const rawY = indexFinger.y;

          if (this.smoothedX === -1) {
            this.smoothedX = rawX;
            this.smoothedY = rawY;
          } else {
            const alpha = 0.2; // Smooth filter
            this.smoothedX = this.smoothedX * (1 - alpha) + rawX * alpha;
            this.smoothedY = this.smoothedY * (1 - alpha) + rawY * alpha;
          }

          const cursorX = (1 - this.smoothedX) * window.innerWidth;
          const cursorY = this.smoothedY * window.innerHeight;

          this.store.updateState({ 
            currentGesture: categoryName,
            gestureConfidence: Math.round(score * 100),
            cursorX: cursorX,
            cursorY: cursorY
          });

          // Air Pinch / Fist Click Simulation
          if (categoryName === 'Closed_Fist' && this.lastGesture !== 'Closed_Fist') {
             const targetElement = document.elementFromPoint(cursorX, cursorY) as HTMLElement | null;
             const clickable = targetElement?.closest('a, button, input, [routerLink]') as HTMLElement | null;
             
             if (clickable) { clickable.click(); } 
             else { targetElement?.click(); }
          }
          this.lastGesture = categoryName;
        } else {
          this.lastGesture = null;
        }
      } else {
        this.store.updateState({ isHandPresent: false });
        this.smoothedX = -1;
        this.smoothedY = -1;
      }
    }
  }
}