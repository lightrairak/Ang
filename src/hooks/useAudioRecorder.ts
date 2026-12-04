import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAudioRecorderReturn {
  isSupported: boolean;
  isRecording: boolean;
  elapsedSeconds: number;
  errorMessage: string | null;
  recordedBlob: Blob | null;
  recordedMimeType: string;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  clearRecorded: () => void;
}

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/ogg',
];

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedMimeType, setRecordedMimeType] = useState('audio/webm');

  const isSupported =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const cleanupStreamAndTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state === 'recording') {
        try {
          recorderRef.current.stop();
        } catch {
          // Ignore
        }
      }
      cleanupStreamAndTimer();
    };
  }, [cleanupStreamAndTimer]);

  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setErrorMessage('เบราว์เซอร์นี้ไม่รองรับการอัดเสียงผ่านไมโครโฟน');
      return;
    }
    if (isRecording) return;

    setErrorMessage(null);
    setRecordedBlob(null);
    setElapsedSeconds(0);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      let chosenMime = '';
      for (const candidate of MIME_CANDIDATES) {
        if (MediaRecorder.isTypeSupported(candidate)) {
          chosenMime = candidate;
          break;
        }
      }

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      const finalMime = recorder.mimeType || chosenMime || 'audio/webm';
      setRecordedMimeType(finalMime);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: finalMime });
        if (blob.size > 0) {
          setRecordedBlob(blob);
        } else {
          setErrorMessage('ไม่พบข้อมูลเสียงที่อัด กรุณาลองใหม่อีกครั้ง');
        }
        setIsRecording(false);
        cleanupStreamAndTimer();
      };

      recorder.onerror = () => {
        setErrorMessage('เกิดข้อผิดพลาดระหว่างอัดเสียง');
        setIsRecording(false);
        cleanupStreamAndTimer();
      };

      recorder.start(250);
      setIsRecording(true);

      const startedAt = Date.now();
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
      }, 250);
    } catch (err) {
      cleanupStreamAndTimer();
      setIsRecording(false);
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setErrorMessage('กรุณาอนุญาตสิทธิ์การใช้ไมโครโฟนเพื่ออัดเสียง');
      } else {
        setErrorMessage('ไม่สามารถเข้าถึงไมโครโฟนได้ในขณะนี้');
      }
    }
  }, [cleanupStreamAndTimer, isRecording, isSupported]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    } else {
      setIsRecording(false);
      cleanupStreamAndTimer();
    }
  }, [cleanupStreamAndTimer]);

  const clearRecorded = useCallback(() => {
    setRecordedBlob(null);
    setElapsedSeconds(0);
    setErrorMessage(null);
  }, []);

  return {
    isSupported,
    isRecording,
    elapsedSeconds,
    errorMessage,
    recordedBlob,
    recordedMimeType,
    startRecording,
    stopRecording,
    clearRecorded,
  };
}
