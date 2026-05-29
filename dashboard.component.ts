import { Component, ElementRef, ViewChild, OnInit, inject, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';
import { VisionStore } from './vision.store';
import { EyeTrackingService } from './eye-tracking.service';
import { HandGestureService } from './hand-gesture.service';
import { VoiceControlService } from './voice-control.service';

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [CommonModule, RouterModule, NgApexchartsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-screen w-screen flex relative z-10 overflow-hidden text-sm">
      <!-- Holographic AI Virtual Cursor & Focus Timer -->
      <div
        class="fixed pointer-events-none z-[9999] rounded-full mix-blend-screen transition-all duration-75 ease-out flex items-center justify-center"
        [ngStyle]="{
          'left.px': store.cursorX() - 15,
          'top.px': store.cursorY() - 15,
          'width.px': 30,
          'height.px': 30,
          background:
            'radial-gradient(circle, rgba(6,182,212,0.8) 0%, rgba(139,92,246,0.4) 100%)',
          'box-shadow': '0 0 20px rgba(6,182,212,0.6)',
        }"
      >
        <svg
          *ngIf="store.focusProgress() > 0"
          class="absolute inset-0 w-full h-full transform -rotate-90"
        >
          <circle
            cx="15"
            cy="15"
            r="14"
            stroke="rgba(255,255,255,0.2)"
            stroke-width="2"
            fill="none"
          ></circle>
          <circle
            cx="15"
            cy="15"
            r="14"
            stroke="#06b6d4"
            stroke-width="2"
            fill="none"
            [attr.stroke-dasharray]="88"
            [attr.stroke-dashoffset]="88 - (88 * store.focusProgress()) / 100"
          ></circle>
        </svg>
      </div>

      <!-- Left Sidebar Navigation -->
      <aside
        class="w-20 lg:w-64 glass-panel m-4 flex flex-col justify-between py-6 transition-all duration-300 z-50 shadow-2xl border-r border-white/5"
      >
        <div class="flex flex-col items-center lg:items-start lg:px-6">
          <div
            class="flex items-center gap-3 mb-10 cursor-pointer group"
            id="dashboard-nav"
          >
            <div
              class="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.5)] group-hover:shadow-[0_0_25px_rgba(6,182,212,0.8)] transition-all"
            >
              <span class="text-white font-bold text-xl">V</span>
            </div>
            <h1
              class="hidden lg:block text-xl font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400"
            >
              VISION<span class="text-accent-cyan">AI</span>
            </h1>
          </div>

          <nav class="w-full space-y-2">
            @for (item of navItems; track item.name) {
              <a
                [routerLink]="item.route"
                class="flex items-center gap-4 w-full p-3 rounded-2xl hover:bg-white/5 hover:border-accent-cyan/30 border border-transparent transition-all duration-300 group relative cursor-pointer"
                [id]="item.name.toLowerCase() + '-nav'"
                [ngClass]="
                  item.active
                    ? 'bg-white/10 border-accent-cyan/50 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : ''
                "
              >
                <div
                  *ngIf="item.active"
                  class="absolute left-0 top-1/4 h-1/2 w-1 bg-accent-cyan rounded-r-full shadow-[0_0_10px_#06b6d4]"
                ></div>
                <span
                  class="text-xl opacity-70 group-hover:opacity-100 group-hover:text-accent-cyan transition-colors"
                  [innerHTML]="item.icon"
                ></span>
                <span
                  class="hidden lg:block text-gray-300 group-hover:text-white transition-colors"
                  >{{ item.name }}</span
                >
              </a>
            }
          </nav>
        </div>

        <div class="flex flex-col items-center lg:items-start lg:px-6 gap-4">
          <div
            class="w-12 h-12 rounded-full border-2 border-accent-purple/50 p-1 relative cursor-pointer hover:border-accent-cyan transition-colors"
          >
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=0B0F19"
              alt="User"
              class="w-full h-full rounded-full bg-spatial-800"
            />
            <!-- Presence Detection Indicator -->
            <div
              class="absolute bottom-0 right-0 w-3 h-3 rounded-full border border-spatial-900 transition-colors duration-500"
              [ngClass]="
                store.isPresent()
                  ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]'
                  : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]'
              "
            ></div>
          </div>
        </div>
      </aside>

      <!-- Main Workspace -->
      <main
        id="main-scroll-container"
        class="flex-1 flex flex-col h-screen overflow-y-auto pr-4 py-4 custom-scrollbar"
      >
        <!-- Top Bar -->
        <header
          class="glass-panel flex justify-between items-center px-6 py-4 mb-6 sticky top-0 z-40 border border-white/5 backdrop-blur-xl"
        >
          <div class="flex items-center gap-4">
            <span class="text-2xl opacity-50">🔍</span>
            <input
              type="text"
              placeholder="Search modules, insights, commands..."
              class="bg-transparent border-none outline-none text-white placeholder-gray-500 w-64 lg:w-96 focus:ring-0"
            />
          </div>
          <div class="flex items-center gap-6">
            <div
              class="flex items-center gap-4 px-4 py-2 bg-white/5 rounded-full border border-white/10"
            >
              <div class="flex items-center gap-2" title="Eye Tracking">
                <div
                  class="w-2 h-2 rounded-full"
                  [ngClass]="
                    store.isCameraActive()
                      ? 'bg-accent-cyan shadow-[0_0_8px_#06b6d4]'
                      : 'bg-red-500'
                  "
                ></div>
                <span class="text-xl">👁️</span>
              </div>
              <div class="w-px h-4 bg-white/20"></div>
              <div class="flex items-center gap-2" title="Voice Active">
                <div
                  class="w-2 h-2 rounded-full bg-accent-purple shadow-[0_0_8px_#8b5cf6] animate-pulse"
                ></div>
                <span class="text-xl">🎙️</span>
              </div>
            </div>
            <button
              class="relative p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <span class="text-xl opacity-80">🔔</span>
              <span
                class="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-spatial-900"
              ></span>
            </button>
          </div>
        </header>

        <!-- Hero Banner -->
        <section
          class="glass-panel p-18 mb-6 relative overflow-hidden border-t border-white/10"
        >
          <div
            class="absolute -right-20 -top-40 w-96 h-[40rem] bg-accent-cyan/20 blur-[100px] rounded-full pointer-events-none"
          ></div>
          <div class="  relative z-10 flex justify-between items-end">
            <div>
              <p
                class="text-accent-cyan font-mono mb-2 tracking-widest uppercase text-xs"
              >
                System Online • Session Active
              </p>
              <h2 class="text-4xl font-bold mb-2 neon-text text-white">
                Welcome back, Commander.
              </h2>
              <p class="text-gray-400 text-lg">
                Control your workspace with eyes, gestures, and voice.
              </p>
            </div>
            <div class="text-right hidden md:block">
              <div class="text-5xl font-light font-mono text-white mb-1">
                {{ currentTime() | date: "HH:mm:ss" }}
              </div>
              <div class="text-gray-500 font-mono tracking-widest">
                {{ currentTime() | date: "yyyy-MM-dd" }}
              </div>
            </div>
          </div>
        </section>

        <!-- KPI Cards -->
        <section
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6"
        >
          <div
            class="glass-panel p-5 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300"
          >
            <div
              class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"
            >
              <span class="text-6xl">👁️</span>
            </div>
            <h3 class="text-gray-400 font-semibold mb-1">Focus Accuracy</h3>
            <div class="flex items-end gap-3">
              <span class="text-3xl font-bold text-white">96.4%</span>
              <span class="text-green-400 text-sm mb-1">↑ 2.1%</span>
            </div>
            <div
              class="mt-4 w-full bg-white/5 h-1.5 rounded-full overflow-hidden"
            >
              <div
                class="bg-gradient-to-r from-accent-cyan to-blue-500 h-full rounded-full"
                style="width: 96.4%"
              ></div>
            </div>
          </div>

          <div
            class="glass-panel p-5 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300"
          >
            <div
              class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"
            >
              <span class="text-6xl">🖐️</span>
            </div>
            <h3 class="text-gray-400 font-semibold mb-1">Gestures Detected</h3>
            <div class="flex items-end gap-3">
              <span class="text-3xl font-bold text-white">1,248</span>
              <span
                class="text-accent-purple font-mono text-xs mb-1 bg-accent-purple/20 px-2 py-0.5 rounded"
                >{{ store.currentGesture() || "Tracking" }}</span
              >
            </div>
            <div
              class="mt-4 w-full bg-white/5 h-1.5 rounded-full overflow-hidden"
            >
              <div
                class="bg-gradient-to-r from-accent-purple to-pink-500 h-full rounded-full"
                style="width: 75%"
              ></div>
            </div>
          </div>

          <div
            class="glass-panel p-5 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300"
          >
            <div
              class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"
            >
              <span class="text-6xl">🎙️</span>
            </div>
            <h3 class="text-gray-400 font-semibold mb-1">Voice Commands</h3>
            <div class="flex items-end gap-3">
              <span class="text-3xl font-bold text-white">284</span>
              <span
                class="text-green-400 text-sm mb-1 bg-green-400/10 px-2 py-0.5 rounded text-xs font-mono"
                >LISTENING</span
              >
            </div>
            <div class="mt-4 text-xs text-gray-500 truncate font-mono">
              Last: "{{ store.lastVoiceCommand() || "open dashboard" }}"
            </div>
          </div>

          <div
            class="glass-panel p-5 relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300"
          >
            <div
              class="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"
            >
              <span class="text-6xl">⚡</span>
            </div>
            <h3 class="text-gray-400 font-semibold mb-1">System Performance</h3>
            <div class="flex items-end gap-3">
              <span
                class="text-3xl font-bold"
                [ngClass]="store.fps() > 30 ? 'text-white' : 'text-red-400'"
                >{{ store.fps() || 60 }} FPS</span
              >
              <span class="text-gray-500 text-sm mb-1 font-mono">CPU: 14%</span>
            </div>
            <apx-chart
              [series]="sparklineOptions.series!"
              [chart]="sparklineOptions.chart!"
              [stroke]="sparklineOptions.stroke!"
              [colors]="['#06b6d4']"
              [tooltip]="sparklineOptions.tooltip!"
            ></apx-chart>
          </div>
        </section>

        <!-- Mission Control & Activity Grid -->
        <section class="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
          <!-- Mission Control Center (Centerpiece) -->
          <div
            class="xl:col-span-2 glass-panel p-6 flex flex-col relative overflow-hidden border-t border-accent-cyan/30 shadow-[0_-10px_30px_rgba(6,182,212,0.1)]"
          >
            <div class="flex justify-between items-center mb-6 z-10">
              <h3 class="text-xl font-bold text-white flex items-center gap-2">
                <span
                  class="w-3 h-3 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_#ef4444]"
                ></span>
                Live Mission Control
              </h3>
              <span
                class="px-3 py-1 bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30 rounded-full text-xs font-mono"
                >TRACKING ENABLED</span
              >
            </div>

            <div class="flex-1 grid grid-cols-2 gap-6 relative z-10">
              <!-- Radar Area -->
              <div
                class="relative w-full aspect-square max-h-64 mx-auto rounded-full border border-accent-cyan/20 bg-spatial-800/50 flex items-center justify-center overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.15)]"
              >
                <div
                  class="absolute inset-0 rounded-full border border-accent-cyan/10 scale-75"
                ></div>
                <div
                  class="absolute inset-0 rounded-full border border-accent-cyan/10 scale-50"
                ></div>
                <div
                  class="absolute inset-0 rounded-full border border-accent-cyan/10 scale-25"
                ></div>
                <div class="radar-scanner"></div>

                <!-- Targets (Simulated) -->
                <div
                  class="absolute top-1/4 left-1/4 w-2 h-2 bg-accent-purple rounded-full shadow-[0_0_10px_#8b5cf6] animate-pulse"
                ></div>
                <div
                  class="absolute bottom-1/3 right-1/4 w-2 h-2 bg-accent-cyan rounded-full shadow-[0_0_10px_#06b6d4] animate-pulse"
                  style="animation-delay: 1s"
                ></div>

                <span
                  class="text-accent-cyan/50 font-mono text-xs absolute bottom-4"
                  >SPATIAL SCAN</span
                >
              </div>

              <!-- Camera Feed Overlay -->
              <div class="flex flex-col gap-4 relative">
                <div
                  class="relative w-full h-full rounded-2xl overflow-hidden border border-white/10 group"
                >
                  <video
                    #webcam
                    autoplay
                    playsinline
                    class="w-full h-full object-cover transform -scale-x-100 filter grayscale contrast-125 brightness-110 sepia-[.3] hue-rotate-[180deg]"
                  ></video>

                  <!-- HUD Overlays -->
                  <div
                    class="absolute inset-0 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')]"
                  ></div>

                  <div
                    class="absolute top-4 left-4 border-l-2 border-t-2 border-accent-cyan w-6 h-6"
                  ></div>
                  <div
                    class="absolute top-4 right-4 border-r-2 border-t-2 border-accent-cyan w-6 h-6"
                  ></div>
                  <div
                    class="absolute bottom-4 left-4 border-l-2 border-b-2 border-accent-cyan w-6 h-6"
                  ></div>
                  <div
                    class="absolute bottom-4 right-4 border-r-2 border-b-2 border-accent-cyan w-6 h-6"
                  ></div>

                  <!-- Tracking Box (Simulated Face Box) -->
                  <div
                    *ngIf="store.isCameraActive()"
                    class="absolute top-1/4 left-1/3 w-1/3 h-1/2 border border-accent-purple/70 bg-accent-purple/10 rounded-lg animate-float"
                  ></div>

                  <div
                    class="absolute bottom-2 right-2 text-xs font-mono text-accent-cyan bg-black/60 px-2 py-1 rounded backdrop-blur-md"
                  >
                    REC // LIVE
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Activity Feed & Insights -->
          <div
            (click)="alertpopup()"
            class="glass-panel p-6 flex flex-col h-full border-t border-accent-purple/30"
          >
            <h3
              class="text-lg font-bold text-white mb-4 flex items-center gap-2"
            >
              <span class="text-accent-purple">⚡</span> Activity Feed logs
            </h3>

            <div class="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
              @for (log of activityLogs; track log.id) {
                <div
                  class="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors animate-float"
                  style="animation-duration: 8s;"
                >
                  <div class="flex justify-between items-start mb-1">
                    <span class="text-xs font-mono" [ngClass]="log.color">{{
                      log.type
                    }}</span>
                    <span class="text-[10px] text-gray-500 font-mono">{{
                      log.time
                    }}</span>
                  </div>
                  <p class="text-gray-300 text-sm">{{ log.message }}</p>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- Advanced Data Visualization -->
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <!-- Area Chart -->
          <div class="glass-panel p-6">
            <h3 class="text-lg font-semibold text-gray-200 mb-4">
              User Interaction Timeline
            </h3>
            <apx-chart
              [series]="timelineChart.series!"
              [chart]="timelineChart.chart!"
              [xaxis]="timelineChart.xaxis!"
              [stroke]="timelineChart.stroke!"
              [colors]="timelineChart.colors!"
              [fill]="timelineChart.fill!"
              [theme]="timelineChart.theme!"
              [dataLabels]="timelineChart.dataLabels!"
            >
            </apx-chart>
          </div>

          <!-- Donut & Bar Combo -->
          <div class="glass-panel p-6 grid grid-cols-2 gap-4">
            <div>
              <h3 class="text-lg font-semibold text-gray-200 mb-2">
                Voice Commands
              </h3>
              <apx-chart
                [series]="donutChart.series!"
                [chart]="donutChart.chart!"
                [labels]="donutChart.labels!"
                [colors]="donutChart.colors!"
                [theme]="donutChart.theme!"
                [stroke]="donutChart.stroke!"
              >
              </apx-chart>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-200 mb-2">
                Gesture Freq
              </h3>
              <apx-chart
                [series]="barChart.series!"
                [chart]="barChart.chart!"
                [xaxis]="barChart.xaxis!"
                [colors]="barChart.colors!"
                [theme]="barChart.theme!"
              >
              </apx-chart>
            </div>
          </div>
        </section>

        <!-- AI Assistant & Productivity Widgets -->
        <section class="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-6">
          <!-- AI Insight Panel -->
          <div
            class="md:col-span-2 glass-panel p-6 bg-gradient-to-br from-spatial-glass to-accent-cyan/10 border border-accent-cyan/20"
          >
            <div class="flex items-center gap-3 mb-4">
              <div
                class="w-10 h-10 rounded-full bg-accent-cyan/20 flex items-center justify-center border border-accent-cyan/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              >
                <span class="text-xl">🤖</span>
              </div>
              <div>
                <h3 class="text-lg font-bold text-white neon-text">
                  VisionDesk Assistant
                </h3>
                <p class="text-xs text-accent-cyan font-mono">
                  SYNTHESIZING INSIGHTS...
                </p>
              </div>
            </div>
            <div class="space-y-3">
              <div
                class="p-4 bg-black/40 rounded-xl border-l-4 border-accent-cyan backdrop-blur-md text-gray-300 text-sm"
              >
                <strong class="text-white">Insight:</strong> User attention on
                the Analytics panel increased by 22% in the last hour.
              </div>
              <div
                class="p-4 bg-black/40 rounded-xl border-l-4 border-accent-purple backdrop-blur-md text-gray-300 text-sm"
              >
                <strong class="text-white">Optimization:</strong> Gesture
                accuracy improved by 15%. Ambient lighting condition is optimal.
              </div>
            </div>
          </div>

          <!-- Weather & Time Widget -->
          <div
            class="glass-panel p-6 flex flex-col justify-between relative overflow-hidden"
          >
            <div class="absolute -right-10 -bottom-10 opacity-10 text-[120px]">
              🌤️
            </div>
            <div>
              <p class="text-gray-400 font-mono text-xs uppercase mb-1">
                Local Environment
              </p>
              <h3 class="text-4xl font-light text-white mb-1">
                72°<span class="text-xl text-gray-500">F</span>
              </h3>
              <p class="text-accent-cyan">Clear Skies • San Francisco</p>
            </div>
            <div
              class="mt-6 flex justify-between items-end border-t border-white/10 pt-4"
            >
              <div>
                <p class="text-xs text-gray-500 font-mono">LND</p>
                <p class="text-gray-300">{{ londonTime() | date: "HH:mm" }}</p>
              </div>
              <div>
                <p class="text-xs text-gray-500 font-mono">TKY</p>
                <p class="text-gray-300">{{ tokyoTime() | date: "HH:mm" }}</p>
              </div>
            </div>
          </div>

          <!-- Quick Tasks Widget -->
          <div class="glass-panel p-6 flex flex-col">
            <h3 class="text-gray-300 font-bold mb-4">Active Directives</h3>
            <ul class="space-y-3 flex-1 text-sm">
              <li class="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked
                  class="rounded border-gray-600 bg-spatial-800 text-accent-cyan focus:ring-accent-cyan"
                />
                <span class="text-gray-500 line-through"
                  >Calibrate Eye Tracking</span
                >
              </li>
              <li class="flex items-center gap-3">
                <input
                  type="checkbox"
                  class="rounded border-gray-600 bg-spatial-800 text-accent-cyan focus:ring-accent-cyan"
                />
                <span class="text-gray-200">Review Heatmap Data</span>
              </li>
              <li class="flex items-center gap-3">
                <input
                  type="checkbox"
                  class="rounded border-gray-600 bg-spatial-800 text-accent-cyan focus:ring-accent-cyan"
                />
                <span class="text-gray-200">Start Board Presentation</span>
              </li>
            </ul>
            <button
              class="mt-4 w-full py-2 bg-white/5 hover:bg-white/10 text-accent-cyan text-xs font-mono rounded-lg transition-colors border border-white/10"
            >
              + ADD DIRECTIVE
            </button>
          </div>
        </section>
      </main>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  @ViewChild("webcam", { static: true })
  videoElement!: ElementRef<HTMLVideoElement>;

  store = inject(VisionStore);
  private eyeService = inject(EyeTrackingService);
  private handService = inject(HandGestureService);
  private voiceService = inject(VoiceControlService);

  // Mock Time Signals
  currentTime = signal(new Date());
  londonTime = signal(
    new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/London" })),
  );
  tokyoTime = signal(
    new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" })),
  );

  // Navigation setup
  navItems = [
    { name: "Dashboard", icon: "📊", route: "/dashboard", active: true },
    { name: "Analytics", icon: "📈", route: "/analytics", active: false },
    { name: "Presentation", icon: "🎬", route: "/presentation", active: false },
    { name: "Smart Notes", icon: "📝", route: "/notes", active: false },
    { name: "Settings", icon: "⚙️", route: "/settings", active: false },
  ];

  // Simulated Log Feed
  activityLogs = [
    {
      id: 1,
      type: "EYE TRACK",
      color: "text-accent-cyan",
      message: "Eye focus detected on Analytics Panel.",
      time: "Just now",
    },
    {
      id: 2,
      type: "GESTURE",
      color: "text-accent-purple",
      message: "Swipe Right gesture recognized. Precision: 94%.",
      time: "2m ago",
    },
    {
      id: 3,
      type: "VOICE",
      color: "text-green-400",
      message: 'Command executed: "Open Dashboard"',
      time: "14m ago",
    },
    {
      id: 4,
      type: "SYSTEM",
      color: "text-gray-400",
      message: "Tracking quality auto-calibrated.",
      time: "1h ago",
    },
  ];

  // ApexCharts Configurations
  timelineChart: any;
  donutChart: any;
  barChart: any;
  sparklineOptions: any;

  private currentHoveredElement: HTMLElement | null = null;

  constructor() {
    // Setup Chart Options (Theme: Dark, Colors: Cyan/Purple)
    const commonOptions = {
      theme: { mode: "dark" },
      chart: {
        background: "transparent",
        toolbar: { show: false },
        animations: { enabled: true, easing: "easeinout", speed: 800 },
      },
    };

    this.sparklineOptions = {
      ...commonOptions,
      series: [{ data: [30, 40, 35, 50, 49, 60, 70, 91, 125] }],
      chart: { type: "area", height: 60, sparkline: { enabled: true } },
      stroke: { curve: "smooth", width: 2 },
      tooltip: {
        fixed: { enabled: false },
        x: { show: false },
        y: { title: { formatter: () => "" } },
        marker: { show: false },
      },
    };

    this.timelineChart = {
      ...commonOptions,
      series: [
        { name: "Eye Interactions", data: [31, 40, 28, 51, 42, 109, 100] },
        { name: "Gesture Events", data: [11, 32, 45, 32, 34, 52, 41] },
      ],
      chart: { type: "area", height: 250, ...commonOptions.chart },
      colors: ["#06b6d4", "#8b5cf6"],
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.4,
          opacityTo: 0.05,
          stops: [0, 90, 100],
        },
      },
      dataLabels: { enabled: false },
      stroke: { curve: "smooth", width: 2 },
      xaxis: {
        type: "category",
        categories: [
          "10:00",
          "10:30",
          "11:00",
          "11:30",
          "12:00",
          "12:30",
          "13:00",
        ],
        labels: { style: { colors: "#9ca3af" } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
    };

    this.donutChart = {
      ...commonOptions,
      series: [44, 55, 13, 33],
      labels: ["Navigation", "Settings", "Notes", "System"],
      chart: { type: "donut", height: 200, ...commonOptions.chart },
      colors: ["#06b6d4", "#8b5cf6", "#3b82f6", "#10b981"],
      stroke: { show: true, colors: ["#0B0F19"], width: 2 },
    };

    this.barChart = {
      ...commonOptions,
      series: [{ name: "Gestures", data: [400, 300, 200, 100] }],
      chart: { type: "bar", height: 200, ...commonOptions.chart },
      colors: ["#8b5cf6"],
      xaxis: {
        categories: ["Swipe R", "Swipe L", "Palm", "Pinch"],
        labels: { style: { colors: "#9ca3af" } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
    };
  }

  async ngOnInit() {
    // Start clock timer
    setInterval(() => {
      this.currentTime.set(new Date());
      this.londonTime.set(
        new Date(
          new Date().toLocaleString("en-US", { timeZone: "Europe/London" }),
        ),
      );
      this.tokyoTime.set(
        new Date(
          new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }),
        ),
      );
    }, 1000);

    await Promise.all([
      this.eyeService.initialize(),
      this.handService.initialize(),
    ]);

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 720 },
    });
    this.videoElement.nativeElement.srcObject = stream;
    this.store.updateState({ isCameraActive: true });
    this.voiceService.startListening();

    this.requestFrame();
  }

  private requestFrame = () => {
    const video = this.videoElement.nativeElement;
    if (video.currentTime > 0) {
      this.eyeService.detect(video, performance.now());
      this.handService.detect(video, performance.now());
      this.store.updateState({
        fps: Math.round(1000 / (performance.now() % 1000)),
      }); // Basic FPS calc

      // Spatial Edge Scrolling Logic
      const cursorY = this.store.cursorY();
      const cursorX = this.store.cursorX();

      if (cursorY > 0 && cursorX > 0) {
        const scrollContainer = document.getElementById(
          "main-scroll-container",
        );
        if (scrollContainer) {
          const edgeThreshold = 120; // Distance from edge to trigger scroll
          const scrollSpeed = 12; // Pixels per frame (approx 720px per second at 60fps)

          if (cursorY < edgeThreshold) {
            scrollContainer.scrollBy({ top: -scrollSpeed, left: 0 });
          } else if (cursorY > window.innerHeight - edgeThreshold) {
            scrollContainer.scrollBy({ top: scrollSpeed, left: 0 });
          }
        }
      }

      // Holographic Virtual Hover Logic
      const target =
        cursorX >= 0 && cursorY >= 0
          ? (document.elementFromPoint(cursorX, cursorY) as HTMLElement | null)
          : null;
      const hoverable = target?.closest(
        ".glass-panel, a, button, li",
      ) as HTMLElement | null;

      if (hoverable !== this.currentHoveredElement) {
        if (this.currentHoveredElement) {
          this.currentHoveredElement.classList.remove("virtual-hover");
        }
        if (hoverable) {
          hoverable.classList.add("virtual-hover");
        }
        this.currentHoveredElement = hoverable;
      }
    }
    requestAnimationFrame(this.requestFrame);
  };
  alertpopup() {
    alert("Activity log clicked! This could open a detailed view or filter options.");
  }
}