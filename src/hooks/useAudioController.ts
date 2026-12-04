import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../services/audioEngine';
import {
  AudioSettings,
  AudioTrackMetadata,
  ComposerState,
  SceneId,
} from '../types/birthday';
import { listAudioTracks } from '../utils/indexedDb';
import {
  loadAudioSettings,
  loadComposerState,
  saveAudioSettings,
  saveComposerState,
} from '../utils/storage';

export function useAudioController(currentScene: SceneId) {
  const [settings, setSettings] = useState<AudioSettings>(() => loadAudioSettings());
  const [composer, setComposer] = useState<ComposerState>(() => loadComposerState());
  const [tracks, setTracks] = useState<AudioTrackMetadata[]>([]);
  const [tracksLoading, setTracksLoading] = useState(true);
  const [tracksError, setTracksError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isPlayingSceneMusic, setIsPlayingSceneMusic] = useState(false);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const composerRef = useRef(composer);
  composerRef.current = composer;
  const sceneRef = useRef(currentScene);
  sceneRef.current = currentScene;

  const refreshTracks = useCallback(async () => {
    setTracksLoading(true);
    setTracksError(null);
    try {
      const list = await listAudioTracks();
      setTracks(list);
    } catch (err) {
      setTracksError(err instanceof Error ? err.message : 'โหลดคลังเสียงไม่สำเร็จ');
    } finally {
      setTracksLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshTracks();
    return () => {
      audioEngine.dispose();
    };
  }, [refreshTracks]);

  // Persist settings & composer to localStorage
  useEffect(() => {
    saveAudioSettings(settings);
    audioEngine.setMuted(settings.masterMuted);
  }, [settings]);

  useEffect(() => {
    saveComposerState(composer);
  }, [composer]);

  const startCurrentSceneAudio = useCallback(
    async (sceneOverride?: SceneId, settingsOverride?: AudioSettings) => {
      const targetScene = sceneOverride ?? sceneRef.current;
      const activeSettings = settingsOverride ?? settingsRef.current;
      const sceneConfig = activeSettings.scenes[targetScene];

      if (activeSettings.masterMuted || sceneConfig.source === 'muted') {
        audioEngine.stopAll();
        setIsPlayingSceneMusic(false);
        return;
      }

      const started = await audioEngine.playSceneConfig(
        sceneConfig,
        composerRef.current,
        () => {
          setIsPlayingSceneMusic(false);
        }
      );
      setIsPlayingSceneMusic(started);
    },
    []
  );

  // Unlock AudioContext on first user interaction anywhere in the app
  useEffect(() => {
    if (hasInteracted) return;

    const handleFirstInteraction = () => {
      setHasInteracted(true);
      void audioEngine.unlock().then((unlocked) => {
        if (unlocked && !settingsRef.current.masterMuted) {
          void startCurrentSceneAudio(sceneRef.current, settingsRef.current);
        }
      });
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { once: true, passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [hasInteracted, startCurrentSceneAudio]);

  // Switch audio cleanly when changing scenes (after user interaction)
  useEffect(() => {
    if (!hasInteracted) return;
    void startCurrentSceneAudio(currentScene);
  }, [currentScene, hasInteracted, startCurrentSceneAudio]);

  const toggleMute = useCallback(() => {
    setHasInteracted(true);
    setSettings((prev) => {
      const nextMuted = !prev.masterMuted;
      const updated = { ...prev, masterMuted: nextMuted };
      audioEngine.setMuted(nextMuted);
      if (nextMuted) {
        audioEngine.stopAll();
        setIsPlayingSceneMusic(false);
      } else {
        void startCurrentSceneAudio(sceneRef.current, updated);
      }
      return updated;
    });
  }, [startCurrentSceneAudio]);

  const replaySceneMusic = useCallback(() => {
    setHasInteracted(true);
    setSettings((prev) => {
      if (prev.masterMuted) {
        const unmuted = { ...prev, masterMuted: false };
        audioEngine.setMuted(false);
        void startCurrentSceneAudio(sceneRef.current, unmuted);
        return unmuted;
      }
      void startCurrentSceneAudio(sceneRef.current, prev);
      return prev;
    });
  }, [startCurrentSceneAudio]);

  const triggerCelebrationSound = useCallback(() => {
    setHasInteracted(true);
    if (settingsRef.current.masterMuted) return;
    void audioEngine.playCelebration(settingsRef.current.celebration);
  }, []);

  const updateSettings = useCallback(
    (updater: (prev: AudioSettings) => AudioSettings, restartActiveScene = false) => {
      setSettings((prev) => {
        const next = updater(prev);
        if (restartActiveScene && hasInteracted && !next.masterMuted) {
          void startCurrentSceneAudio(sceneRef.current, next);
        }
        return next;
      });
    },
    [hasInteracted, startCurrentSceneAudio]
  );

  return {
    settings,
    updateSettings,
    composer,
    setComposer,
    tracks,
    tracksLoading,
    tracksError,
    refreshTracks,
    isPlayingSceneMusic,
    toggleMute,
    replaySceneMusic,
    triggerCelebrationSound,
    ensureInteracted: () => setHasInteracted(true),
  };
}
