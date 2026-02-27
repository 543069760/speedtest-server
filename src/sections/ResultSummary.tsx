import { useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Save, CheckCircle, Wifi, Download, Upload, Camera } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import html2canvas from 'html2canvas';
import type { TestPhase, SpeedStats } from '@/types';

interface ResultSummaryProps {
  phase: TestPhase;
  ping: number;
  jitter: number;
  downloadStats: SpeedStats;
  uploadStats: SpeedStats;
  testSize: number;
  unit: 'mbps' | 'mbs';
  onSave: () => void;
  isSaved: boolean;
}

function formatSpeed(speed: number, unit: 'mbps' | 'mbs'): string {
  if (unit === 'mbs') {
    speed = speed / 8;
  }
  if (speed >= 1000) {
    return (speed / 1000).toFixed(2);
  }
  return speed.toFixed(1);
}

function getSpeedUnit(speed: number, unit: 'mbps' | 'mbs'): string {
  if (unit === 'mbs') {
    speed = speed / 8;
  }
  if (speed >= 1000) {
    return unit === 'mbps' ? 'Gbps' : 'GB/s';
  }
  return unit === 'mbps' ? 'Mbps' : 'MB/s';
}

export function ResultSummary({ 
  phase, 
  ping, 
  jitter,
  downloadStats, 
  uploadStats, 
  testSize,
  unit,
  onSave,
  isSaved,
}: ResultSummaryProps) {
  const { theme } = useTheme();
  const cardRef = useRef<HTMLDivElement>(null);
  const isComplete = phase === 'complete';

  const handleShare = useCallback(async () => {
    if (!cardRef.current) return;
    
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: theme === 'dark' ? '#0a0a0a' : '#f5f5f5',
        scale: 2,
      });
      
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((b) => resolve(b!), 'image/png');
      });
      
      const file = new File([blob], `speedtest-${Date.now()}.png`, { type: 'image/png' });
      
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: '我的网速测试结果',
          text: `下载: ${formatSpeed(downloadStats.average, unit)} ${getSpeedUnit(downloadStats.average, unit)} | 上传: ${formatSpeed(uploadStats.average, unit)} ${getSpeedUnit(uploadStats.average, unit)}`,
          files: [file],
        });
      } else {
        // Fallback: download image
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `speedtest-result-${Date.now()}.png`;
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Share failed:', error);
    }
  }, [theme, downloadStats, uploadStats, unit]);

  if (!isComplete) return null;

  const results = [
    { 
      label: '延迟', 
      value: Math.round(ping), 
      unit: 'ms', 
      icon: Wifi, 
      color: '#00f0ff',
      subLabel: `Jitter ${jitter.toFixed(1)}ms`,
    },
    { 
      label: '下载', 
      value: formatSpeed(downloadStats.average, unit), 
      unit: getSpeedUnit(downloadStats.average, unit), 
      icon: Download, 
      color: '#00ff9d',
      subLabel: `峰值 ${formatSpeed(downloadStats.peak, unit)} ${getSpeedUnit(downloadStats.peak, unit)}`,
    },
    { 
      label: '上传', 
      value: formatSpeed(uploadStats.average, unit), 
      unit: getSpeedUnit(uploadStats.average, unit), 
      icon: Upload, 
      color: '#7000ff',
      subLabel: `峰值 ${formatSpeed(uploadStats.peak, unit)} ${getSpeedUnit(uploadStats.peak, unit)}`,
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full px-4"
    >
      <div 
        ref={cardRef}
        className="rounded-xl p-5"
        style={{
          background: theme === 'dark'
            ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.05), rgba(112, 0, 255, 0.05))'
            : 'linear-gradient(135deg, rgba(0, 240, 255, 0.08), rgba(112, 0, 255, 0.08))',
          border: `1px solid ${theme === 'dark' ? 'rgba(0, 240, 255, 0.2)' : 'rgba(0, 240, 255, 0.3)'}`,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 
              className="text-lg font-bold"
              style={{ 
                fontFamily: 'Rajdhani, sans-serif',
                color: theme === 'dark' ? '#ffffff' : '#1a1a1a',
              }}
            >
              测试结果
            </h3>
            <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
              {testSize}MB · {new Date().toLocaleString('zh-CN')}
            </p>
          </div>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleShare}
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                background: 'rgba(0, 240, 255, 0.1)',
                border: '1px solid rgba(0, 240, 255, 0.3)',
              }}
            >
              <Camera className="w-4 h-4" style={{ color: '#00f0ff' }} />
            </motion.button>
          </div>
        </div>

        {/* Result Cards */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {results.map((result, index) => (
            <motion.div
              key={result.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-lg p-3 text-center relative overflow-hidden"
              style={{
                background: `${result.color}15`,
                border: `1px solid ${result.color}30`,
              }}
            >
              <div 
                className="absolute -top-6 -right-6 w-12 h-12 rounded-full blur-xl"
                style={{ background: `${result.color}40` }}
              />
              <result.icon className="w-4 h-4 mx-auto mb-1" style={{ color: result.color }} />
              <p className="text-[10px] mb-1" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)' }}>
                {result.label}
              </p>
              <p 
                className="text-2xl font-bold"
                style={{ 
                  fontFamily: 'Rajdhani, sans-serif',
                  color: result.color,
                  textShadow: theme === 'dark' ? `0 0 15px ${result.color}` : 'none',
                }}
              >
                {result.value}
              </p>
              <p className="text-[10px]" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
                {result.unit}
              </p>
              <p className="text-[9px] mt-1" style={{ color: `${result.color}80` }}>
                {result.subLabel}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Save Button */}
        <motion.div 
          className="flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <motion.div whileHover={{ scale: isSaved ? 1 : 1.02 }} whileTap={{ scale: isSaved ? 1 : 0.98 }}>
            <Button
              onClick={onSave}
              disabled={isSaved}
              className="h-9 px-6 rounded-lg text-sm font-semibold"
              style={{
                background: isSaved 
                  ? 'rgba(0, 255, 157, 0.15)' 
                  : 'linear-gradient(135deg, #00f0ff, #7000ff)',
                color: isSaved ? '#00ff9d' : '#0a0a0a',
                border: isSaved ? '1px solid #00ff9d' : 'none',
              }}
            >
              {isSaved ? (
                <span className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  已保存
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <Save className="w-4 h-4" />
                  保存结果
                </span>
              )}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}
