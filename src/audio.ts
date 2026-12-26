// import previewMusic0 from '/music/FM92.mp3'
import previewMusic1 from '/music/mon_tresor.mp3'

export default class AudioEngine {
  context: AudioContext;
  private _audioElement?: HTMLAudioElement;
  private _biquadFilter: BiquadFilterNode;

  constructor() {
    this.context = new AudioContext();

    this._biquadFilter = this.context.createBiquadFilter();
    this._biquadFilter.type = 'lowpass';
    this._biquadFilter.frequency.value = 400;

    this.loadAudio(previewMusic1);
  }

  loadAudio(url: string) {
    this._audioElement = new Audio(url);

    const track = this.context.createMediaElementSource(this._audioElement);
    const gainNode = this.context.createGain();

    gainNode.gain.value = 0.3;
      
    track
      .connect(this._biquadFilter)
      .connect(gainNode)
      // .connect(delayNode)
      .connect(this.context.destination)
  }

  play() {
    // this._audioElement?.play();
  }

  shiftLowpass(duration: number) {
    this._biquadFilter.frequency.exponentialRampToValueAtTime(5000, this.context.currentTime + duration / 1000);
  }
}