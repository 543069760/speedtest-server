import { motion } from 'framer-motion';
import { Download, Upload } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import {
  XAxis,
  YAxis,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { TestPhase, SpeedDataPoint, SpeedStats } from '@/types';

interface SpeedChartsProps {
  phase: TestPhase;
  downloadData: SpeedDataPoint[];
  uploadData: SpeedDataPoint[];
  downloadStats: SpeedStats;
  uploadStats: SpeedStats;
  downloadProgress: number;
  uploadProgress: number;
  unit: 'mbps' | 'mbs';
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

function SpeedCard({
  type,
  isActive,
  isComplete,
  data,
  stats,
  progress,
  unit,
  theme,
}: {
  type: 'download' | 'upload';
  isActive: boolean;
  isComplete: boolean;
  data: SpeedDataPoint[];
  stats: SpeedStats;
  progress: number;
  unit: 'mbps' | 'mbs';
  theme: 'dark' | 'light';
}) {
  const isDownload = type === 'download';
  const Icon = isDownload ? Download : Upload;
  const label = isDownload ? '下载' : '上传';
  const primaryColor = isDownload ? '#00f0ff' : '#00ff9d';
  const secondaryColor = isDownload ? '#7000ff' : '#00f0ff';
  
  // Speed indicator: faster speed = faster pulse
  const pulseSpeed = stats.current > 500 ? 0.3 : stats.current > 100 ? 0.6 : 1;
  const glowIntensity = stats.current > 500 ? 1 : stats.current > 100 ? 0.7 : 0.4;

  return (
    <motion.div
      className="flex-1 rounded-xl p-4 relative overflow-hidden"
      style={{
        background: theme === 'dark'
          ? 'rgba(0, 0, 0, 0.3)'
          : 'rgba(255, 255, 255, 0.6)',
        border: `1px solid ${isActive 
          ? `${primaryColor}60` 
          : theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
        boxShadow: isActive 
          ? `0 0 ${30 * glowIntensity}px ${primaryColor}${Math.round(40 * glowIntensity).toString(16).padStart(2, '0')}` 
          : 'none',
      }}
      animate={isActive ? {
        boxShadow: [
          `0 0 ${20 * glowIntensity}px ${primaryColor}30`,
          `0 0 ${40 * glowIntensity}px ${primaryColor}50`,
          `0 0 ${20 * glowIntensity}px ${primaryColor}30`,
        ],
      } : {}}
      transition={{ duration: pulseSpeed, repeat: Infinity }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <motion.div 
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background: isActive 
                ? `${primaryColor}20` 
                : theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
              border: `1px solid ${isActive ? `${primaryColor}50` : 'transparent'}`,
            }}
            animate={isActive ? {
              boxShadow: [
                `0 0 10px ${primaryColor}40`,
                `0 0 20px ${primaryColor}60`,
                `0 0 10px ${primaryColor}40`,
              ],
            } : {}}
            transition={{ duration: pulseSpeed, repeat: Infinity }}
          >
            <Icon className="w-4 h-4" style={{ color: isActive ? primaryColor : theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }} />
          </motion.div>
          <span className="text-sm font-medium" style={{ color: theme === 'dark' ? '#ffffff' : '#1a1a1a' }}>
            {label}
          </span>
          {stats.peak > 0 && (
            <span 
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ background: `${primaryColor}20`, color: primaryColor }}
            >
              峰值 {formatSpeed(stats.peak, unit)} {getSpeedUnit(stats.peak, unit)}
            </span>
          )}
        </div>
        
        {/* Current Speed */}
        <div className="text-right">
          <motion.div 
            className="text-3xl font-bold leading-none"
            style={{ 
              fontFamily: 'Rajdhani, sans-serif',
              color: isActive || isComplete ? primaryColor : theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)',
              textShadow: (isActive || isComplete) && theme === 'dark' 
                ? `0 0 ${20 * glowIntensity}px ${primaryColor}` 
                : 'none',
            }}
            key={stats.current}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
          >
            {isActive || isComplete ? formatSpeed(stats.current, unit) : '--'}
          </motion.div>
          <p className="text-[10px]" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)' }}>
            {isActive || isComplete ? getSpeedUnit(stats.current, unit) : 'Mbps'}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div 
        className="h-36 rounded-lg overflow-hidden"
        style={{
          background: theme === 'dark' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.5)',
          border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
        }}
      >
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`gradient-${type}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={primaryColor} stopOpacity={isActive ? 0.4 : 0.2}/>
                  <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis hide />
              <YAxis hide domain={[0, 'auto']} />
              <Area
                type="basis"
                dataKey="speed"
                stroke={primaryColor}
                strokeWidth={isActive ? 3 : 2}
                fill={`url(#gradient-${type})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-xs" style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)' }}>
              {isActive ? '测试中...' : '等待测试'}
            </p>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mt-3">
        <div className="flex justify-between text-[10px] mb-1">
          <span style={{ color: theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
            进度
          </span>
          <span style={{ color: isActive ? primaryColor : theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
            {Math.round(progress)}%
          </span>
        </div>
        <div 
          className="h-1.5 rounded-full overflow-hidden"
          style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ 
              background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
              boxShadow: `0 0 10px ${primaryColor}`,
            }}
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export function SpeedCharts({
  phase,
  downloadData,
  uploadData,
  downloadStats,
  uploadStats,
  downloadProgress,
  uploadProgress,
  unit,
}: SpeedChartsProps) {
  const { theme } = useTheme();

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full px-4"
    >
      <div className="flex flex-col md:flex-row gap-4">
        <SpeedCard
          type="download"
          isActive={phase === 'download' || phase === 'warmup'}
          isComplete={phase === 'upload' || phase === 'complete'}
          data={downloadData}
          stats={downloadStats}
          progress={downloadProgress}
          unit={unit}
          theme={theme}
        />
        <SpeedCard
          type="upload"
          isActive={phase === 'upload'}
          isComplete={phase === 'complete'}
          data={uploadData}
          stats={uploadStats}
          progress={uploadProgress}
          unit={unit}
          theme={theme}
        />
      </div>
    </motion.section>
  );
}
