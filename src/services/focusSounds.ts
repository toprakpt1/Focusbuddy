import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import * as DocumentPicker from 'expo-document-picker';
import type { FocusSoundId } from '../stores/useSettingsStore';

const SAMPLE_RATE = 8000;

function base64Encode(bytes: Uint8Array): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
        const a = bytes[i];
        const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
        const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
        const triple = (a << 16) | (b << 8) | c;
        out += chars[(triple >> 18) & 0x3f];
        out += chars[(triple >> 12) & 0x3f];
        out += i + 1 < bytes.length ? chars[(triple >> 6) & 0x3f] : '=';
        out += i + 2 < bytes.length ? chars[triple & 0x3f] : '=';
    }
    return out;
}

function samplesToWavBase64(samples: Float32Array): string {
    const dataLen = samples.length * 2;
    const buf = new Uint8Array(44 + dataLen);
    const view = new DataView(buf.buffer);
    const writeAscii = (offset: number, s: string) => {
        for (let i = 0; i < s.length; i++) buf[offset + i] = s.charCodeAt(i);
    };
    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + dataLen, true);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, SAMPLE_RATE, true);
    view.setUint32(28, SAMPLE_RATE * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(36, 'data');
    view.setUint32(40, dataLen, true);
    for (let i = 0; i < samples.length; i++) {
        const clamped = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
    }
    return base64Encode(buf);
}

function sineSample(freq: number, t: number): number {
    return Math.sin(2 * Math.PI * freq * t);
}

function generateSamples(sound: FocusSoundId): Float32Array | null {
    if (sound === 'chime') {
        // 880 → 1320 Hz arpej, ~0.6s
        const total = Math.floor(SAMPLE_RATE * 0.6);
        const out = new Float32Array(total);
        const half = Math.floor(total / 2);
        for (let i = 0; i < total; i++) {
            const t = i / SAMPLE_RATE;
            const secondHalf = i >= half;
            const local = secondHalf ? (i - half) / SAMPLE_RATE : t;
            const freq = secondHalf ? 1320 : 880;
            const env = Math.exp(-4 * local);
            out[i] = sineSample(freq, t) * env * 0.6;
        }
        return out;
    }
    if (sound === 'bell') {
        // 660 Hz + harmonik, uzun decay ~1.2s
        const total = Math.floor(SAMPLE_RATE * 1.2);
        const out = new Float32Array(total);
        for (let i = 0; i < total; i++) {
            const t = i / SAMPLE_RATE;
            const env = Math.exp(-3 * t);
            out[i] =
                (sineSample(660, t) * 0.5 +
                    sineSample(1320, t) * 0.2 +
                    sineSample(1980, t) * 0.1) *
                env;
        }
        return out;
    }
    if (sound === 'bird') {
        // 3 cıvıl: 2000 → 3000 Hz sweep, ~0.9s
        const total = Math.floor(SAMPLE_RATE * 0.9);
        const out = new Float32Array(total);
        const chirpLen = Math.floor(total / 3);
        for (let i = 0; i < total; i++) {
            const idx = i % chirpLen;
            const frac = idx / chirpLen;
            const freq = 2000 + 1000 * frac;
            const t = idx / SAMPLE_RATE;
            const env = Math.sin(Math.PI * frac);
            out[i] = sineSample(freq, t) * env * 0.55;
        }
        return out;
    }
    return null;
}

async function ensureCachedFile(sound: FocusSoundId): Promise<string | null> {
    const samples = generateSamples(sound);
    if (!samples) return null;
    try {
        const cacheDir = FileSystem.cacheDirectory;
        if (!cacheDir) return null;
        const uri = `${cacheDir}focus-sound-${sound}.wav`;
        const info = await FileSystem.getInfoAsync(uri);
        if (!info.exists) {
            await FileSystem.writeAsStringAsync(uri, samplesToWavBase64(samples), {
                encoding: FileSystem.EncodingType.Base64,
            });
        }
        return uri;
    } catch (e) {
        console.warn('[focusSounds] cache failed', e);
        return null;
    }
}

async function playUri(uri: string, unloadAfterMs: number): Promise<void> {
    let loaded: Audio.Sound | null = null;
    try {
        const { sound: created } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
        loaded = created;
    } catch (e) {
        console.warn('[focusSounds] play failed', e);
    } finally {
        if (loaded) {
            setTimeout(() => {
                loaded?.unloadAsync().catch(() => {});
            }, unloadAfterMs);
        }
    }
}

async function playCachedSound(sound: FocusSoundId): Promise<void> {
    const uri = await ensureCachedFile(sound);
    if (!uri) return;
    // shouldPlay:true zaten çalıyor, ikinci playAsync gerekmez (double trigger fix)
    // kısa gecikme sonrası unload - ses bitmeden kesilmesin
    await playUri(uri, 1500);
}

export async function playFocusSound(sound: FocusSoundId, customUri?: string | null): Promise<void> {
    if (sound === 'default') return;
    try {
        if (sound === 'custom') {
            if (!customUri) return;
            // kullanıcı dosyası uzun olabilir — 30sn sonra bırak
            await playUri(customUri, 30000);
            return;
        }
        await playCachedSound(sound);
    } catch (e) {
        console.warn('[focusSounds] failed', e);
    }
}

export async function previewFocusSound(sound: FocusSoundId, customUri?: string | null): Promise<void> {
    return playFocusSound(sound, customUri);
}

const CUSTOM_FILE_PREFIX = 'custom-focus-sound.';
const MAX_CUSTOM_BYTES = 10 * 1024 * 1024;

/** Premium: cihazdan ses dosyası seçip kalıcı alana kopyalar. İptalde null döner, hatada throw. */
export async function pickCustomFocusSound(): Promise<{ uri: string; name: string } | null> {
    const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true });
    if (res.canceled || !res.assets?.length) return null;
    const asset = res.assets[0];
    if (asset.size != null && asset.size > MAX_CUSTOM_BYTES) {
        throw new Error('too_large');
    }
    const dir = FileSystem.documentDirectory;
    if (!dir) throw new Error('no_storage');
    const rawExt = (asset.name?.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'mp3';
    try {
        const entries = await FileSystem.readDirectoryAsync(dir);
        await Promise.all(
            entries.filter((e) => e.startsWith(CUSTOM_FILE_PREFIX)).map((e) => FileSystem.deleteAsync(dir + e, { idempotent: true }).catch(() => {}))
        );
    } catch {
        // liste okunamazsa devam et — copy üzerine yazar
    }
    const dest = `${dir}${CUSTOM_FILE_PREFIX}${rawExt}`;
    await FileSystem.copyAsync({ from: asset.uri, to: dest });
    return { uri: dest, name: asset.name?.trim().slice(0, 60) || `custom.${rawExt}` };
}

export async function deleteCustomFocusSoundFile(uri: string): Promise<void> {
    try {
        await FileSystem.deleteAsync(uri, { idempotent: true });
    } catch {
        // dosya yoksa sorun değil
    }
}
