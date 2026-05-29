import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { VisionStore } from './vision.store';

@Injectable({
  providedIn: 'root'
})
export class VoiceControlService {
  private store = inject(VisionStore);
  private router = inject(Router);
  private recognition: any;

  constructor() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        const command = event.results[event.results.length - 1][0].transcript.trim().toLowerCase();
        this.store.updateState({ lastVoiceCommand: command });
        this.processCommand(command);
      };

      // CRITICAL FIX: The Web Speech API automatically stops listening after a period of silence.
      // This restarts the recognition engine immediately if it drops, keeping it truly continuous.
      this.recognition.onend = () => {
        if (this.store.isListening()) {
          try {
            this.recognition.start();
          } catch (e) {}
        }
      };
    }
  }

  startListening() {
    this.store.updateState({ isListening: true });
    try {
      this.recognition?.start();
    } catch (e) {
      // Catch error if it is already started
    }
  }

  stopListening() {
    this.store.updateState({ isListening: false });
    this.recognition?.stop();
  }

  private processCommand(command: string) {
    // Command Router
    if (command.includes('dark mode')) {
      document.body.classList.add('dark');
    } else if (command.includes('light mode')) {
      document.body.classList.remove('dark');
    } else if (command.includes('open dashboard') || command.includes('go home')) {
      this.router.navigate(['/dashboard']);
    } else if (command.includes('open analytics') || command.includes('show analytics')) {
      this.router.navigate(['/analytics']);
    } else if (command.includes('start presentation') || command.includes('open presentation')) {
      this.router.navigate(['/presentation']);
    } else if (command.includes('calibrate') || command.includes('open calibration')) {
      this.router.navigate(['/calibration']);
    }
  }
}