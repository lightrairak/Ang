import React, { useState } from 'react';
import { Check, Copy, Play, Square, Sparkles } from 'lucide-react';
import { audioEngine } from '../../services/audioEngine';
import {
  AudioSettings,
  AudioTrackMetadata,
  CelebrationRepeat,
  CelebrationSource,
  ComposerState,
  RepeatCount,
  SceneAudioSource,
  SceneId,
} from '../../types/birthday';

interface SceneAudioTabProps {
  settings: AudioSettings;
  composer: ComposerState;
  tracks: AudioTrackMetadata[];
  currentScene: SceneId;
  onUpdateSettings: (updater: (prev: AudioSettings) => AudioSettings, restartActiveScene?: boolean) => void;
}

const SCENE_META: Array<{ id: SceneId; title: string; subtitle: string }> = [
  { id: 'cake', title: '1. หน้าเค้กวันเกิด', subtitle: 'ช่วงอธิษฐานและเป่าเทียน 16 เล่ม' },
  { id: 'envelope', title: '2. หน้าซองจดหมาย', subtitle: 'ช่วงเปิดซองจดหมายสีชมพู 3D' },
  { id: 'letter', title: '3. หน้าจดหมายอวยพร', subtitle: 'ช่วงอ่านข้อความวันเกิดถึงซาเนีย' },
];

const SOURCE_OPTIONS: Array<{ value: SceneAudioSource; label: string }> = [
  { value: 'music_box', label: 'เพลงวันเกิดกล่องดนตรี' },
  { value: 'custom_melody', label: 'ทำนองที่แต่งเอง' },
  { value: 'library', label: 'เสียงจากคลังที่อัปโหลด' },
  { value: 'muted', label: 'ปิดเสียง' },
];

const REPEAT_OPTIONS: Array<{ value: RepeatCount; label: string }> = [
  { value: 1, label: '1 ครั้ง' },
  { value: 2, label: '2 ครั้ง' },
  { value: 3, label: '3 ครั้ง' },
  { value: 5, label: '5 ครั้ง' },
  { value: 'infinite', label: 'วนซ้ำ ∞' },
];

const CELEBRATION_SOURCES: Array<{ value: CelebrationSource; label: string }> = [
  { value: 'chime', label: 'กระดิ่งฉลอง' },
  { value: 'library', label: 'เสียงจากคลัง' },
  { value: 'silent', label: 'เงียบ' },
];

const CELEBRATION_REPEATS: CelebrationRepeat[] = [1, 2, 3];

