'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { attendanceAPI } from '@/lib/api';
import { Clock, LogOut, LogIn, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/app/contexts/ToastContext';

interface TodayAttendance {
  _id: string;
  userId: string;
  date: string;
  checkInTime: string;
  checkOutTime: string;
  status: string;
  duration: number;
}

export default function EmployeeDashboardPage() {
  const { showToast } = useToast();
  const [todayAttendance, setTodayAttendance] = useState<TodayAttendance | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    fetchTodayAttendance();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchTodayAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.getTodayAttendance();
      setTodayAttendance(response.data.attendance);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load today\'s attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      await attendanceAPI.checkIn();
      showToast('Checked in successfully!', 'success');
      fetchTodayAttendance();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Check-in failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      await attendanceAPI.checkOut();
      showToast('Checked out successfully!', 'success');
      fetchTodayAttendance();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Check-out failed');
    } finally {
      setActionLoading(false);
    }
  };

  const isCheckedIn = todayAttendance?.checkInTime && !todayAttendance?.checkOutTime;
  const isCheckedOut = todayAttendance?.checkInTime && todayAttendance?.checkOutTime;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Welcome back! Track your attendance here.</p>
      </div>

      {error && (
        <div className="p-4 border border-destructive/50 rounded-lg bg-destructive/10 text-destructive">
          {error}
        </div>
      )}

      {/* Time Card */}
      <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Current Time
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-5xl font-bold" suppressHydrationWarning>
            {format(currentTime, 'HH:mm:ss')}
          </div>
          <p className="text-blue-100 mt-2" suppressHydrationWarning>
            {format(currentTime, 'EEEE, MMMM do, yyyy')}
          </p>
        </CardContent>
      </Card>

      {/* Attendance Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Attendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : (
            <div className="space-y-6">
              {!todayAttendance ? (
                <div className="text-center space-y-4">
                  <p className="text-muted-foreground">You haven't checked in today</p>
                  <Button
                    size="lg"
                    onClick={handleCheckIn}
                    disabled={actionLoading}
                    className="w-full max-w-xs"
                  >
                    <LogIn className="mr-2 h-5 w-5" />
                    {actionLoading ? 'Processing...' : 'Check In'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Check-in Time</p>
                      <p className="text-2xl font-semibold">
                        {format(new Date(todayAttendance.checkInTime), 'HH:mm:ss')}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Check-out Time</p>
                      <p className="text-2xl font-semibold">
                        {todayAttendance.checkOutTime
                          ? format(new Date(todayAttendance.checkOutTime), 'HH:mm:ss')
                          : 'Not checked out'}
                      </p>
                    </div>
                  </div>

                  {todayAttendance.duration && (
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="text-xl font-semibold">
                        {Math.floor(todayAttendance.duration / 60)}h {todayAttendance.duration % 60}m
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge
                      variant={
                        todayAttendance.status === 'present'
                          ? 'success'
                          : todayAttendance.status === 'half-day'
                          ? 'warning'
                          : 'secondary'
                      }
                      className="text-base px-3 py-1"
                    >
                      {todayAttendance.status}
                    </Badge>
                  </div>

                  {isCheckedIn && (
                    <Button
                      size="lg"
                      onClick={handleCheckOut}
                      disabled={actionLoading}
                      className="w-full max-w-xs"
                      variant="destructive"
                    >
                      <LogOut className="mr-2 h-5 w-5" />
                      {actionLoading ? 'Processing...' : 'Check Out'}
                    </Button>
                  )}

                  {isCheckedOut && (
                    <div className="p-4 bg-muted rounded-lg text-center">
                      <p className="text-muted-foreground">You have checked out for today</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">-</p>
            <p className="text-xs text-muted-foreground mt-1">Coming soon</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">-</p>
            <p className="text-xs text-muted-foreground mt-1">Coming soon</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
