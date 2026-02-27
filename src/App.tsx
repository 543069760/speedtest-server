import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';
import { useSpeedTest } from '@/hooks/useSpeedTest';
import { useHistory } from '@/hooks/useHistory';
import { Header } from '@/sections/Header';
import { ControlPanel } from '@/sections/ControlPanel';
import { PingTest } from '@/sections/PingTest';
import { SpeedCharts } from '@/sections/SpeedCharts';
import { ResultSummary } from '@/sections/ResultSummary';
import { HistoryList } from '@/sections/HistoryList';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import './App.css';

function AppContent() {
  const { theme } = useTheme();
  const [testSize, setTestSize] = useState(50);
  const [threadCount, setThreadCount] = useState(4);
  const [unit, setUnit] = useState<'mbps' | 'mbs'>('mbps');
  const [isSaved, setIsSaved] = useState(false);
  const { history, addResult, deleteItem, clearHistory, exportCSV } = useHistory();

  const handlePingComplete = useCallback((ping: number, jitter: number) => {
    toast.info(`Ping: ${Math.round(ping)}ms · Jitter: ${jitter.toFixed(1)}ms`);
  }, []);

  const handleDownloadComplete = useCallback((speed: number, peak: number) => {
    toast.success(`下载完成: ${speed.toFixed(1)} Mbps (峰值 ${peak.toFixed(1)})`);
  }, []);

  const handleUploadComplete = useCallback((speed: number, peak: number) => {
    toast.success(`上传完成: ${speed.toFixed(1)} Mbps (峰值 ${peak.toFixed(1)})`);
  }, []);

  const {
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
  } = useSpeedTest({
    testSize,
    threadCount,
    onPingComplete: handlePingComplete,
    onDownloadComplete: handleDownloadComplete,
    onUploadComplete: handleUploadComplete,
  });

  const handleSaveResult = useCallback(async () => {
    if (phase === 'complete' && ping > 0) {
      await addResult({
        testSize,
        ping,
        jitter,
        downloadSpeed: downloadStats.average,
        uploadSpeed: uploadStats.average,
        downloadPeak: downloadStats.peak,
        uploadPeak: uploadStats.peak,
        timestamp: Date.now(),
      });
      setIsSaved(true);
      toast.success('结果已保存到本地数据库');
    }
  }, [phase, ping, jitter, testSize, downloadStats, uploadStats, addResult]);

  const handleReset = useCallback(() => {
    resetTest();
    setIsSaved(false);
  }, [resetTest]);

  const handleStart = useCallback(() => {
    setIsSaved(false);
    startTest();
  }, [startTest]);

  // Phase indicator text
  const phaseText = {
    idle: '准备就绪',
    ping: '正在测试延迟...',
    warmup: '正在预热...',
    download: '正在测试下载速度...',
    upload: '正在测试上传速度...',
    complete: '测试完成',
  };

  return (
    <div 
      className="min-h-screen transition-all duration-500"
      style={{
        background: theme === 'dark'
          ? 'linear-gradient(180deg, #0a0a0a 0%, #0d0d0d 50%, #0a0a0a 100%)'
          : 'linear-gradient(180deg, #f0f0f0 0%, #f5f5f5 50%, #f0f0f0 100%)',
      }}
    >
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(${theme === 'dark' ? 'rgba(0, 240, 255, 0.3)' : 'rgba(0, 240, 255, 0.2)'} 1px, transparent 1px),
              linear-gradient(90deg, ${theme === 'dark' ? 'rgba(0, 240, 255, 0.3)' : 'rgba(0, 240, 255, 0.2)'} 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="relative z-10 pt-20 pb-8">
        <div className="max-w-5xl mx-auto space-y-4">
          {/* Phase Indicator */}
          <AnimatePresence mode="wait">
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="text-center"
            >
              <span 
                className="text-xs px-3 py-1 rounded-full"
                style={{
                  background: phase === 'idle' || phase === 'complete'
                    ? theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
                    : 'rgba(0, 240, 255, 0.15)',
                  color: phase === 'idle' || phase === 'complete'
                    ? theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)'
                    : '#00f0ff',
                  border: `1px solid ${phase === 'idle' || phase === 'complete'
                    ? 'transparent'
                    : 'rgba(0, 240, 255, 0.3)'}`,
                }}
              >
                {phaseText[phase]}
              </span>
            </motion.div>
          </AnimatePresence>

          {/* Control Panel */}
          <ControlPanel
            testSize={testSize}
            threadCount={threadCount}
            unit={unit}
            onTestSizeChange={setTestSize}
            onThreadCountChange={setThreadCount}
            onUnitChange={setUnit}
            phase={phase}
            onStart={handleStart}
            onReset={handleReset}
          />

          {/* Ping Test */}
          <PingTest 
            phase={phase} 
            ping={ping} 
            jitter={jitter}
            data={pingData}
          />

          {/* Speed Charts - Side by Side */}
          <SpeedCharts
            phase={phase}
            downloadData={downloadData}
            uploadData={uploadData}
            downloadStats={downloadStats}
            uploadStats={uploadStats}
            downloadProgress={downloadProgress}
            uploadProgress={uploadProgress}
            unit={unit}
          />

          {/* Result Summary */}
          <ResultSummary
            phase={phase}
            ping={ping}
            jitter={jitter}
            downloadStats={downloadStats}
            uploadStats={uploadStats}
            testSize={testSize}
            unit={unit}
            onSave={handleSaveResult}
            isSaved={isSaved}
          />

          {/* History List */}
          <HistoryList
            history={history}
            onDelete={deleteItem}
            onClear={clearHistory}
            onExport={exportCSV}
          />
        </div>
      </main>

      {/* Footer */}
      <footer 
        className="relative z-10 py-4 text-center"
        style={{
          borderTop: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
        }}
      >
        <p 
          className="text-xs"
          style={{ 
            color: theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
          }}
        >
          SpeedTest Pro · 多线程精准测速 · IndexedDB本地存储
        </p>
      </footer>

      {/* Toast Notifications */}
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: theme === 'dark' ? 'rgba(20, 20, 20, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            border: `1px solid ${theme === 'dark' ? 'rgba(0, 240, 255, 0.3)' : 'rgba(0, 240, 255, 0.4)'}`,
            color: theme === 'dark' ? '#ffffff' : '#1a1a1a',
            fontSize: '13px',
          },
        }}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
