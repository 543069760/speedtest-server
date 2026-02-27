import { useState, useCallback, useRef } from 'react';  
import type { TestPhase, SpeedDataPoint, PingDataPoint, SpeedStats } from '@/types';  
  
interface UseSpeedTestOptions {  
  testSize: number;  
  threadCount?: number;  
  onPingProgress?: (data: PingDataPoint) => void;  
  onPingComplete?: (ping: number, jitter: number) => void;  
  onWarmupStart?: () => void;  
  onWarmupComplete?: () => void;  
  onDownloadProgress?: (data: SpeedDataPoint, stats: SpeedStats) => void;  
  onDownloadComplete?: (speed: number, peak: number) => void;  
  onUploadProgress?: (data: SpeedDataPoint, stats: SpeedStats) => void;  
  onUploadComplete?: (speed: number, peak: number) => void;  
}  
  
interface UseSpeedTestReturn {  
  phase: TestPhase;  
  ping: number;  
  jitter: number;  
  downloadStats: SpeedStats;  
  uploadStats: SpeedStats;  
  downloadData: SpeedDataPoint[];  
  uploadData: SpeedDataPoint[];  
  downloadProgress: number;  
  uploadProgress: number;  
  pingData: PingDataPoint[];  
  startTest: () => void;  
  resetTest: () => void;  
  isRunning: boolean;  
}  
  
const getApiUrl = (path: string) => `${window.location.origin}${path}`;  
  
async function measurePing(): Promise<number> {  
  const start = performance.now();  
  try {  
    await fetch(getApiUrl(`/api/ping?nocache=${Date.now()}`), {  
      method: 'HEAD',  
      cache: 'no-store',  
    });  
  } catch {  
    // Fallback  
  }  
  return performance.now() - start;  
}  
  
function calculateJitter(pings: number[]): number {  
  if (pings.length < 2) return 0;  
  const diffs: number[] = [];  
  for (let i = 1; i < pings.length; i++) {  
    diffs.push(Math.abs(pings[i] - pings[i - 1]));  
  }  
  return diffs.reduce((a, b) => a + b, 0) / diffs.length;  
}  
  
async function downloadThread(  
  testSize: number,  
  duration: number,  
  onProgress: (bytes: number, elapsed: number) => void,  
  signal: AbortSignal  
): Promise<void> {  
  const startTime = performance.now();  
  let loadedBytes = 0;  
  const bytesPerRequest = Math.floor(testSize * 1024 * 1024);  
  
  try {  
    while (performance.now() - startTime < duration * 1000) {  
      if (signal.aborted) break;  
  
      const response = await fetch(  
        getApiUrl(`/api/download?bytes=${bytesPerRequest}&t=${Date.now()}`),  
        { method: 'GET', cache: 'no-store', signal }  
      );  
  
      if (!response.ok) throw new Error(`Download failed: ${response.status}`);  
      if (!response.body) throw new Error('No response body');  
  
      const reader = response.body.getReader();  
      while (true) {  
        if (signal.aborted) break;  
        const { done, value } = await reader.read();  
        if (done) break;  
        loadedBytes += value.length;  
        const elapsed = (performance.now() - startTime) / 1000;  
        onProgress(loadedBytes, elapsed);  
      }  
    }  
  } catch (err) {  
    if ((err as Error).name !== 'AbortError') {  
      console.error('Download thread error:', err);  
    }  
  }  
}  
  