export const SceneAudioTab: React.FC<SceneAudioTabProps> = ({
  settings,
  composer,
  tracks,
  currentScene,
  onUpdateSettings,
}) => {
  const [testingKey, setTestingKey] = useState<string | null>(null);
  const [appliedFlashScene, setAppliedFlashScene] = useState<SceneId | null>(null);

  const handleTestScene = async (sceneId: SceneId) => {
    if (testingKey === sceneId) {
      audioEngine.stopAll();
      setTestingKey(null);
      return;
    }
    const cfg = settings.scenes[sceneId];
    if (cfg.source === 'muted') return;
    setTestingKey(sceneId);
    await audioEngine.unlock();
    audioEngine.setMuted(false);
    await audioEngine.playSceneConfig(cfg, composer, () => {
      setTestingKey((cur) => (cur === sceneId ? null : cur));
    });
  };

  const handleTestCelebration = async () => {
    if (testingKey === 'celebration') {
      audioEngine.stopCelebration();
      setTestingKey(null);
      return;
    }
    if (settings.celebration.source === 'silent') return;
    setTestingKey('celebration');
    await audioEngine.unlock();
    audioEngine.setMuted(false);
    await audioEngine.playCelebration(settings.celebration);
    window.setTimeout(() => {
      setTestingKey((cur) => (cur === 'celebration' ? null : cur));
    }, 1500 * settings.celebration.repeatCount);
  };

  const handleApplyToAll = (sourceSceneId: SceneId) => {
    const template = settings.scenes[sourceSceneId];
    onUpdateSettings(
      (prev) => ({
        ...prev,
        scenes: {
          cake: { ...template },
          envelope: { ...template },
          letter: { ...template },
        },
      }),
      true
    );
    setAppliedFlashScene(sourceSceneId);
    window.setTimeout(() => {
      setAppliedFlashScene((cur) => (cur === sourceSceneId ? null : cur));
    }, 1800);
  };

  return (
    <div className="space-y-5">
      {/* 3 Independent Scene Configs */}
      <div className="space-y-4">
        {SCENE_META.map((scene) => {
          const cfg = settings.scenes[scene.id];
          const isTesting = testingKey === scene.id;
          const isApplied = appliedFlashScene === scene.id;
          const isCurrent = currentScene === scene.id;

          return (
            <div
              key={scene.id}
              className="rounded-2xl bg-white border border-pink-100 p-4 shadow-xs space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#5A3B4D]">
                    {scene.title}
                    {isCurrent && (
                      <span className="ml-2 text-xs font-medium text-[#C84B82]">
                        · กำลังเปิดอยู่
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-[#5A3B4D]/70 mt-0.5">{scene.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleTestScene(scene.id)}
                  disabled={cfg.source === 'muted'}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                    isTesting
                      ? 'bg-[#5A3B4D] text-white'
                      : 'bg-pink-50 text-[#C84B82] hover:bg-pink-100 border border-pink-200 disabled:opacity-45 disabled:cursor-not-allowed'
                  }`}
                >
                  {isTesting ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>หยุดฟัง</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>ทดลองฟัง</span>
                    </>
                  )}
                </button>
              </div>

              {/* Source Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SOURCE_OPTIONS.map((opt) => {
                  const active = cfg.source === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onUpdateSettings(
                          (prev) => ({
                            ...prev,
                            scenes: {
                              ...prev.scenes,
                              [scene.id]: {
                                ...prev.scenes[scene.id],
                                source: opt.value,
                                libraryTrackId:
                                  opt.value === 'library' &&
                                  !prev.scenes[scene.id].libraryTrackId &&
                                  tracks.length > 0
                                    ? tracks[0].id
                                    : prev.scenes[scene.id].libraryTrackId,
                              },
                            },
                          }),
                          scene.id === currentScene
                        );
                      }}
                      className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-medium border text-center transition-all ${
                        active
                          ? 'bg-[#C84B82] text-white border-[#C84B82] shadow-xs'
                          : 'bg-[#FFF9FC] text-[#5A3B4D] border-pink-100 hover:bg-pink-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Library Track Picker if library source selected */}
              {cfg.source === 'library' && (
                <div className="pt-1">
                  {tracks.length === 0 ? (
                    <p className="text-xs text-[#C84B82] bg-pink-50/70 rounded-xl px-3 py-2">
                      ยังไม่มีไฟล์ในคลังเสียง กรุณาไปที่แท็บ &ldquo;ใส่เสียง&rdquo; เพื่ออัปโหลดหรืออัดเสียงก่อนนะ
                    </p>
                  ) : (
                    <label className="block text-xs text-[#5A3B4D]/80">
                      <span className="block mb-1 font-medium">เลือกไฟล์เสียงจากคลัง:</span>
                      <select
                        value={cfg.libraryTrackId ?? ''}
                        onChange={(e) => {
                          const trackId = e.target.value || null;
                          onUpdateSettings(
                            (prev) => ({
                              ...prev,
                              scenes: {
                                ...prev.scenes,
                                [scene.id]: {
                                  ...prev.scenes[scene.id],
                                  libraryTrackId: trackId,
                                },
                              },
                            }),
                            scene.id === currentScene
                          );
                        }}
                        className="w-full min-h-[42px] rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs sm:text-sm text-[#5A3B4D] focus:outline-2 focus:outline-[#C84B82]"
                      >
                        {tracks.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.sourceType === 'recording' ? 'อัดเสียง' : 'อัปโหลด'})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              )}

              {/* Repeat Count & Apply To All */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-[#5A3B4D]/75 mr-1">จำนวนครั้ง:</span>
                  {REPEAT_OPTIONS.map((rep) => {
                    const active = cfg.repeatCount === rep.value;
                    return (
                      <button
                        key={String(rep.value)}
                        type="button"
                        disabled={cfg.source === 'muted'}
                        onClick={() => {
                          onUpdateSettings(
                            (prev) => ({
                              ...prev,
                              scenes: {
                                ...prev.scenes,
                                [scene.id]: {
                                  ...prev.scenes[scene.id],
                                  repeatCount: rep.value,
                                },
                              },
                            }),
                            scene.id === currentScene
                          );
                        }}
                        className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors tabular-nums ${
                          active
                            ? 'bg-[#5A3B4D] text-white'
                            : 'bg-pink-50/70 text-[#5A3B4D] hover:bg-pink-100 disabled:opacity-45'
                        }`}
                      >
                        {rep.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyToAll(scene.id)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium bg-purple-50 hover:bg-purple-100 text-[#6F4AA1] border border-purple-200/80 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {isApplied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>ใช้กับทุกหน้าแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>ใช้การตั้งค่านี้กับทุกหน้า</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Celebration Sound After Blowing Candles */}
      <div className="rounded-2xl bg-[#FFF7FB] border border-pink-200/80 p-4 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#C84B82] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>เสียงฉลองหลังเป่าเทียนสำเร็จ</span>
            </h3>
            <p className="text-xs text-[#5A3B4D]/75 mt-0.5">
              เล่นอัตโนมัติทันทีเมื่อเทียนทั้ง 16 เล่มดับลง
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleTestCelebration()}
            disabled={settings.celebration.source === 'silent'}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
              testingKey === 'celebration'
                ? 'bg-[#5A3B4D] text-white'
                : 'bg-white text-[#C84B82] hover:bg-pink-50 border border-pink-200 disabled:opacity-45'
            }`}
          >
            {testingKey === 'celebration' ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>หยุดฟัง</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>ทดลองฟัง</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {CELEBRATION_SOURCES.map((opt) => {
            const active = settings.celebration.source === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onUpdateSettings((prev) => ({
                    ...prev,
                    celebration: {
                      ...prev.celebration,
                      source: opt.value,
                      libraryTrackId:
                        opt.value === 'library' &&
                        !prev.celebration.libraryTrackId &&
                        tracks.length > 0
                          ? tracks[0].id
                          : prev.celebration.libraryTrackId,
                    },
                  }));
                }}
                className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                  active
                    ? 'bg-[#C84B82] text-white border-[#C84B82]'
                    : 'bg-white text-[#5A3B4D] border-pink-100 hover:bg-pink-50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {settings.celebration.source === 'library' && (
          <div>
            {tracks.length === 0 ? (
              <p className="text-xs text-[#C84B82] bg-white rounded-xl px-3 py-2 border border-pink-100">
                ยังไม่มีเสียงในคลังเสียง กรุณาอัปโหลดหรืออัดเสียงในแท็บ &ldquo;ใส่เสียง&rdquo;
              </p>
            ) : (
              <select
                value={settings.celebration.libraryTrackId ?? ''}
                onChange={(e) => {
                  const id = e.target.value || null;
                  onUpdateSettings((prev) => ({
                    ...prev,
                    celebration: {
                      ...prev.celebration,
                      libraryTrackId: id,
                    },
                  }));
                }}
                className="w-full min-h-[42px] rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs sm:text-sm text-[#5A3B4D]"
              >
                {tracks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#5A3B4D]/75">จำนวนครั้ง:</span>
          {CELEBRATION_REPEATS.map((count) => {
            const active = settings.celebration.repeatCount === count;
            return (
              <button
                key={count}
                type="button"
                disabled={settings.celebration.source === 'silent'}
                onClick={() => {
                  onUpdateSettings((prev) => ({
                    ...prev,
                    celebration: {
                      ...prev.celebration,
                      repeatCount: count,
                    },
                  }));
                }}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                  active
                    ? 'bg-[#5A3B4D] text-white'
                    : 'bg-white text-[#5A3B4D] border border-pink-100 hover:bg-pink-50 disabled:opacity-45'
                }`}
              >
                {count} ครั้ง
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
