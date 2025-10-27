'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/providers/auth-provider";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Activity, ArrowLeft, Download, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface PpgDataPoint {
  timestamp: string;
  device_id: string;
  user_id: string;
  ppg_ir: number[];
  ppg_red: number[];
  sample_count: number;
}

export default function AnalyticsRawPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [ppgData, setPpgData] = useState<PpgDataPoint[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<PpgDataPoint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPpgData = async () => {
    if (!user?.id) return;

    setLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3067';
      const response = await fetch(`${apiUrl}/health/ppg/${user.id}?start=-7d&limit=50`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        setPpgData(result.data);
        if (result.data.length > 0 && !selectedRecord) {
          setSelectedRecord(result.data[0]);
        }
      } else {
        setError('No PPG data available');
      }
    } catch (err) {
      console.error('Error fetching PPG data:', err);
      setError('Failed to fetch PPG data. Make sure your sensor is sending ppg_ir and ppg_red arrays.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPpgData();
  }, [user?.id]);

  const formatChartData = (ppgIr: number[], ppgRed: number[]) => {
    return ppgIr.map((ir, index) => ({
      sample: index + 1,
      ir,
      red: ppgRed[index] || 0,
    }));
  };

  const downloadData = () => {
    if (!selectedRecord) return;

    const data = {
      timestamp: selectedRecord.timestamp,
      device_id: selectedRecord.device_id,
      ppg_ir: selectedRecord.ppg_ir,
      ppg_red: selectedRecord.ppg_red,
      sample_count: selectedRecord.sample_count,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ppg_data_${new Date(selectedRecord.timestamp).getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading PPG data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">PPG Raw Data Analytics</h1>
                <p className="text-sm text-gray-600">Photoplethysmogram Signal Analysis</p>
              </div>
            </div>
            <Button onClick={fetchPpgData} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-800 text-center">{error}</p>
            </CardContent>
          </Card>
        )}

        {ppgData.length === 0 && !error ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No PPG Data Available</h3>
              <p className="text-gray-600 mb-4">
                Start sending data from your ESP32 sensor with ppg_ir and ppg_red arrays to see analytics here.
              </p>
              <code className="bg-gray-100 px-3 py-1 rounded text-sm">
                POST /health/metrics with ppg_ir[] and ppg_red[]
              </code>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Data Records List */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Available PPG Records</span>
                  <Badge variant="secondary">{ppgData.length} records</Badge>
                </CardTitle>
                <CardDescription>
                  Click on a record to view its PPG waveforms
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {ppgData.map((record, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedRecord(record)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedRecord?.timestamp === record.timestamp
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-800">
                            {new Date(record.timestamp).toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600">
                            Device: {record.device_id} • Samples: {record.sample_count}
                          </p>
                        </div>
                        {selectedRecord?.timestamp === record.timestamp && (
                          <Badge>Selected</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* PPG Waveforms */}
            {selectedRecord && (
              <>
                {/* IR Waveform */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-orange-50">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-red-700">PPG IR Waveform</CardTitle>
                        <CardDescription>
                          Infrared LED signal ({selectedRecord.ppg_ir.length} samples @ {selectedRecord.sample_count}Hz)
                        </CardDescription>
                      </div>
                      <Button onClick={downloadData} variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export JSON
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80 w-full bg-white rounded-lg p-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={formatChartData(selectedRecord.ppg_ir, selectedRecord.ppg_red)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis 
                            dataKey="sample" 
                            label={{ value: 'Sample Index', position: 'insideBottom', offset: -5 }}
                          />
                          <YAxis 
                            label={{ value: 'Amplitude', angle: -90, position: 'insideLeft' }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              border: 'none', 
                              borderRadius: '8px', 
                              boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
                            }}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="ir" 
                            stroke="#ef4444" 
                            strokeWidth={2}
                            dot={false}
                            name="IR Signal"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Red Waveform */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-pink-50 to-red-50">
                  <CardHeader>
                    <CardTitle className="text-red-700">PPG Red Waveform</CardTitle>
                    <CardDescription>
                      Red LED signal ({selectedRecord.ppg_red.length} samples @ {selectedRecord.sample_count}Hz)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80 w-full bg-white rounded-lg p-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={formatChartData(selectedRecord.ppg_ir, selectedRecord.ppg_red)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis 
                            dataKey="sample" 
                            label={{ value: 'Sample Index', position: 'insideBottom', offset: -5 }}
                          />
                          <YAxis 
                            label={{ value: 'Amplitude', angle: -90, position: 'insideLeft' }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              border: 'none', 
                              borderRadius: '8px', 
                              boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
                            }}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="red" 
                            stroke="#dc2626" 
                            strokeWidth={2}
                            dot={false}
                            name="Red Signal"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Combined View */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardHeader>
                    <CardTitle className="text-purple-700">Combined PPG Signals</CardTitle>
                    <CardDescription>
                      IR + Red overlay for comparison
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80 w-full bg-white rounded-lg p-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={formatChartData(selectedRecord.ppg_ir, selectedRecord.ppg_red)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis 
                            dataKey="sample" 
                            label={{ value: 'Sample Index', position: 'insideBottom', offset: -5 }}
                          />
                          <YAxis 
                            label={{ value: 'Amplitude', angle: -90, position: 'insideLeft' }}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              border: 'none', 
                              borderRadius: '8px', 
                              boxShadow: '0 4px 6px rgba(0,0,0,0.1)' 
                            }}
                          />
                          <Legend />
                          <Line 
                            type="monotone" 
                            dataKey="ir" 
                            stroke="#ef4444" 
                            strokeWidth={2}
                            dot={false}
                            name="IR Signal"
                          />
                          <Line 
                            type="monotone" 
                            dataKey="red" 
                            stroke="#dc2626" 
                            strokeWidth={2}
                            dot={false}
                            name="Red Signal"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Statistics */}
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle>Signal Statistics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <h3 className="font-semibold text-red-600">IR Signal</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <span className="text-gray-600">Mean:</span>
                          <span className="font-medium">
                            {(selectedRecord.ppg_ir.reduce((a, b) => a + b, 0) / selectedRecord.ppg_ir.length).toFixed(2)}
                          </span>
                          <span className="text-gray-600">Min:</span>
                          <span className="font-medium">{Math.min(...selectedRecord.ppg_ir)}</span>
                          <span className="text-gray-600">Max:</span>
                          <span className="font-medium">{Math.max(...selectedRecord.ppg_ir)}</span>
                          <span className="text-gray-600">Std Dev:</span>
                          <span className="font-medium">
                            {Math.sqrt(
                              selectedRecord.ppg_ir.reduce((sum, val) => {
                                const mean = selectedRecord.ppg_ir.reduce((a, b) => a + b, 0) / selectedRecord.ppg_ir.length;
                                return sum + Math.pow(val - mean, 2);
                              }, 0) / selectedRecord.ppg_ir.length
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold text-red-800">Red Signal</h3>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <span className="text-gray-600">Mean:</span>
                          <span className="font-medium">
                            {(selectedRecord.ppg_red.reduce((a, b) => a + b, 0) / selectedRecord.ppg_red.length).toFixed(2)}
                          </span>
                          <span className="text-gray-600">Min:</span>
                          <span className="font-medium">{Math.min(...selectedRecord.ppg_red)}</span>
                          <span className="text-gray-600">Max:</span>
                          <span className="font-medium">{Math.max(...selectedRecord.ppg_red)}</span>
                          <span className="text-gray-600">Std Dev:</span>
                          <span className="font-medium">
                            {Math.sqrt(
                              selectedRecord.ppg_red.reduce((sum, val) => {
                                const mean = selectedRecord.ppg_red.reduce((a, b) => a + b, 0) / selectedRecord.ppg_red.length;
                                return sum + Math.pow(val - mean, 2);
                              }, 0) / selectedRecord.ppg_red.length
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
