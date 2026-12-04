import { useCallback, useEffect, useRef, useState } from 'react';

interface UseMicrophoneBlowOptions {
  onExtinguish: () => void;
  disabled?: boolean;
}

export interface UseMicrophoneBlowReturn {
  isListening: boolean;
  isSupported: boolean;
  windStrength: number; // 0 to 100
  errorMessage: string | null;
  startListening: () => Promise<void>;
  stopListening: () => void;
}

/**
 * Detects sustained blowing breath around 90–750Hz while suppressing music/high-frequency tones.
 * Cleans up AudioContext, AnalyserNode, and MediaStream tracks cleanly when stopped or unmounted.
 */
export function useMicrophoneBlow({
  onExtinguish,
  disabled = false,
}: UseMicrophoneBlowOptions): UseMicrophoneBlowReturn {
  const [isListening, setIsListening] = useState(false);
  const [windStrength, setWindStrength] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    );

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothedWindRef = useRef(0);
  const sustainedFramesRef = useRef(0);
  const extinguishedRef = useRef(false);
  const onExtinguishRef = useRef(onExtinguish);
  onExtinguishRef.current = onExtinguish;

  const stopListening = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      if (ctxRef.current.state !== 'closed') {
        void ctxRef.current.close().catch(() => {});
      }
      ctxRef.current = null;
    }
    smoothedWindRef.current = 0;
    sustainedFramesRef.current = 0;
    setWindStrength(0);
    setIsListening(false);
  }, []);

  useEffect(() => {
    if (disabled) {
      stopListening();
    }
  }, [disabled, stopListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  const startListening = useCallback(async () => {
    if (disabled || isListening) return;
    setErrorMessage(null);
    extinguishedRef.current = false;

    if (!isSupported) {
      setErrorMessage(
        'อุปกรณ์หรือเบราว์เซอร์นี้ไม่รองรับการใช้ไมโครโฟน สามารถแตะที่เค้กเพื่อเป่าเทียนแทนได้เลยนะ 🌬️'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);

      // Bandpass filter around ~320Hz to isolate breath rumble (90–750Hz)
      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'highpass';
      lowShelf.frequency.value = 90;

      const highCut = ctx.createBiquadFilter();
      highCut.type = 'lowpass';
      highCut.frequency.value = 780;

      const analyserFiltered = ctx.createAnalyser();
      analyserFiltered.fftSize = 1024;
      analyserFiltered.smoothingTimeConstant = 0.65;

      const analyserRaw = ctx.createAnalyser();
      analyserRaw.fftSize = 1024;
      analyserRaw.smoothingTimeConstant = 0.65;

      source.connect(lowShelf);
      lowShelf.connect(highCut);
      highCut.connect(analyserFiltered);
      source.connect(analyserRaw);

      streamRef.current = stream;
      ctxRef.current = ctx;
      setIsListening(true);

      const filteredData = new Uint8Array(analyserFiltered.frequencyBinCount);
      const rawData = new Uint8Array(analyserRaw.frequencyBinCount);
      const binHz = ctx.sampleRate / analyserFiltered.fftSize;

      const lowBin = Math.max(1, Math.floor(90 / binHz));
      const highBin = Math.min(filteredData.length - 1, Math.ceil(750 / binHz));
      const musicLowBin = Math.min(rawData.length - 1, Math.ceil(950 / binHz));
      const musicHighBin = Math.min(rawData.length - 1, Math.ceil(4200 / binHz));

      const analyze = () => {
        if (!ctxRef.current || extinguishedRef.current) return;

        analyserFiltered.getByteFrequencyData(filteredData);
        analyserRaw.getByteFrequencyData(rawData);

        let windSum = 0;
        let windCount = 0;
        for (let i = lowBin; i <= highBin; i++) {
          windSum += filteredData[i];
          windCount++;
        }
        const windAvg = windCount > 0 ? windSum / windCount : 0;

        let highSum = 0;
        let highCount = 0;
        for (let i = musicLowBin; i <= musicHighBin; i++) {
          highSum += rawData[i];
          highCount++;
        }
        const highAvg = highCount > 0 ? highSum / highCount : 0;

        // Breath/wind has strong 90-750Hz rumble compared to tonal mid/high music
        const ratio = windAvg / Math.max(12, highAvg * 0.9);
        const gateFactor = ratio > 1.08 ? 1 : 0.35;
        const normalized = Math.min(100, Math.max(0, ((windAvg - 22) / 115) * 100 * gateFactor));

        smoothedWindRef.current = smoothedWindRef.current * 0.68 + normalized * 0.32;
        const rounded = Math.round(smoothedWindRef.current);
        setWindStrength(rounded);

        // Require sustained breath above threshold before extinguishing
        if (smoothedWindRef.current >= 52) {
          sustainedFramesRef.current += 1;
        } else {
          sustainedFramesRef.current = Math.max(0, sustainedFramesRef.current - 1);
        }

        if (sustainedFramesRef.current >= 16 && !extinguishedRef.current) {
          extinguishedRef.current = true;
          stopListening();
          onExtinguishRef.current();
          return;
        }

        rafRef.current = requestAnimationFrame(analyze);
      };

      rafRef.current = requestAnimationFrame(analyze);
    } catch (err) {
      stopListening();
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setErrorMessage(
          'ยังไม่ได้รับอนุญาตให้ใช้ไมโครโฟน กดปุ่ม "แตะเพื่อเป่าเทียน 🌬️" หรือแตะที่เค้กได้เลยนะ'
        );
      } else if (err instanceof DOMException && err.name === 'NotFoundError') {
        setErrorMessage(
          'ไม่พบไมโครโฟนบนอุปกรณ์นี้ แตะที่เค้กหรือปุ่มเป่าเทียนแทนได้เลยนะ 🌬️'
        );
      } else {
        setErrorMessage(
          'เปิดไมโครโฟนไม่สำเร็จ สามารถแตะที่เค้กเพื่อเป่าเทียนได้ทันทีเลยนะ 🌬️'
        );
      }
    }
  }, [disabled, isListening, isSupported, stopListening]);

  return {
    isListening,
    isSupported,
    windStrength,
    errorMessage,
    startListening,
    stopListening,
  };
}
