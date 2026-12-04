import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileAudio, Music2, Sliders, X } from 'lucide-react';
import {
  AudioSettings,
  AudioTrackMetadata,
  ComposerState,
  SceneId,
} from '../../types/birthday';
import { AudioLibraryTab } from './AudioLibraryTab';
import { MusicComposerTab } from './MusicComposerTab';
import { SceneAudioTab } from './SceneAudioTab';

interface AudioStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentScene: SceneId;
  settings: AudioSettings;
  onUpdateSettings: (updater: (prev: AudioSettings) => AudioSettings, restartActiveScene?: boolean) => void;
  composer: ComposerState;
  onChangeComposer: React.Dispatch<React.SetStateAction<ComposerState>>;
  tracks: AudioTrackMetadata[];
  tracksLoading: boolean;
  tracksError: string | null;
  onRefreshTracks: () => Promise<void>;
}

type StudioTab = 'scenes' | 'composer' | 'library';

export const AudioStudioModal: React.FC<AudioStudioModalProps> = ({
  isOpen,
  onClose,
  currentScene,
  settings,
  onUpdateSettings,
  composer,
  onChangeComposer,
  tracks,
  tracksLoading,
  tracksError,
  onRefreshTracks,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('scenes');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="audio-studio-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#3B2231]/40 backdrop-blur-xs"
          />

          {/* Bottom Sheet (Mobile) / Centered Modal (Desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full md:max-w-3xl max-h-[92dvh] md:max-h-[86dvh] bg-[#FFF8FC] border-t md:border border-pink-200 rounded-t-3xl md:rounded-3xl shadow-[0_24px_60px_rgba(90,59,77,0.28)] flex flex-col overflow-hidden"
          >
            {/* Mobile Drag Handle */}
            <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-pink-200" />
            </div>

            {/* Modal Header */}
            <div className="px-4 sm:px-6 pt-2 pb-3 md:py-4 border-b border-pink-100 bg-white/80 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2
                  id="audio-studio-title"
                  className="font-display text-lg sm:text-xl font-bold text-[#C84B82]"
                >
                  Audio Studio 🎵
                </h2>
                <p className="text-xs text-[#5A3B4D]/70">
                  ตั้งค่าเสียงเพลงแต่ละฉาก แต่งทำนองเอง หรืออัปโหลดเสียงอวยพร
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-pink-50 hover:bg-pink-100 text-[#5A3B4D] flex items-center justify-center transition-colors"
                aria-label="ปิด Audio Studio"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Tabs Navigation */}
            <div className="px-4 sm:px-6 py-2.5 bg-white/60 border-b border-pink-100 shrink-0">
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-pink-100/60 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('scenes')}
                  className={`min-h-[40px] px-2 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                    activeTab === 'scenes'
                      ? 'bg-white text-[#C84B82] shadow-xs'
                      : 'text-[#5A3B4D] hover:text-[#C84B82]'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">เลือกตอน &amp; ครั้ง</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('composer')}
                  className={`min-h-[40px] px-2 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                    activeTab === 'composer'
                      ? 'bg-white text-[#C84B82] shadow-xs'
                      : 'text-[#5A3B4D] hover:text-[#C84B82]'
                  }`}
                >
                  <Music2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">แต่งทำนองเอง</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('library')}
                  className={`min-h-[40px] px-2 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                    activeTab === 'library'
                      ? 'bg-white text-[#C84B82] shadow-xs'
                      : 'text-[#5A3B4D] hover:text-[#C84B82]'
                  }`}
                >
                  <FileAudio className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">ใส่เสียง</span>
                </button>
              </div>
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {activeTab === 'scenes' && (
                <SceneAudioTab
                  settings={settings}
                  composer={composer}
                  tracks={tracks}
                  currentScene={currentScene}
                  onUpdateSettings={onUpdateSettings}
                />
              )}

              {activeTab === 'composer' && (
                <MusicComposerTab
                  composer={composer}
                  onChangeComposer={onChangeComposer}
                />
              )}

              {activeTab === 'library' && (
                <AudioLibraryTab
                  tracks={tracks}
                  tracksLoading={tracksLoading}
                  tracksError={tracksError}
                  onRefreshTracks={onRefreshTracks}
                />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
