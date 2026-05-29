import { Component, ChangeDetectionStrategy, ViewChild, ElementRef, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VisionStore } from './vision.store';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-screen w-screen relative z-10 bg-spatial-900 text-white overflow-hidden">
      
      <!-- Background Grid -->
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PHBhdGggZD0iTTAgMGg0MHY0MEgwem0yMCAyMGMwIDUuNS00LjUgMTAtMTAgMTBTMCAyNS41IDAgMjAgNC41IDEw 1MCAxMHMxMCA0LjUgMTAgMTB6IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDIiLz48L3N2Zz4=')]"></div>
      
      <!-- High-Performance Canvas Overlay -->
      <canvas #heatmapCanvas class="absolute inset-0 w-full h-full z-20 pointer-events-none mix-blend-screen opacity-70"></canvas>

      <!-- Control Overlay -->
      <div class="absolute top-6 left-6 z-30 flex items-center gap-4">
        <a routerLink="/dashboard" class="glass-panel px-6 py-3 hover:bg-white/10 transition-colors text-xs font-mono uppercase tracking-widest flex items-center gap-2">
           <span class="text-accent-cyan">←</span> Return
        </a>
        <button (click)="toggleRecording()" class="glass-panel px-6 py-3 hover:bg-white/10 transition-colors text-xs font-mono uppercase tracking-widest flex items-center gap-3">
          <span class="w-3 h-3 rounded-full" [ngClass]="store.isRecordingHeatmap() ? 'bg-red-500 animate-pulse' : 'bg-gray-500'"></span>
          {{ store.isRecordingHeatmap() ? 'PAUSE RECORDING' : 'START RECORDING' }}
        </button>
        <button (click)="clear()" class="glass-panel px-6 py-3 hover:bg-white/10 transition-colors text-xs font-mono uppercase tracking-widest">
          RESET HEATMAP
        </button>
      </div>

      <!-- Stats Panel -->
      <div class="absolute top-6 right-6 z-30 glass-panel p-6 w-80 flex flex-col gap-6">
        <h2 class="text-lg font-bold text-white tracking-widest">GAZE ANALYTICS</h2>
        
        <div>
          <p class="text-xs text-gray-500 font-mono uppercase mb-1">Total Data Points</p>
          <p class="text-3xl font-light text-accent-cyan">{{ store.heatmapPoints().length | number }}</p>
        </div>

        <div>
          <p class="text-xs text-gray-500 font-mono uppercase mb-1">Average Dwell Time</p>
          <p class="text-3xl font-light text-accent-purple">1.4<span class="text-lg text-gray-400">s</span></p>
        </div>

        <div>
          <p class="text-xs text-gray-500 font-mono uppercase mb-1">Highest Attention Zone</p>
          <p class="text-lg font-medium text-white tracking-wide">Center Dashboard</p>
        </div>
      </div>

    </div>
  `
})
export class AnalyticsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('heatmapCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  
  store = inject(VisionStore);
  private ctx!: CanvasRenderingContext2D;
  private animationId = 0;

  ngAfterViewInit() {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    this.ctx = canvas.getContext('2d', { alpha: true })!;
    
    // Begin rendering loop
    this.renderHeatmap();
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.animationId);
    this.store.updateState({ isRecordingHeatmap: false }); // Auto-stop
  }

  toggleRecording() {
    this.store.updateState({ isRecordingHeatmap: !this.store.isRecordingHeatmap() });
  }

  clear() {
    this.store.updateState({ heatmapPoints: [] });
    this.ctx.clearRect(0, 0, this.canvasRef.nativeElement.width, this.canvasRef.nativeElement.height);
  }

  private renderHeatmap = () => {
    const points = this.store.heatmapPoints();
    
    // High-performance canvas drawing using radial gradients
    if (points.length > 0 && this.store.isRecordingHeatmap()) {
      this.ctx.clearRect(0, 0, this.canvasRef.nativeElement.width, this.canvasRef.nativeElement.height);
      
      points.forEach(point => {
        const radius = 60;
        const x = point.x;
        const y = point.y;

        const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
        // The visual representation: Intense center (Red) fading to cool outer edges (Cyan/Transparent)
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.05)'); // Red
        gradient.addColorStop(0.5, 'rgba(234, 179, 8, 0.02)'); // Yellow
        gradient.addColorStop(1, 'rgba(6, 182, 212, 0)'); // Cyan
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      });
    }

    this.animationId = requestAnimationFrame(this.renderHeatmap);
  }
}