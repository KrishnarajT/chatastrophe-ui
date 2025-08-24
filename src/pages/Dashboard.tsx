import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { meetingsAPI, Meeting } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { 
  Video, 
  Plus, 
  Clock, 
  Users, 
  FileText, 
  LogOut, 
  Sparkles,
  Calendar,
  Zap,
  BarChart3,
  Play
} from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingMeeting, setIsCreatingMeeting] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadMeetings();
  }, []);

  const loadMeetings = async () => {
    try {
      const userMeetings = await meetingsAPI.getUserMeetings();
      setMeetings(userMeetings);
    } catch (error) {
      toast({
        title: "Failed to load meetings",
        description: "Using demo data instead.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateMeeting = async () => {
    setIsCreatingMeeting(true);
    try {
      const response = await meetingsAPI.createMeeting('New Meeting');
      navigate(`/meeting/${response.meetingId}`);
    } catch (error) {
      // For demo, just navigate to a dummy meeting
      navigate('/meeting/demo-meeting-123');
    } finally {
      setIsCreatingMeeting(false);
    }
  };

  const handleJoinMeeting = (meetingId: string) => {
    navigate(`/meeting/${meetingId}`);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getStatusColor = (status: Meeting['status']) => {
    switch (status) {
      case 'completed': return 'secondary';
      case 'active': return 'default';
      case 'scheduled': return 'outline';
      default: return 'secondary';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-subtle flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="relative mb-6">
            <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-glow mx-auto">
              <Video className="h-8 w-8 text-primary-foreground" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Sparkles className="h-6 w-6 text-primary animate-pulse" />
            </div>
          </div>
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground text-lg">Loading your meetings...</p>
        </div>
      </div>
    );
  }

  const totalMeetings = meetings.length;
  const totalDuration = meetings.reduce((acc, meeting) => acc + meeting.duration, 0);
  const transcriptedMeetings = meetings.filter(meeting => meeting.hasTranscription).length;

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Enhanced Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50 shadow-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="p-3 gradient-primary rounded-2xl shadow-glow">
                  <Video className="h-8 w-8 text-primary-foreground" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                  Personal Meet
                </h1>
                <p className="text-muted-foreground">Welcome back, {user?.name}</p>
              </div>
            </div>
            <Button variant="outline" onClick={logout} className="hover-lift rounded-xl">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-card border-0 hover-lift animate-fade-in" style={{animationDelay: '0.1s'}}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Meetings</p>
                  <p className="text-3xl font-bold text-primary">{totalMeetings}</p>
                </div>
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Video className="h-8 w-8 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-0 hover-lift animate-fade-in" style={{animationDelay: '0.2s'}}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Duration</p>
                  <p className="text-3xl font-bold text-primary">{totalDuration}m</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-2xl">
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-0 hover-lift animate-fade-in" style={{animationDelay: '0.3s'}}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Transcripts</p>
                  <p className="text-3xl font-bold text-primary">{transcriptedMeetings}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-2xl">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card 
            className="shadow-card border-0 hover-lift cursor-pointer transition-smooth animate-slide-up" 
            style={{animationDelay: '0.4s'}} 
            onClick={handleCreateMeeting}
          >
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-4 gradient-primary rounded-2xl mr-4 shadow-glow">
                  <Zap className="h-8 w-8 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Start New Meeting</h3>
                  <p className="text-sm text-muted-foreground">Create an instant meeting</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-0 hover-lift cursor-pointer transition-smooth animate-slide-up" style={{animationDelay: '0.5s'}}>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-4 bg-blue-100 rounded-2xl mr-4">
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Schedule Meeting</h3>
                  <p className="text-sm text-muted-foreground">Plan for later</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card border-0 hover-lift cursor-pointer transition-smooth animate-slide-up" style={{animationDelay: '0.6s'}}>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-4 bg-green-100 rounded-2xl mr-4">
                  <BarChart3 className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">View Analytics</h3>
                  <p className="text-sm text-muted-foreground">Meeting insights</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Quick Actions Button */}
        <div className="mb-8 animate-fade-in" style={{animationDelay: '0.7s'}}>
          <Button 
            size="lg" 
            onClick={handleCreateMeeting}
            disabled={isCreatingMeeting}
            className="h-14 px-8 gradient-primary hover:shadow-glow transition-smooth font-semibold text-lg rounded-2xl"
          >
            {isCreatingMeeting ? (
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"></div>
                <span>Creating...</span>
              </div>
            ) : (
              <>
                <Plus className="mr-3 h-6 w-6" />
                Start New Meeting
              </>
            )}
          </Button>
        </div>

        {/* Enhanced Meetings Table */}
        <Card className="shadow-card border-0 animate-slide-up" style={{animationDelay: '0.8s'}}>
          <CardHeader className="pb-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold flex items-center">
                  <Clock className="mr-3 h-6 w-6 text-primary" />
                  Past Meetings
                </CardTitle>
                <p className="text-muted-foreground mt-2">Your meeting history with AI-powered insights</p>
              </div>
              {meetings.length > 0 && (
                <Badge variant="secondary" className="px-4 py-2 text-sm">
                  {meetings.length} meetings
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {meetings.length === 0 ? (
              <div className="text-center py-12 animate-fade-in">
                <div className="relative mb-6">
                  <div className="w-20 h-20 gradient-primary rounded-3xl flex items-center justify-center shadow-glow mx-auto">
                    <Video className="h-10 w-10 text-primary-foreground" />
                  </div>
                  <div className="absolute -top-1 -right-8">
                    <Sparkles className="h-6 w-6 text-primary animate-pulse" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3">No meetings yet</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Start your first meeting to unlock AI-powered transcription and meeting insights
                </p>
                <Button 
                  onClick={handleCreateMeeting} 
                  disabled={isCreatingMeeting}
                  className="gradient-primary hover:shadow-glow transition-smooth px-8 py-3 rounded-xl font-semibold"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Start Your First Meeting
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-muted">
                      <TableHead className="font-semibold">Meeting Title</TableHead>
                      <TableHead className="font-semibold">Date</TableHead>
                      <TableHead className="font-semibold">Duration</TableHead>
                      <TableHead className="font-semibold">Participants</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Transcription</TableHead>
                      <TableHead className="font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {meetings.map((meeting, index) => (
                      <TableRow 
                        key={meeting.id} 
                        className="hover:bg-muted/50 transition-smooth cursor-pointer animate-fade-in"
                        style={{animationDelay: `${0.1 * index}s`}}
                        onClick={() => handleJoinMeeting(meeting.id)}
                      >
                        <TableCell className="font-semibold">{meeting.title}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(meeting.date), 'MMM dd, yyyy HH:mm')}
                        </TableCell>
                        <TableCell className="font-medium">{formatDuration(meeting.duration)}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{meeting.participants.length}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusColor(meeting.status)} className="font-medium">
                            {meeting.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {meeting.hasTranscription ? (
                            <div className="flex items-center text-green-600">
                              <FileText className="mr-2 h-4 w-4" />
                              <span className="font-medium">Available</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleJoinMeeting(meeting.id);
                            }}
                            className="hover:bg-primary hover:text-primary-foreground transition-smooth"
                          >
                            <Play className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Dashboard;