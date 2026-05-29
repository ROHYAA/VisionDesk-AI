import { Injectable, signal, computed } from '@angular/core';

export interface CalibrationData {
  offsetX: number;
  offsetY: number;
  scaleX: number;
  scaleY: number;
}

export interface AppState {
  isCameraActive: boolean;
  fps: number;
  focusedCardId: string | null;
  focusProgress: number; // 0 to 100 for the 1-second auto-select timer
  currentGesture: string | null;
  gestureConfidence: number;
  lastVoiceCommand: string | null;
  isListening: boolean;
  cursorX: number;
  cursorY: number;
  isPresent: boolean;
  isHandPresent: boolean;
  calibration: CalibrationData;
  heatmapPoints: { x: number; y: number }[];
  isRecordingHeatmap: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class VisionStore {
  // Centralized Signal State
  private state = signal<AppState>({
    isCameraActive: false,
    fps: 0,
    focusedCardId: null,
    focusProgress: 0,
    currentGesture: null,
    gestureConfidence: 0,
    lastVoiceCommand: null,
    isListening: false,
    cursorX: -100,
    cursorY: -100,
    isPresent: false,
    isHandPresent: false,
    calibration: { offsetX: 0, offsetY: 0, scaleX: 1, scaleY: 1 },
    heatmapPoints: [],
    isRecordingHeatmap: false
  });

  // Computed Selectors
  readonly isCameraActive = computed(() => this.state().isCameraActive);
  readonly fps = computed(() => this.state().fps);
  readonly focusedCardId = computed(() => this.state().focusedCardId);
  readonly focusProgress = computed(() => this.state().focusProgress);
  readonly currentGesture = computed(() => this.state().currentGesture);
  readonly cursorX = computed(() => this.state().cursorX);
  readonly cursorY = computed(() => this.state().cursorY);
  readonly isPresent = computed(() => this.state().isPresent);
  readonly isHandPresent = computed(() => this.state().isHandPresent);
  readonly lastVoiceCommand = computed(() => this.state().lastVoiceCommand);
  readonly isListening = computed(() => this.state().isListening);
  readonly calibration = computed(() => this.state().calibration);
  readonly heatmapPoints = computed(() => this.state().heatmapPoints);
  readonly isRecordingHeatmap = computed(() => this.state().isRecordingHeatmap);

  // State Mutators
  updateState(partialState: Partial<AppState>) {
    this.state.update(current => ({ ...current, ...partialState }));
  }
}