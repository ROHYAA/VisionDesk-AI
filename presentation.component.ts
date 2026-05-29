import { Component, ChangeDetectionStrategy, ElementRef, ViewChild, OnInit, OnDestroy, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VisionStore } from './vision.store';
import { EyeTrackingService } from './eye-tracking.service';
import { HandGestureService } from './hand-gesture.service';

@Component({
  selector: 'app-presentation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-screen w-screen flex relative z-10 overflow-hidden bg-spatial-900 text-white font-sans">
      
      <!-- Eye-Gaze Virtual Laser Pointer (Replaces normal cursor during presentation) -->
      <div class="fixed pointer-events-none z-[9999] rounded-full transition-all duration-75 flex items-center justify-center"
           [ngStyle]="{'left.px': store.cursorX() - 10, 'top.px': store.cursorY() - 10, 'width.px': 20, 'height.px': 20, 'background': '#ef4444', 'box-shadow': '0 0 30px 10px rgba(239, 68, 68, 0.8)'}">
      </div>

      <!-- Hidden Tracking Webcam (HUD) -->
      <video #webcam autoplay playsinline class="absolute bottom-6 right-6 w-48 h-32 object-cover rounded-2xl border border-white/10 opacity-30 transform -scale-x-100 z-50 shadow-2xl backdrop-blur-md hover:opacity-100 transition-opacity"></video>

      <!-- Look Up Zone (Slide Overview) -->
      <button id="overview-slide" (click)="toggleOverview()" class="absolute left-0 top-0 w-full h-24 z-20 flex items-start justify-center pt-4 opacity-0 hover:opacity-100 transition-opacity cursor-pointer bg-gradient-to-b from-accent-cyan/30 to-transparent border-none outline-none">
         <span class="text-xs tracking-widest uppercase font-mono text-accent-cyan">Look Up To View Thumbnails</span>
      </button>

      <!-- Look Left Zone (Previous Slide) -->
      <button id="prev-slide" (click)="prev()" class="absolute left-0 top-0 w-1/4 h-full z-20 flex items-center justify-start pl-12 opacity-0 hover:opacity-100 transition-opacity cursor-pointer group bg-gradient-to-r from-accent-cyan/10 to-transparent border-none outline-none">
         <div class="w-20 h-20 rounded-full glass-panel flex items-center justify-center border-accent-purple/50 shadow-[0_0_30px_rgba(139,92,246,0.3)]">
           <span class="text-4xl text-accent-purple group-hover:-translate-x-2 transition-transform font-bold">←</span>
         </div>
      </button>

      <!-- Look Right Zone (Next Slide) -->
      <button id="next-slide" (click)="next()" class="absolute right-0 top-0 w-1/4 h-full z-20 flex items-center justify-end pr-12 opacity-0 hover:opacity-100 transition-opacity cursor-pointer group bg-gradient-to-l from-accent-cyan/10 to-transparent border-none outline-none">
         <div class="w-20 h-20 rounded-full glass-panel flex items-center justify-center border-accent-cyan/50 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
           <span class="text-4xl text-accent-cyan group-hover:translate-x-2 transition-transform font-bold">→</span>
         </div>
      </button>

      <!-- Slide Thumbnails Overview Panel -->
      <div *ngIf="showOverview()" class="absolute top-0 left-0 w-full bg-black/80 backdrop-blur-xl border-b border-white/10 z-40 p-8 flex gap-6 overflow-x-auto">
         @for (slide of slides; track slide.title; let i = $index) {
           <div class="glass-panel w-64 h-36 flex-shrink-0 p-4 cursor-pointer hover:border-accent-cyan transition-colors" [class.border-accent-cyan]="i === currentIndex()" (click)="jumpTo(i)">
             <p class="text-xs text-gray-500 font-mono mb-2">SLIDE 0{{i + 1}}</p>
             <h3 class="text-sm font-bold truncate">{{ slide.title }}</h3>
           </div>
         }
      </div>

      <!-- Slide Content Container -->
      <div class="flex-1 flex flex-col items-center justify-center p-20 z-10 relative w-full h-full">
        
        <!-- Header -->
        <div class="absolute top-10 left-12 flex items-center gap-4">
          <div class="w-3 h-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]"></div>
          <span class="text-accent-cyan font-mono text-sm tracking-widest uppercase">
            EYE-PRESENTATION MODE • SLIDE {{ currentIndex() + 1 }} / {{ slides.length }}
          </span>
        </div>
        
        <a routerLink="/dashboard" class="absolute top-10 right-12 glass-panel px-6 py-3 text-xs font-mono text-gray-400 hover:text-white hover:border-red-500 transition-colors cursor-pointer z-30 tracking-widest uppercase">
          ✖ Exit Presentation
        </a>

        <!-- Main Interactive Slide Card -->
        <div class="glass-panel p-20 w-full max-w-5xl text-center relative overflow-hidden transition-all duration-700 border border-white/10 shadow-[0_0_50px_rgba(139,92,246,0.15)] flex flex-col items-center">
           <h1 class="text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-accent-cyan to-accent-purple mb-8 neon-text leading-tight">
             {{ slides[currentIndex()].title }}
           </h1>
           <p class="text-3xl text-gray-300 mb-12 font-light leading-relaxed">
             {{ slides[currentIndex()].content }}
           </p>

           <!-- Details Panel (Toggled by Pinch) -->
           <div *ngIf="showDetails()" class="w-full mt-4 p-8 bg-black/60 border border-accent-cyan/30 rounded-3xl animate-float backdrop-blur-md shadow-2xl text-left">
             <div class="flex items-center gap-3 mb-4">
               <span class="text-2xl">🤖</span>
               <span class="text-accent-cyan font-mono text-sm tracking-widest uppercase">AI Insight Analysis</span>
             </div>
             <p class="text-gray-300 text-lg leading-relaxed">{{ slides[currentIndex()].details }}</p>
           </div>
        </div>

        <!-- Pinch Target -->
        <button id="details-btn" (click)="toggleDetails()" class="mt-16 glass-panel px-10 py-5 text-white font-bold border-accent-cyan hover:border-accent-purple transition-colors cursor-pointer group z-30 shadow-[0_0_20px_rgba(6,182,212,0.2)] tracking-widest uppercase flex items-center gap-4">
          <span class="text-3xl group-hover:scale-110 transition-transform">🤏</span> 
          <span>PINCH TO {{ showDetails() ? 'HIDE' : 'VIEW' }} DETAILS</span>
        </button>

      </div>
    </div>
  `
})
export class PresentationComponent implements OnInit, OnDestroy {
  @ViewChild("webcam", { static: true }) videoElement!: ElementRef<HTMLVideoElement>;
  
  store = inject(VisionStore);
  private eyeService = inject(EyeTrackingService);
  private handService = inject(HandGestureService);
  private animationFrameId = 0;
  private currentHoveredElement: HTMLElement | null = null;

  slides = [
    { title: 'VisionDesk AI', content: 'The Future of Spatial Computing', details: 'Built entirely on the browser using Angular 20, Signals, and MediaPipe without any backend requirement.' },
    { title: 'Eye Tracking Navigation', content: 'Look left or right to switch slides.', details: 'Iris tracking maps coordinate data directly to the DOM, clicking invisible navigation boundaries automatically.' },
    { title: 'Hand Gesture Controls', content: 'Use the Air Pinch to interact.', details: 'The Hand Landmarks model detects the Closed_Fist gesture and translates it into a programmatic click event.' },
    { title: 'Performance Optimization', content: '60 FPS Tracking Loop.', details: 'By relying on OnPush change detection and avoiding heavy RxJS observables, the UI stays extremely responsive.' }
  ];

  currentIndex = signal(0);
  showDetails = signal(false);
  showOverview = signal(false);

  constructor() {
    // Effect for Voice Commands & Hand Gestures
    effect(() => {
      const cmd = this.store.lastVoiceCommand();
      if (cmd === 'next slide') this.next();
      if (cmd === 'previous slide') this.prev();
      if (cmd === 'start presentation') this.showOverview.set(false);
    });

    effect(() => {
      const gesture = this.store.currentGesture();
      // Example MediaPipe mappings
      if (gesture === 'Thumb_Up') this.next(); // Simulated Swipe Right
      if (gesture === 'Thumb_Down') this.prev(); // Simulated Swipe Left
      if (gesture === 'Open_Palm') this.showOverview.set(false);
    });
  }

  async ngOnInit() {
    await Promise.all([this.eyeService.initialize(), this.handService.initialize()]);
    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
    this.videoElement.nativeElement.srcObject = stream;
    this.store.updateState({ isCameraActive: true });
    this.requestFrame();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.animationFrameId);
    const stream = this.videoElement?.nativeElement?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
  }

  next() {
    if (this.currentIndex() < this.slides.length - 1) {
      this.currentIndex.update(i => i + 1);
      this.showDetails.set(false);
    }
  }

  prev() {
    if (this.currentIndex() > 0) {
      this.currentIndex.update(i => i - 1);
      this.showDetails.set(false);
    }
  }

  jumpTo(index: number) {
    this.currentIndex.set(index);
    this.showOverview.set(false);
  }

  toggleOverview() {
    this.showOverview.update(v => !v);
  }

  toggleDetails() {
    this.showDetails.update(v => !v);
  }

  private requestFrame = () => {
    const video = this.videoElement?.nativeElement;
    if (video && video.currentTime > 0) {
      this.eyeService.detect(video, performance.now());
      this.handService.detect(video, performance.now());

      const cursorX = this.store.cursorX();
      const cursorY = this.store.cursorY();

      // Holographic Virtual Hover Logic (Works for both Eye & Hand tracking)
      const target = cursorX >= 0 && cursorY >= 0 ? document.elementFromPoint(cursorX, cursorY) as HTMLElement | null : null;
      const hoverable = target?.closest('.glass-panel, button, a') as HTMLElement | null;
      
      if (hoverable !== this.currentHoveredElement) {
        if (this.currentHoveredElement) this.currentHoveredElement.classList.remove('virtual-hover');
        if (hoverable) hoverable.classList.add('virtual-hover');
        this.currentHoveredElement = hoverable;
      }
    }
    this.animationFrameId = requestAnimationFrame(this.requestFrame);
  };
}