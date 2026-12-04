/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { AudioStudioModal } from './components/audio/AudioStudioModal';
import { PastelSkyBackground } from './components/background/PastelSkyBackground';
import { StickyHeader } from './components/layout/StickyHeader';
import { CakeScene } from './components/scenes/CakeScene';
import { EnvelopeScene } from './components/scenes/EnvelopeScene';
import { LetterScene } from './components/scenes/LetterScene';
import { useAudioController } from './hooks/useAudioController';
import { SceneId } from './types/birthday';

export default function App() {
  const [currentScene, setCurrentScene] = useState<SceneId>('cake');
  const [cakeBlownOut, setCakeBlownOut] = useState(false);
  const [envelopeCycle, setEnvelopeCycle] = useState(0);
  const [letterCycle, setLetterCycle] = useState(0);
  const [studioOpen, setStudioOpen] = useState(false);

  const {
    settings,
    updateSettings,
    composer,
    setComposer,
    tracks,
    tracksLoading,
    tracksError,
    refreshTracks,
    toggleMute,
    replaySceneMusic,
    triggerCelebrationSound,
    ensureInteracted,
  } = useAudioController(currentScene);

  const handleCandlesBlown = useCallback(() => {
    setCakeBlownOut(true);
    triggerCelebrationSound();
  }, [triggerCelebrationSound]);

  const handleGoToEnvelope = useCallback(() => {
    setEnvelopeCycle((c) => c + 1);
    setCurrentScene('envelope');
  }, []);

  const handleGoToLetter = useCallback(() => {
    setLetterCycle((c) => c + 1);
    setCurrentScene('letter');
  }, []);

  const handleBackToCake = useCallback(() => {
    setCakeBlownOut(false);
    setCurrentScene('cake');
  }, []);

  const handleBackToEnvelope = useCallback(() => {
    setEnvelopeCycle((c) => c + 1);
    setCurrentScene('envelope');
  }, []);

  return (
    <div className="relative min-h-dvh flex flex-col overflow-x-hidden">
      <PastelSkyBackground celebrating={cakeBlownOut} />

      <StickyHeader
        isMuted={settings.masterMuted}
        onToggleMute={toggleMute}
        onReplayMusic={replaySceneMusic}
        onOpenAudioStudio={() => {
          ensureInteracted();
          setStudioOpen(true);
        }}
      />

      <main className="relative z-10 flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {currentScene === 'cake' && (
            <CakeScene
              key="cake-scene"
              isBlownOut={cakeBlownOut}
              onCandlesBlown={handleCandlesBlown}
              onGoToEnvelope={handleGoToEnvelope}
              onUserInteraction={ensureInteracted}
            />
          )}

          {currentScene === 'envelope' && (
            <EnvelopeScene
              key={`envelope-scene-${envelopeCycle}`}
              onOpenComplete={handleGoToLetter}
              onUserInteraction={ensureInteracted}
            />
          )}

          {currentScene === 'letter' && (
            <LetterScene
              key={`letter-scene-${letterCycle}`}
              onBackToCake={handleBackToCake}
              onBackToEnvelope={handleBackToEnvelope}
              onUserInteraction={ensureInteracted}
            />
          )}
        </AnimatePresence>
      </main>

      <AudioStudioModal
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        currentScene={currentScene}
        settings={settings}
        onUpdateSettings={updateSettings}
        composer={composer}
        onChangeComposer={setComposer}
        tracks={tracks}
        tracksLoading={tracksLoading}
        tracksError={tracksError}
        onRefreshTracks={refreshTracks}
      />
    </div>
  );
}
