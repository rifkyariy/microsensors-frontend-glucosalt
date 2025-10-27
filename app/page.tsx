'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUsers, useLatestBMI, useDailySummary, useHealthStats } from "@/lib/hooks/use-api";
import { LiveHealthMetrics } from "@/components/live-health-metrics";
import { useAuth } from "@/lib/providers/auth-provider";
import { Activity, Heart, TrendingUp, Utensils, LogOut, LineChart as LineChartIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const { user, signOut, loading } = useAuth();
  const router = useRouter();
  const { data: usersData } = useUsers();
  
  // Use authenticated user's ID if available, otherwise fall back to first user from seed
  const userId = user?.id || usersData?.data?.[0]?.id;

  const { data: bmiData } = useLatestBMI(userId || '');
  const { data: dietData } = useDailySummary(userId || '');
  const { data: healthData } = useHealthStats(userId || '', { start: '-7d' });

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div>Loading...</div>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-[400px]">
          <CardHeader>
            <CardTitle>No Users Found</CardTitle>
            <CardDescription>
              Please run the backend seed script first.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <code className="text-sm bg-muted p-2 rounded block">
              cd backend && npm run seed
            </code>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentUser = usersData?.data?.find(u => u.id === userId) || usersData?.data?.[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg shadow-lg">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  GlucosAlt
                </h1>
                <p className="text-sm text-gray-600">
                  Welcome back, {user?.email || currentUser?.name || 'User'}
                </p>
              </div>
            </div>
            {user && (
              <Button 
                variant="outline" 
                onClick={handleSignOut}
                className="hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            )}
            <Link href="/analytics/raw">
              <Button variant="outline" className="ml-2">
                <LineChartIcon className="mr-2 h-4 w-4" />
                Analytics
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Live Metrics Section */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <div className="h-8 w-1 bg-gradient-to-b from-red-500 to-blue-500 rounded-full"></div>
            <h2 className="text-2xl font-bold text-gray-800">Live Health Monitoring</h2>
          </div>
          <LiveHealthMetrics userId={userId} />
        </div>

        {/* Stats Grid */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <div className="h-8 w-1 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full"></div>
            <h2 className="text-2xl font-bold text-gray-800">Health Summary</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-purple-50 to-pink-50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">Current BMI</CardTitle>
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <TrendingUp className="h-4 w-4 text-purple-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">
                  {bmiData?.data?.bmi?.toFixed(1) || '--'}
                </div>
                <p className="text-xs text-gray-600 mt-1 font-medium">
                  {bmiData?.data?.category || 'No data'}
                </p>
                {bmiData?.data?.weight && (
                  <p className="text-xs text-gray-500 mt-2">
                    Weight: {bmiData.data.weight} kg
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-red-50 to-orange-50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">Avg Heart Rate</CardTitle>
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Heart className="h-4 w-4 text-red-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">
                  {healthData?.data?.heartRate?.mean?.toFixed(0) || '--'}
                </div>
                <p className="text-xs text-gray-600 mt-1 font-medium">BPM</p>
                {healthData?.data?.heartRate && (
                  <p className="text-xs text-gray-500 mt-2">
                    Range: {healthData.data.heartRate.min?.toFixed(0)}-
                    {healthData.data.heartRate.max?.toFixed(0)}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-blue-50 to-cyan-50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">Blood Oxygen</CardTitle>
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Activity className="h-4 w-4 text-blue-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {healthData?.data?.bloodOxygen?.mean?.toFixed(1) || '--'}
                </div>
                <p className="text-xs text-gray-600 mt-1 font-medium">% SpO2</p>
                {healthData?.data?.bloodOxygen && (
                  <p className="text-xs text-gray-500 mt-2">
                    Range: {healthData.data.bloodOxygen.min?.toFixed(1)}-
                    {healthData.data.bloodOxygen.max?.toFixed(1)}%
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-green-50 to-emerald-50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">Today's Calories</CardTitle>
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Utensils className="h-4 w-4 text-green-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {dietData?.totals?.calories?.toFixed(0) || '0'}
                </div>
                <p className="text-xs text-gray-600 mt-1 font-medium">kcal</p>
                <p className="text-xs text-gray-500 mt-2">
                  {Object.keys(dietData?.meals || {}).filter((k: string) => dietData.meals[k].length > 0).length || 0} meals logged
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* About Section */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-xl">About GlucosAlt</CardTitle>
            </div>
            <CardDescription className="text-gray-600">
              Full-stack IoT health monitoring system with real-time data streaming
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div>
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                <span className="h-2 w-2 bg-blue-500 rounded-full mr-2"></span>
                Key Features
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Real-time ESP32 sensor data streaming
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  User authentication with Supabase Auth
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  BMI tracking with automatic calculation
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Diet logging with nutrition database
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Time-series data with InfluxDB
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  Live health metrics visualization
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                <span className="h-2 w-2 bg-purple-500 rounded-full mr-2"></span>
                Technology Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 text-xs font-medium rounded-full shadow-sm">
                  Next.js 16
                </span>
                <span className="px-3 py-1.5 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 text-xs font-medium rounded-full shadow-sm">
                  NestJS
                </span>
                <span className="px-3 py-1.5 bg-gradient-to-r from-green-100 to-green-200 text-green-800 text-xs font-medium rounded-full shadow-sm">
                  InfluxDB
                </span>
                <span className="px-3 py-1.5 bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 text-xs font-medium rounded-full shadow-sm">
                  Supabase
                </span>
                <span className="px-3 py-1.5 bg-gradient-to-r from-pink-100 to-pink-200 text-pink-800 text-xs font-medium rounded-full shadow-sm">
                  shadcn/ui
                </span>
                <span className="px-3 py-1.5 bg-gradient-to-r from-indigo-100 to-indigo-200 text-indigo-800 text-xs font-medium rounded-full shadow-sm">
                  Recharts
                </span>
                <span className="px-3 py-1.5 bg-gradient-to-r from-red-100 to-red-200 text-red-800 text-xs font-medium rounded-full shadow-sm">
                  TypeScript
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
