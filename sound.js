// ERELIM CORE - Sistema de Áudio Retro-Futurista (Web Audio API)

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.humNode = null;
    this.alarmInterval = null;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.muted = false;
      this.startAmbientHum();
    } catch (e) {
      console.warn("Web Audio API não suportada neste navegador.", e);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopAmbientHum();
      this.stopAlarm();
    } else {
      this.init();
      this.startAmbientHum();
    }
    return this.muted;
  }

  playClick() {
    if (this.muted || !this.ctx) return;
    this.init();
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playBeep(freq = 600, duration = 0.1, volume = 0.05) {
    if (this.muted || !this.ctx) return;
    this.init();
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playSuccess() {
    if (this.muted || !this.ctx) return;
    this.playBeep(523.25, 0.1, 0.05); // C5
    setTimeout(() => this.playBeep(659.25, 0.15, 0.05), 100); // E5
    setTimeout(() => this.playBeep(783.99, 0.2, 0.05), 200); // G5
  }

  playError() {
    if (this.muted || !this.ctx) return;
    this.playBeep(180, 0.25, 0.1);
    setTimeout(() => this.playBeep(150, 0.3, 0.1), 100);
  }

  startAmbientHum() {
    if (this.muted || !this.ctx || this.humNode) return;
    
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.value = 55; // Nota Lá0 baixa (hum elétrico)
    
    filter.type = 'lowpass';
    filter.frequency.value = 80;
    
    gain.gain.value = 0.015; // Bem sutil para não incomodar
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    this.humNode = { osc, gain };
  }

  stopAmbientHum() {
    if (this.humNode) {
      try {
        this.humNode.osc.stop();
      } catch (e) {}
      this.humNode = null;
    }
  }

  playAlertAlarm() {
    if (this.muted || !this.ctx || this.alarmInterval) return;
    
    let isHigh = false;
    this.alarmInterval = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const freq = isHigh ? 880 : 440;
      isHigh = !isHigh;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.4);
    }, 500);
  }

  stopAlarm() {
    if (this.alarmInterval) {
      clearInterval(this.alarmInterval);
      this.alarmInterval = null;
    }
  }
}

const ErelimSound = new SoundSystem();
window.ErelimSound = ErelimSound;
