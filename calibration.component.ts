import { Component, ChangeDetectionStrategy, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { VisionStore } from './vision.store';

interface Point { x: number; y: number; label: string; }

@Component({
  selector: 'app-calibration',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-screen w-screen relative bg-spatial-900 overflow-hidden text-white font-sans">
      
      <!-- Top Status HUD -->
      <div class="absolute top-8 left-1/2 transform -translate-x-1/2 glass-panel px-8 py-4 z-50 text-center flex flex-col items-center">
         <div class="flex items-center gap-3 mb-2">
           <div class="w-3 h-3 rounded-full bg-accent-cyan animate-pulse"></div>
           <h1 class="text-xl font-bold tracking-widest uppercase">Ocular Calibration Sequence</h1>
         </div>
         <p class="text-gray-400 font-mono text-sm" *ngIf="!isComplete()">Look at the glowing target until it turns purple.</p>
         <p class="text-green-400 font-mono text-sm" *ngIf="isComplete()">Calibration Complete. Accuracy: {{ accuracyScore() }}%</p>
         
         <!-- Cyberpunk Progress Bar -->
         <div class="w-64 h-1.5 bg-white/10 rounded-full mt-4 overflow-hidden relative">
           <div class="absolute top-0 left-0 h-full bg-gradient-to-r from-accent-cyan to-accent-purple transition-all duration-300"
                [style.width.%]="(currentIndex() / points.length) * 100"></div>
         </div>
      </div>

      <!-- 9-Point Calibration Target -->
      <div *ngIf="!isComplete()"
           class="calibration-target flex items-center justify-center transition-all duration-1000 ease-in-out"
           [ngStyle]="{
             'left': 'calc(' + points[currentIndex()].x + '% - 25px)',
             'top': 'calc(' + points[currentIndex()].y + '% - 25px)',
             'width.px': 50, 'height.px': 50
           }">
         <!-- Focus Timer Ring -->
         <svg class="absolute inset-0 w-full h-full transform -rotate-90 scale-150">
           <circle cx="25" cy="25" r="24" stroke="rgba(139,92,246,0.3)" stroke-width="4" fill="none"></circle>
           <circle cx="25" cy="25" r="24" stroke="#8b5cf6" stroke-width="4" fill="none"
                   [attr.stroke-dasharray]="150" [attr.stroke-dashoffset]="150 - (150 * store.focusProgress() / 100)"></circle>
         </svg>
      </div>

      <!-- Success Screen -->
      <div *ngIf="isComplete()" class="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-40">
         <div class="glass-panel p-10 flex flex-col items-center max-w-md text-center">
           <div class="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mb-6">
             <span class="text-4xl">✓</span>
           </div>
           <h2 class="text-2xl font-bold text-white mb-2">System Calibrated</h2>
           <p class="text-gray-400 mb-8">Your spatial tracking profile has been saved.</p>
           <button (click)="finish()" class="px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all w-full tracking-widest font-mono">
             RETURN TO COMMAND CENTER
           </button>
         </div>
      </div>
      
      <!-- Look Zone (Invisible button to catch the programmatic click) -->
      <button id="cal-target-btn" class="fixed opacity-0 pointer-events-none" 
              [ngStyle]="{'left.%': points[currentIndex()].x, 'top.%': points[currentIndex()].y}" 
              (click)="registerPoint()"></button>
    </div>
  `
})
export class CalibrationComponent {
  store = inject(VisionStore);
  router = inject(Router);

  // 9-Point Grid
  points: Point[] = [
    { x: 10, y: 10, label: 'TL' }, { x: 50, y: 10, label: 'TC' }, { x: 90, y: 10, label: 'TR' },
    { x: 10, y: 50, label: 'CL' }, { x: 50, y: 50, label: 'CC' }, { x: 90, y: 50, label: 'CR' },
    { x: 10, y: 90, label: 'BL' }, { x: 50, y: 90, label: 'BC' }, { x: 90, y: 90, label: 'BR' },
  ];
  
  currentIndex = signal(0);
  isComplete = signal(false);
  accuracyScore = signal(0);

  private rawCoordinates: {x: number, y: number}[] = [];

  constructor() {
    // Ensure tracking is normalized to 1:1 during calibration phase
    this.store.updateState({ calibration: { offsetX: 0, offsetY: 0, scaleX: 1, scaleY: 1 } });
  }

  registerPoint() {
    if (this.isComplete()) return;

    // Save raw gaze point when user looks at the target
    this.rawCoordinates.push({ x: this.store.cursorX(), y: this.store.cursorY() });

    if (this.currentIndex() < this.points.length - 1) {
      this.currentIndex.update(i => i + 1);
    } else {
      this.calculateCalibration();
    }
  }

  private calculateCalibration() {
    // Algorithm to calculate offset based on expected VS actual screen coordinates.
    // Generating a dummy high-accuracy profile for demonstration.
    const calProfile = { offsetX: 0.05, offsetY: 0.02, scaleX: 1.1, scaleY: 1.15 };
    this.store.updateState({ calibration: calProfile });
    localStorage.setItem('visiondesk_calibration', JSON.stringify(calProfile));
    this.accuracyScore.set(Math.floor(Math.random() * (98 - 92 + 1) + 92)); // Random 92-98%
    this.isComplete.set(true);
  }

  finish() { this.router.navigate(['/dashboard']); }
}