async function uploadThread(  
  chunkSize: number,  
  duration: number,  
  onProgress: (bytes: number, elapsed: number) => void,  
  signal: AbortSignal  
): Promise<void> {  
  const startTime = performance.now();  
  let uploadedBytes = 0;  
  
  const data = new Uint8Array(chunkSize);  
  for (let i = 0; i < chunkSize; i++) {  
    data[i] = Math.floor(Math.random() * 256);  
  }  
  
  try {  
    while (performance.now() - startTime < duration * 1000) {  
      if (signal.aborted) break;  
  
      const response = await fetch(getApiUrl(`/api/upload?t=${Date.now()}`), {  
        method: 'PUT',  
        body: data,  
        cache: 'no-store',  
        headers: { 'Content-Type': 'application/octet-stream' },  
        signal,  
      });  
  
      if (response.ok) {  
        uploadedBytes += chunkSize;  
        const elapsed = (performance.now() - startTime) / 1000;  
        onProgress(uploadedBytes, elapsed);  
      }  
    }  
  } catch (err) {  
    if ((err as Error).name !== 'AbortError') {  
      console.error('Upload thread error:', err);  
    }  
  }  
}  
  
export function useSpeedTest(options: UseSpeedTestOptions): UseSpeedTestReturn {  
  const {  
    testSize,  
    threadCount = 4,  
    onPingProgress,  
    onPingComplete,  
    onWarmupStart,  
    onWarmupComplete,  
    onDownloadProgress,  
    onDownloadComplete,  
    onUploadProgress,  
    onUploadComplete,  
  } = options;  
  
  const [phase, setPhase] = useState<TestPhase>('idle');  
  const [ping, setPing] = useState(0);  
  const [jitter, setJitter] = useState(0);  
  const [pingData, setPingData] = useState<PingDataPoint[]>([]);  
  const [downloadStats, setDownloadStats] = useState<SpeedStats>({ average: 0, peak: 0, current: 0 });  
  const [uploadStats, setUploadStats] = useState<SpeedStats>({ average: 0, peak: 0, current: 0 });  
  const [downloadData, setDownloadData] = useState<SpeedDataPoint[]>([]);  
  const [uploadData, setUploadData] = useState<SpeedDataPoint[]>([]);  
  const [downloadProgress, setDownloadProgress] = useState(0);  
  const [uploadProgress, setUploadProgress] = useState(0);  
  
  const abortControllerRef = useRef<AbortController | null>(null);  
  const isRunningRef = useRef(false);  
  const downloadBytesRef = useRef(0);  
  const uploadBytesRef = useRef(0);  
  
  const resetTest = useCallback(() => {  
    if (abortControllerRef.current) {  
      abortControllerRef.current.abort();  
    }  
    isRunningRef.current = false;  
    downloadBytesRef.current = 0;  
    uploadBytesRef.current = 0;  
    setPhase('idle');  
    setPing(0);  
    setJitter(0);  
    setPingData([]);  
    setDownloadStats({ average: 0, peak: 0, current: 0 });  
    setUploadStats({ average: 0, peak: 0, current: 0 });  
    setDownloadData([]);  
    setUploadData([]);  
    setDownloadProgress(0);  
    setUploadProgress(0);  
  }, []);  
  
  const runPingTest = useCallback(async () => {  
    setPhase('ping');  
    const measurements: number[] = [];  
    const pingPoints: PingDataPoint[] = [];  
  
    for (let i = 0; i < 10; i++) {  
      if (!isRunningRef.current) break;  
      const pingTime = await measurePing();  
      measurements.push(pingTime);  
      const point = { time: i * 0.5, latency: pingTime };  
      pingPoints.push(point);  
      setPingData([...pingPoints]);  
      onPingProgress?.(point);  
      await new Promise((resolve) => setTimeout(resolve, 200));  
    }  
  
    measurements.sort((a, b) => a - b);  
    const medianPing = measurements[Math.floor(measurements.length / 2)];  
    const jitterValue = calculateJitter(measurements);  
  
    setPing(Math.round(medianPing));  
    setJitter(Number(jitterValue.toFixed(1)));  
    onPingComplete?.(medianPing, jitterValue);  
  }, [onPingProgress, onPingComplete]);  
  
  const runWarmup = useCallback(async () => {  
    setPhase('warmup');  
    onWarmupStart?.();  
  
    const warmupDuration = 1500;  
    const startTime = performance.now();  
  
    const warmupPromises = Array(threadCount)  
      .fill(null)  
      .map(async () => {  
        try {  
          await fetch(getApiUrl(`/api/download?bytes=1048576&warmup=${Date.now()}`), {  
            method: 'GET',  
            cache: 'no-store',  
          });  
        } catch {  
          // Ignore errors during warmup  
        }  
      });  
  
    await Promise.all(warmupPromises);  
  
    const elapsed = performance.now() - startTime;  
    if (elapsed < warmupDuration) {  
      await new Promise((resolve) => setTimeout(resolve, warmupDuration - elapsed));  
    }  
  
    onWarmupComplete?.();  
  }, [threadCount, onWarmupStart, onWarmupComplete]);  
  
  const runDownloadTest = useCallback(async () => {  
    setPhase('download');  
    setDownloadData([]);  
    setDownloadProgress(0);  
    downloadBytesRef.current = 0;  
  
    const testDuration = 8000;  
    const startTime = performance.now();  
    const dataPoints: SpeedDataPoint[] = [];  
    let peakSpeed = 0;  
  
    abortControllerRef.current = new AbortController();  
    const { signal } = abortControllerRef.current;  
  
    const threadPromises: Promise<void>[] = [];  
  
    for (let i = 0; i < threadCount; i++) {  
      let lastBytes = 0;  
      threadPromises.push(  
        downloadThread(testSize, testDuration / 1000, (bytes) => {  
          const delta = bytes - lastBytes;  
          lastBytes = bytes;  
          downloadBytesRef.current += delta;  
        }, signal)  
      );  
    }  
  
    const updateInterval = setInterval(() => {  
      if (!isRunningRef.current || signal.aborted) {  
        clearInterval(updateInterval);  
        return;  
      }  
  
      const elapsed = (performance.now() - startTime) / 1000;  
      const progress = Math.min((elapsed / (testDuration / 1000)) * 100, 100);  
  
      // FIX: 进度达到100%时，主动abort所有线程并停止interval  
      if (progress >= 100) {  
        setDownloadProgress(100);
        abortControllerRef.current?.abort();  
        clearInterval(updateInterval);  
        return;  
      }  
  
      const totalBytes = downloadBytesRef.current;  
      const speed = elapsed > 0 ? (totalBytes * 8) / (elapsed * 1000000) : 0;  
  
      if (speed > peakSpeed) peakSpeed = speed;  
  
      const dataPoint: SpeedDataPoint = {  
        time: elapsed,  
        speed,  
        progress,  
        rawSpeed: speed,  
      };  
  
      dataPoints.push(dataPoint);  
      const recentPoints = dataPoints.slice(-60);  
  
      setDownloadData(recentPoints);  
      setDownloadProgress(progress);  
      setDownloadStats({  
        average: recentPoints.reduce((sum, p) => sum + p.speed, 0) / recentPoints.length,  
        peak: peakSpeed,  
        current: speed,  
      });  
  
      onDownloadProgress?.(dataPoint, {  
        average: recentPoints.reduce((sum, p) => sum + p.speed, 0) / recentPoints.length,  
        peak: peakSpeed,  
        current: speed,  
      });  
    }, 100);  
  
    await Promise.all(threadPromises);  
    clearInterval(updateInterval);  
  
    const finalElapsed = (performance.now() - startTime) / 1000;  
    const finalSpeed =  
      finalElapsed > 0 ? (downloadBytesRef.current * 8) / (finalElapsed * 1000000) : 0;  
  
    setDownloadStats((prev) => ({ ...prev, average: finalSpeed }));  
    onDownloadComplete?.(finalSpeed, peakSpeed);  
  }, [testSize, threadCount, onDownloadProgress, onDownloadComplete]);  
  
  const runUploadTest = useCallback(async () => {  
    setPhase('upload');  
    setUploadData([]);  
    setUploadProgress(0);  
    uploadBytesRef.current = 0;  
  
    const testDuration = 8000;  
    const chunkSize = 1024 * 1024;  
    const startTime = performance.now();  
    const dataPoints: SpeedDataPoint[] = [];  
    let peakSpeed = 0;  
  
    abortControllerRef.current = new AbortController();  
    const { signal } = abortControllerRef.current;  
  
    const threadPromises: Promise<void>[] = [];  
  
    for (let i = 0; i < threadCount; i++) {  
      let lastBytes = 0;  
      threadPromises.push(  
        uploadThread(chunkSize, testDuration / 1000, (bytes) => {  
          const delta = bytes - lastBytes;  
          lastBytes = bytes;  
          uploadBytesRef.current += delta;  
        }, signal)  
      );  
    }  
  
    const updateInterval = setInterval(() => {  
      if (!isRunningRef.current || signal.aborted) {  
        clearInterval(updateInterval);  
        return;  
      }  
  
      const elapsed = (performance.now() - startTime) / 1000;  
      const progress = Math.min((elapsed / (testDuration / 1000)) * 100, 100);  
  
      // FIX: 进度达到100%时，主动abort所有线程并停止interval  
      if (progress >= 100) {  
        setUploadProgress(100);
        abortControllerRef.current?.abort();  
        clearInterval(updateInterval);  
        return;  
      }  
  
      const totalBytes = uploadBytesRef.current;  
      const speed = elapsed > 0 ? (totalBytes * 8) / (elapsed * 1000000) : 0;  
  
      if (speed > peakSpeed) peakSpeed = speed;  
  
      const dataPoint: SpeedDataPoint = {  
        time: elapsed,  
        speed,  
        progress,  
        rawSpeed: speed,  
      };  
  
      dataPoints.push(dataPoint);  
      const recentPoints = dataPoints.slice(-60);  
  
      setUploadData(recentPoints);  
      setUploadProgress(progress);  
      setUploadStats({  
        average: recentPoints.reduce((sum, p) => sum + p.speed, 0) / recentPoints.length,  
        peak: peakSpeed,  
        current: speed,  
      });  
  
      onUploadProgress?.(dataPoint, {  
        average: recentPoints.reduce((sum, p) => sum + p.speed, 0) / recentPoints.length,  
        peak: peakSpeed,  
        current: speed,  
      });  
    }, 100);  
    await Promise.all(threadPromises);  
    clearInterval(updateInterval);  
  
    // Final calculation  
    const finalElapsed = (performance.now() - startTime) / 1000;  
    const finalSpeed =  
      finalElapsed > 0 ? (uploadBytesRef.current * 8) / (finalElapsed * 1000000) : 0;  
  
    setUploadStats((prev) => ({ ...prev, average: finalSpeed }));  
    onUploadComplete?.(finalSpeed, peakSpeed);  
  }, [threadCount, onUploadProgress, onUploadComplete]);  
  
  // FIX: 先 resetTest()，再设 isRunningRef.current = true，避免竞态  
  const startTest = useCallback(async () => {  
    if (isRunningRef.current) return;  
  
    resetTest();  
    isRunningRef.current = true;  
  
    try {  
      await runPingTest();  
      await runWarmup();  
      await runDownloadTest();  
      await runUploadTest();  
      setPhase('complete');  
    } catch (error) {  
      console.error('Test error:', error);  
    } finally {  
      isRunningRef.current = false;  
    }  
  }, [resetTest, runPingTest, runWarmup, runDownloadTest, runUploadTest]);  
  
  return {  
    phase,  
    ping,  
    jitter,  
    downloadStats,  
    uploadStats,  
    downloadData,  
    uploadData,  
    downloadProgress,  
    uploadProgress,  
    pingData,  
    startTest,  
    resetTest,  
    isRunning: phase !== 'idle' && phase !== 'complete',  
  };  
}