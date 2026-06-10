/**
 * High-fidelity Web Audio API Paper Sound Synthesizer
 * Generates tactile, organic sound effects for tearing, folding, crinkling, and sliding paper bags.
 * Self-contained without external audio files to ensure 100% offline compatibility and instant playback.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

/**
 * Creates pinkish-brown noise optimized for organic textures (paper friction, leaves, wind, sand)
 */
function createPaperNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Pink noise approximation filter values
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    
    // Pink noise filter coefficients
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    
    const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    b6 = white * 0.115926;
    
    // Mix white and pink noise to create a crisp, dry parchment texture
    data[i] = (pink * 0.65 + white * 0.35) * 0.08;
  }
  
  return buffer;
}

/**
 * Play a high-fidelity paper tearing, crinkling, and unfolding sequence (for opening the bag)
 */
export function playPaperOpenSound(): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    const duration = 0.85;

    // 1. Friction / Tearing Component (High-frequency bandpassed paper fibers)
    const tearSource = ctx.createBufferSource();
    tearSource.buffer = createPaperNoiseBuffer(ctx, duration);

    const bandpassFilter = ctx.createBiquadFilter();
    bandpassFilter.type = 'bandpass';
    bandpassFilter.frequency.setValueAtTime(1400, now);
    bandpassFilter.frequency.exponentialRampToValueAtTime(1800, now + 0.2);
    bandpassFilter.frequency.exponentialRampToValueAtTime(950, now + duration);
    bandpassFilter.Q.setValueAtTime(3.0, now);

    const highpassFilter = ctx.createBiquadFilter();
    highpassFilter.type = 'highpass';
    highpassFilter.frequency.setValueAtTime(500, now);

    const tearGain = ctx.createGain();
    tearGain.gain.setValueAtTime(0, now);
    tearGain.gain.linearRampToValueAtTime(0.25, now + 0.06);

    // Create micro-crinkles (simulating rapid tearing of microscopic paper fibers)
    const microTears = 40;
    for (let i = 0; i < microTears; i++) {
      const offset = (i / microTears) * duration;
      // Add random crackles during the tear duration
      const amplitudeModifier = 0.1 + Math.random() * 0.25;
      tearGain.gain.setValueAtTime(amplitudeModifier, now + offset);
    }

    // Set smooth falloff to tail end
    tearGain.gain.setValueAtTime(0.12, now + duration - 0.25);
    tearGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    // 2. Whoosh / Unfold Resonance Component (Gives weight to the card springing out)
    const whooshOsc = ctx.createOscillator();
    whooshOsc.type = 'sine';
    whooshOsc.frequency.setValueAtTime(180, now);
    whooshOsc.frequency.exponentialRampToValueAtTime(90, now + 0.4);

    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0, now);
    whooshGain.gain.linearRampToValueAtTime(0.15, now + 0.08);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    // Connect Tear Module
    tearSource.connect(bandpassFilter);
    bandpassFilter.connect(highpassFilter);
    highpassFilter.connect(tearGain);
    tearGain.connect(ctx.destination);

    // Connect Whoosh Module
    whooshOsc.connect(whooshGain);
    whooshGain.connect(ctx.destination);

    // Start all components synchronised
    tearSource.start(now);
    tearSource.stop(now + duration + 0.1);

    whooshOsc.start(now);
    whooshOsc.stop(now + 0.5);

  } catch (err) {
    console.warn('Web Audio synthesis failed or blocked by autoplay restriction:', err);
  }
}

/**
 * Play a deeper, drag-friction folding and sealing sequence (for closing the bag)
 */
export function playPaperCloseSound(): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;
    const duration = 0.95;

    // 1. Friction / Fold Drag Component (Lower frequency paper rubbing)
    const foldSource = ctx.createBufferSource();
    foldSource.buffer = createPaperNoiseBuffer(ctx, duration);

    const bandpassFilter = ctx.createBiquadFilter();
    bandpassFilter.type = 'bandpass';
    bandpassFilter.frequency.setValueAtTime(800, now);
    bandpassFilter.frequency.exponentialRampToValueAtTime(450, now + duration);
    bandpassFilter.Q.setValueAtTime(1.8, now);

    const lowpassFilter = ctx.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.setValueAtTime(2500, now);

    const foldGain = ctx.createGain();
    foldGain.gain.setValueAtTime(0, now);
    foldGain.gain.linearRampToValueAtTime(0.28, now + 0.1);

    // Randomised crinkle-pops for folding paper bag edges
    const foldCrinkles = 25;
    for (let i = 0; i < foldCrinkles; i++) {
      const offset = (i / foldCrinkles) * duration;
      const amplitudeModifier = 0.08 + Math.random() * 0.18;
      foldGain.gain.setValueAtTime(amplitudeModifier, now + offset);
    }

    foldGain.gain.setValueAtTime(0.15, now + duration - 0.3);
    foldGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    // 2. Heavy Sealing Strike/Thump Component
    const thumpOsc = ctx.createOscillator();
    thumpOsc.type = 'triangle';
    thumpOsc.frequency.setValueAtTime(110, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(45, now + 0.3);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0, now);
    thumpGain.gain.linearRampToValueAtTime(0.22, now + 0.05);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    // Connect Fold Module
    foldSource.connect(bandpassFilter);
    bandpassFilter.connect(lowpassFilter);
    lowpassFilter.connect(foldGain);
    foldGain.connect(ctx.destination);

    // Connect Thump Module
    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);

    // Start playback
    foldSource.start(now);
    foldSource.stop(now + duration + 0.1);

    thumpOsc.start(now);
    thumpOsc.stop(now + 0.4);

  } catch (err) {
    console.warn('Web Audio synthesis failed or blocked by autoplay restriction:', err);
  }
}
