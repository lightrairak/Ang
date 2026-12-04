import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Mic,
  Pause,
  Pencil,
  Play,
  Save,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { AudioTrackMetadata, StoredAudioTrack } from '../../types/birthday';
import {
  deleteAudioTrack,
  getAudioTrack,
  probeAudioDuration,
  renameAudioTrack,
  saveAudioTrack,
} from '../../utils/indexedDb';

interface AudioLibraryTabProps {
  tracks: AudioTrackMetadata[];
  tracksLoading: boolean;
  tracksError: string | null;
  onRefreshTracks: () => Promise<void>;
}

const ACCEPTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.ogg'];

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function isSupportedAudioFile(file: File): boolean {
  const lower = file.name.toLowerCase();
  const extMatch = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  const mimeMatch = [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/wave',
    'audio/x-wav',
    'audio/mp4',
    'audio/m4a',
    'audio/x-m4a',
    'audio/aac',
    'audio/ogg',
  ].includes(file.type.toLowerCase());
  return extMatch || mimeMatch;
}

export const AudioLibraryTab: React.FC<AudioLibraryTabProps> = ({
  tracks,
  tracksLoading,
  tracksError,
  onRefreshTracks,
}) => {
  const [uploadBusy, setUploadBusy] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [recordingName, setRecordingName] = useState('');
  const [previewRecordingPlaying, setPreviewRecordingPlaying] = useState(false);

  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    isSupported: recorderSupported,
    isRecording,
    elapsedSeconds,
    errorMessage: recorderError,
    recordedBlob,
    recordedMimeType,
    startRecording,
    stopRecording,
    clearRecorded,
  } = useAudioRecorder();

  const stopPreviewAudio = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.onended = null;
      previewAudioRef.current.onerror = null;
      previewAudioRef.current.src = '';
      previewAudioRef.current = null;
    }
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPlayingTrackId(null);
    setPreviewRecordingPlaying(false);
  };

  useEffect(() => {
    return () => {
      stopPreviewAudio();
    };
  }, []);

  useEffect(() => {
    if (recordedBlob && !recordingName) {
      const now = new Date();
      const timeLabel = `${String(now.getHours()).padStart(2, '0')}.${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      setRecordingName(`เสียงอวยพร (${timeLabel})`);
    }
  }, [recordedBlob, recordingName]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    setStatusError(null);
    setUploadBusy(true);

    try {
      const unsupported: string[] = [];
      for (const file of files) {
        if (!isSupportedAudioFile(file)) {
          unsupported.push(file.name);
          continue;
        }
        const duration = await probeAudioDuration(file);
        const cleanName = file.name.replace(/\.[^/.]+$/, '') || file.name;
        const track: StoredAudioTrack = {
          id: `trk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          name: cleanName,
          mimeType: file.type || 'audio/mpeg',
          size: file.size,
          duration,
          sourceType: 'upload',
          createdAt: Date.now(),
          blob: file,
        };
        await saveAudioTrack(track);
      }

      if (unsupported.length > 0) {
        setStatusError(
          `ไฟล์ที่ไม่รองรับ (${unsupported.join(', ')}) — รองรับเฉพาะ MP3, WAV, M4A และ OGG`
        );
      }
      await onRefreshTracks();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'อัปโหลดไฟล์เสียงไม่สำเร็จ');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleSaveRecording = async () => {
    if (!recordedBlob) return;
    setStatusError(null);
    setUploadBusy(true);
    try {
      const duration = (await probeAudioDuration(recordedBlob)) || elapsedSeconds;
      const track: StoredAudioTrack = {
        id: `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        name: recordingName.trim() || 'เสียงอวยพรที่อัดไว้',
        mimeType: recordedMimeType,
        size: recordedBlob.size,
        duration,
        sourceType: 'recording',
        createdAt: Date.now(),
        blob: recordedBlob,
      };
      await saveAudioTrack(track);
      stopPreviewAudio();
      clearRecorded();
      setRecordingName('');
      await onRefreshTracks();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'บันทึกเสียงที่อัดไม่สำเร็จ');
    } finally {
      setUploadBusy(false);
    }
  };

  const handlePreviewRecorded = async () => {
    if (!recordedBlob) return;
    if (previewRecordingPlaying) {
      stopPreviewAudio();
      return;
    }
    stopPreviewAudio();
    const url = URL.createObjectURL(recordedBlob);
    previewUrlRef.current = url;
    const audio = new Audio(url);
    previewAudioRef.current = audio;
    audio.onended = () => stopPreviewAudio();
    audio.onerror = () => {
      stopPreviewAudio();
      setStatusError('ไม่สามารถเล่นเสียงตัวอย่างได้');
    };
    setPreviewRecordingPlaying(true);
    try {
      await audio.play();
    } catch {
      stopPreviewAudio();
    }
  };

  const handleTogglePlayTrack = async (trackId: string) => {
    if (playingTrackId === trackId) {
      stopPreviewAudio();
      return;
    }
    stopPreviewAudio();
    setStatusError(null);

    try {
      const fullTrack = await getAudioTrack(trackId);
      if (!fullTrack) {
        setStatusError('ไม่พบไฟล์เสียงในคลัง');
        return;
      }
      const url = URL.createObjectURL(fullTrack.blob);
      previewUrlRef.current = url;
      const audio = new Audio(url);
      previewAudioRef.current = audio;
      audio.onended = () => stopPreviewAudio();
      audio.onerror = () => {
        stopPreviewAudio();
        setStatusError('ไม่สามารถเล่นไฟล์เสียงนี้ได้ในเบราว์เซอร์ปัจจุบัน');
      };
      setPlayingTrackId(trackId);
      await audio.play();
    } catch {
      stopPreviewAudio();
      setStatusError('เกิดข้อผิดพลาดระหว่างเปิดฟังเสียง');
    }
  };

  const handleSaveRename = async (id: string) => {
    if (!editingName.trim()) {
      setEditingId(null);
      return;
    }
    try {
      await renameAudioTrack(id, editingName.trim());
      setEditingId(null);
      await onRefreshTracks();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'เปลี่ยนชื่อไม่สำเร็จ');
    }
  };

  const handleDelete = async (id: string) => {
    if (playingTrackId === id) {
      stopPreviewAudio();
    }
    try {
      await deleteAudioTrack(id);
      await onRefreshTracks();
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'ลบไฟล์ไม่สำเร็จ');
    }
  };

  return (
    <div className="space-y-4">
      {(statusError || tracksError || recorderError) && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800 flex items-start justify-between gap-2"
        >
          <span>{statusError || tracksError || recorderError}</span>
          <button
            type="button"
            onClick={() => setStatusError(null)}
            className="p-1 rounded-lg hover:bg-rose-100 shrink-0"
            aria-label="ปิดข้อความแจ้งเตือน"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload & Record Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Multi-file Upload */}
        <div className="rounded-2xl bg-white border border-pink-100 p-4 shadow-xs flex flex-col justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#5A3B4D]">อัปโหลดไฟล์เพลง / เสียง</h3>
            <p className="text-xs text-[#5A3B4D]/70 mt-1">
              รองรับ MP3, WAV, M4A, OGG เลือกได้หลายไฟล์พร้อมกัน
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".mp3,.wav,.m4a,.ogg,audio/mpeg,audio/wav,audio/mp4,audio/ogg"
            multiple
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadBusy}
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-[#C84B82] border border-pink-200 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-55"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>{uploadBusy ? 'กำลังบันทึกไฟล์...' : 'เลือกไฟล์เสียงจากเครื่อง'}</span>
          </button>
        </div>

        {/* Voice Recorder */}
        <div className="rounded-2xl bg-white border border-pink-100 p-4 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#5A3B4D]">อัดเสียงพูดหรือร้องเพลง</h3>
              <p className="text-xs text-[#5A3B4D]/70 mt-1">
                บันทึกเสียงส่งให้ซาเนีย เก็บไว้ในเครื่องอย่างปลอดภัย
              </p>
            </div>
            {isRecording && (
              <span className="text-xs font-bold tabular-nums text-[#C84B82]">
                {formatSeconds(elapsedSeconds)}
              </span>
            )}
          </div>

          {!isRecording ? (
            <button
              type="button"
              disabled={!recorderSupported || uploadBusy}
              onClick={() => void startRecording()}
              className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#C84B82] hover:brightness-105 text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Mic className="w-4 h-4 shrink-0" />
              <span>เริ่มอัดเสียง</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#5A3B4D] hover:bg-[#462C3B] text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-all"
            >
              <Square className="w-4 h-4 fill-current shrink-0" />
              <span>หยุดอัดเสียง ({formatSeconds(elapsedSeconds)})</span>
            </button>
          )}
        </div>
      </div>

      {/* Pending Recording Review & Save */}
      {recordedBlob && (
        <div className="rounded-2xl bg-[#FFF6FA] border border-pink-200 p-4 space-y-3">
          <p className="text-xs font-semibold text-[#C84B82]">
            อัดเสียงเรียบร้อยแล้ว · ตั้งชื่อและบันทึกเข้าคลังเสียงได้เลย
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={recordingName}
              onChange={(e) => setRecordingName(e.target.value)}
              placeholder="ตั้งชื่อเสียงที่อัด..."
              className="flex-1 min-h-[42px] rounded-xl border border-pink-200 bg-white px-3 py-2 text-sm text-[#5A3B4D] focus:outline-2 focus:outline-[#C84B82]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handlePreviewRecorded()}
                className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-pink-200 text-[#5A3B4D] text-xs font-medium inline-flex items-center gap-1.5"
              >
                {previewRecordingPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>หยุด</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>ฟังตัวอย่าง</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={uploadBusy}
                onClick={() => void handleSaveRecording()}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#C84B82] text-white text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>บันทึก</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopPreviewAudio();
                  clearRecorded();
                  setRecordingName('');
                }}
                className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-slate-200 text-slate-500 flex items-center justify-center"
                aria-label="ยกเลิกเสียงที่อัด"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Saved Tracks List */}
      <div className="rounded-2xl bg-white border border-pink-100 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[#5A3B4D]">
            คลังเสียงที่บันทึกไว้ ({tracks.length})
          </h3>
        </div>

        {tracksLoading ? (
          <p className="text-xs sm:text-sm text-[#5A3B4D]/70 py-4 text-center">
            กำลังโหลดคลังเสียง...
          </p>
        ) : tracks.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#5A3B4D]/65 py-6 text-center">
            ยังไม่มีไฟล์เสียงในคลัง ลองอัปโหลดเพลงโปรดหรืออัดเสียงอวยพรให้ซาเนียดูนะ
          </p>
        ) : (
          <ul className="divide-y divide-pink-100">
            {tracks.map((track) => {
              const isPlayingThis = playingTrackId === track.id;
              const isEditingThis = editingId === track.id;

              return (
                <li
                  key={track.id}
                  className="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => void handleTogglePlayTrack(track.id)}
                      className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center transition-colors shrink-0 ${
                        isPlayingThis
                          ? 'bg-[#C84B82] text-white'
                          : 'bg-pink-50 text-[#C84B82] hover:bg-pink-100'
                      }`}
                      aria-label={isPlayingThis ? `หยุดฟัง ${track.name}` : `ฟังตัวอย่าง ${track.name}`}
                    >
                      {isPlayingThis ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      {isEditingThis ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                void handleSaveRename(track.id);
                              } else if (e.key === 'Escape') {
                                setEditingId(null);
                              }
                            }}
                            autoFocus
                            className="w-full min-h-[36px] rounded-lg border border-pink-300 px-2.5 py-1 text-sm text-[#5A3B4D] focus:outline-2 focus:outline-[#C84B82]"
                          />
                          <button
                            type="button"
                            onClick={() => void handleSaveRename(track.id)}
                            className="min-h-[36px] min-w-[36px] rounded-lg bg-[#C84B82] text-white flex items-center justify-center"
                            aria-label="บันทึกชื่อใหม่"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm font-medium text-[#5A3B4D] truncate">
                            {track.name}
                          </p>
                          <p className="text-xs text-[#5A3B4D]/65 tabular-nums">
                            {track.sourceType === 'recording' ? 'อัดเสียง' : 'อัปโหลด'}
                            {' · '}
                            {track.duration > 0 ? formatSeconds(track.duration) : 'พร้อมใช้งาน'}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {!isEditingThis && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(track.id);
                          setEditingName(track.name);
                        }}
                        className="min-h-[40px] min-w-[40px] rounded-xl text-[#5A3B4D]/70 hover:text-[#C84B82] hover:bg-pink-50 flex items-center justify-center transition-colors"
                        aria-label={`เปลี่ยนชื่อ ${track.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(track.id)}
                        className="min-h-[40px] min-w-[40px] rounded-xl text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors"
                        aria-label={`ลบ ${track.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
