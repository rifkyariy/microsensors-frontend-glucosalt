'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Heart, Waves } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface HealthMetric {
  heart_rate?: number;
  blood_oxygen?: number;
  timestamp?: string;
}

interface DataPoint {
  time: string;
  heartRate: number;
  bloodOxygen: number;
}

interface LiveHealthMetricsProps {
  userId: string;
}

export function LiveHealthMetrics({ userId }: LiveHealthMetricsProps) {
  const [metrics, setMetrics] = useState<HealthMetric | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heartRateHistory, setHeartRateHistory] = useState<DataPoint[]>([]);
  const [bloodOxygenHistory, setBloodOxygenHistory] = useState<DataPoint[]>([]);
  const maxDataPoints = 20;

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3067';
    const eventSource = new EventSource(`${apiUrl}/health/stream/${userId}`);

    eventSource.onopen = () => {
      setConnected(true);
      setError(null);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.success && data.data) {
          const newMetric = data.data;
          setMetrics(newMetric);

          // Add to history with timestamp
          const timestamp = new Date().toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
          });
          
          const newDataPoint: DataPoint = {
            time: timestamp,
            heartRate: newMetric.heart_rate || 0,
            bloodOxygen: newMetric.blood_oxygen || 0,
          };

          setHeartRateHistory((prev) => {
            const updated = [...prev, newDataPoint];
            return updated.slice(-maxDataPoints);
          });

          setBloodOxygenHistory((prev) => {
            const updated = [...prev, newDataPoint];
            return updated.slice(-maxDataPoints);
          });
        }
      } catch (err) {
        console.error('Failed to parse SSE data:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE error:', err);
      setConnected(false);
      setError('Connection lost. Retrying...');
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [userId]);

  const getHeartRateColor = (hr?: number) => {
    if (!hr) return 'text-gray-400';
    if (hr < 60) return 'text-blue-500';
    if (hr > 100) return 'text-red-500';
    return 'text-green-500';
  };

  const getHeartRateStatus = (hr?: number) => {
    if (!hr) return 'No data';
    if (hr < 60) return 'Low';
    if (hr > 100) return 'High';
    return 'Normal';
  };

  const getSpO2Color = (spo2?: number) => {
    if (!spo2) return 'text-gray-400';
    if (spo2 < 95) return 'text-red-500';
    if (spo2 >= 95 && spo2 < 98) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getSpO2Status = (spo2?: number) => {
    if (!spo2) return 'No data';
    if (spo2 < 95) return 'Low';
    if (spo2 >= 95 && spo2 < 98) return 'Fair';
    return 'Excellent';
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 p-4 rounded-r-lg shadow-sm">
          <div className="flex items-center">
            <Activity className="h-5 w-5 text-yellow-600 mr-2" />
            <p className="text-sm font-medium text-yellow-800">{error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Heart Rate Card */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-pink-50 overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`p-2 rounded-lg bg-white shadow-sm ${connected ? 'animate-pulse' : ''}`}>
                  <Heart className={`h-5 w-5 ${connected ? 'text-red-500' : 'text-gray-400'}`} fill={connected ? 'currentColor' : 'none'} />
                </div>
                <CardTitle className="text-lg font-semibold text-gray-800">Heart Rate</CardTitle>
              </div>
              <Badge 
                variant={connected ? 'default' : 'secondary'}
                className={connected ? 'bg-green-500 hover:bg-green-600' : ''}
              >
                {connected ? '● Live' : '○ Offline'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline space-x-3">
              <div className={`text-5xl font-bold ${getHeartRateColor(metrics?.heart_rate)}`}>
                {metrics?.heart_rate ?? '--'}
              </div>
              <div className="space-y-0">
                <span className="text-lg text-gray-600 font-medium">BPM</span>
                <p className={`text-sm font-semibold ${getHeartRateColor(metrics?.heart_rate)}`}>
                  {getHeartRateStatus(metrics?.heart_rate)}
                </p>
              </div>
            </div>
            
            {heartRateHistory.length > 0 && (
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={heartRateHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <YAxis 
                      domain={[50, 120]} 
                      hide 
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        border: 'none', 
                        borderRadius: '8px', 
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
                      }}
                      formatter={(value: number) => [`${value} BPM`, 'Heart Rate']}
                      labelFormatter={(label) => `Time: ${label}`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="heartRate" 
                      stroke="#ef4444" 
                      strokeWidth={3}
                      dot={false}
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            
            <div className="flex items-center justify-between text-xs text-gray-600 bg-white bg-opacity-50 rounded-lg p-2">
              <span>Normal: 60-100 BPM</span>
              <Waves className="h-4 w-4 text-red-400" />
            </div>
          </CardContent>
        </Card>

        {/* Blood Oxygen Card */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50 overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`p-2 rounded-lg bg-white shadow-sm ${connected ? 'animate-pulse' : ''}`}>
                  <Activity className={`h-5 w-5 ${connected ? 'text-blue-500' : 'text-gray-400'}`} />
                </div>
                <CardTitle className="text-lg font-semibold text-gray-800">Blood Oxygen</CardTitle>
              </div>
              <Badge 
                variant={connected ? 'default' : 'secondary'}
                className={connected ? 'bg-green-500 hover:bg-green-600' : ''}
              >
                {connected ? '● Live' : '○ Offline'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline space-x-3">
              <div className={`text-5xl font-bold ${getSpO2Color(metrics?.blood_oxygen)}`}>
                {metrics?.blood_oxygen?.toFixed(1) ?? '--'}
              </div>
              <div className="space-y-0">
                <span className="text-lg text-gray-600 font-medium">%</span>
                <p className={`text-sm font-semibold ${getSpO2Color(metrics?.blood_oxygen)}`}>
                  {getSpO2Status(metrics?.blood_oxygen)}
                </p>
              </div>
            </div>
            
            {bloodOxygenHistory.length > 0 && (
              <div className="h-32 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bloodOxygenHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <YAxis 
                      domain={[90, 100]} 
                      hide 
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        border: 'none', 
                        borderRadius: '8px', 
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
                      }}
                      formatter={(value: number) => [`${value.toFixed(1)}%`, 'SpO2']}
                      labelFormatter={(label) => `Time: ${label}`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="bloodOxygen" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      dot={false}
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            
            <div className="flex items-center justify-between text-xs text-gray-600 bg-white bg-opacity-50 rounded-lg p-2">
              <span>Normal: ≥95%</span>
              <Waves className="h-4 w-4 text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
