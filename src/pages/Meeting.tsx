import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { meetingsAPI, MeetingParticipant, TranscriptionSegment } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Mic, 
  MicOff, 
  Phone, 
  FileText, 
  Users,
  ChevronLeft,
  Circle
} from 'lucide-react';

const Meeting = () => {
  const { meetingId } = useParams<{ meetingId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [participants, setParticipants] = useState<MeetingParticipant[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isTranscriptionEnabled, setIsTranscriptionEnabled] = useState(false);
  const [transcription, setTranscription] = useState<TranscriptionSegment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [meetingDuration, setMeetingDuration] = useState(0);

  useEffect(() => {
    if (meetingId) {
      joinMeeting();
      // Start meeting timer
      const timer = setInterval(() => {
        setMeetingDuration(prev => prev + 1);
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [meetingId]);

  const joinMeeting = async () => {
    try {
      const response = await meetingsAPI.joinMeeting(meetingId!);
      setParticipants(response.participants);
    } catch (error) {
      // Use dummy participants for demo
      setParticipants([
        {
          id: 'user_123',
          name: user?.name || 'You',
          email: user?.email || 'demo@example.com',
          isMuted: false,
          isVideoOff: true,
        },
        {
          id: 'user_456',
          name: 'John Doe',
          email: 'john@example.com',
          isMuted: true,
          isVideoOff: true,
        },
        {
          id: 'user_789',
          name: 'Jane Smith',
          email: 'jane@example.com',
          isMuted: false,
          isVideoOff: true,
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLeaveMeeting = async () => {
    try {
      await meetingsAPI.leaveMeeting(meetingId!);
    } catch (error) {
      console.error('Leave meeting failed:', error);
    } finally {
      navigate('/dashboard');
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    toast({
      title: isMuted ? "Microphone enabled" : "Microphone muted",
      description: isMuted ? "You can now speak" : "Your microphone is muted",
    });
  };

  const toggleTranscription = async () => {
    const newState = !isTranscriptionEnabled;
    setIsTranscriptionEnabled(newState);
    
    try {
      await meetingsAPI.toggleTranscription(meetingId!, newState);
      toast({
        title: newState ? "Transcription started" : "Transcription stopped",
        description: newState ? "Meeting is now being transcribed" : "Transcription has been stopped",
      });
      
      if (newState) {
        // Simulate getting transcription data
        setTimeout(() => {
          setTranscription([
            {
              id: '1',
              speaker: 'John Doe',
              text: 'Welcome everyone to today\'s meeting.',
              timestamp: new Date().toISOString(),
            },
            {
              id: '2',
              speaker: 'You',
              text: 'Thanks for joining. Let\'s get started.',
              timestamp: new Date().toISOString(),
            }
          ]);
        }, 2000);
      }
    } catch (error) {
      toast({
        title: "Transcription toggle failed",
        description: "Using demo functionality instead.",
        variant: "destructive",
      });
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getParticipantInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-meeting flex items-center justify-center">
        <div className="text-center text-meeting-foreground">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Joining meeting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-meeting text-meeting-foreground">
      {/* Header */}
      <header className="p-6 flex items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="flex items-center space-x-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate('/dashboard')}
            className="text-white hover:bg-white/10 transition-smooth rounded-xl"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Circle className="h-4 w-4 text-red-500 fill-current animate-pulse" />
              <div className="absolute inset-0 rounded-full bg-red-500/20 animate-ping"></div>
            </div>
            <span className="text-lg font-semibold text-white/90">
              Meeting {formatDuration(meetingDuration)}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Badge variant="secondary" className="glass-effect text-white px-4 py-2">
            <Users className="h-4 w-4 mr-2" />
            {participants.length} participants
          </Badge>
          {isTranscriptionEnabled && (
            <Badge className="bg-transcription text-white px-4 py-2 shadow-glow">
              <FileText className="h-4 w-4 mr-2" />
              Transcribing
            </Badge>
          )}
        </div>
      </header>

      {/* Main meeting area */}
      <main className="flex-1 p-8">
        {/* Participants Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {participants.map((participant, index) => (
            <Card 
              key={participant.id} 
              className="bg-participant/80 border-white/20 aspect-video flex items-center justify-center relative overflow-hidden hover-lift transition-smooth animate-fade-in"
              style={{animationDelay: `${index * 0.1}s`}}
            >
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent"></div>
              
              <div className="text-center relative z-10">
                <div className="relative mb-4">
                  <div className="w-20 h-20 gradient-primary rounded-full flex items-center justify-center text-primary-foreground text-2xl font-bold shadow-glow mx-auto">
                    {getParticipantInitials(participant.name)}
                  </div>
                  {!participant.isMuted && (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    </div>
                  )}
                </div>
                <p className="text-lg font-semibold text-white mb-1">{participant.name}</p>
                <p className="text-sm text-white/70">{participant.email}</p>
              </div>
              
              {/* Enhanced mute indicator */}
              <div className="absolute bottom-4 right-4">
                {participant.isMuted ? (
                  <div className="bg-red-500/90 p-2 rounded-full backdrop-blur-sm shadow-lg">
                    <MicOff className="h-4 w-4 text-white" />
                  </div>
                ) : (
                  <div className="bg-green-500/90 p-2 rounded-full backdrop-blur-sm shadow-lg">
                    <Mic className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>

              {/* Subtle audio visualization bars */}
              {!participant.isMuted && (
                <div className="absolute bottom-4 left-4 flex items-end space-x-1">
                  <div className="w-1 bg-green-400 rounded-full animate-pulse" style={{height: '8px'}}></div>
                  <div className="w-1 bg-green-400 rounded-full animate-pulse" style={{height: '12px', animationDelay: '0.1s'}}></div>
                  <div className="w-1 bg-green-400 rounded-full animate-pulse" style={{height: '6px', animationDelay: '0.2s'}}></div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Transcription Panel */}
        {isTranscriptionEnabled && (
          <Card className="glass-effect border-white/20 mb-8 shadow-card animate-slide-up">
            <div className="p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <div className="p-2 bg-transcription rounded-xl mr-3">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                Live Transcription
                <div className="ml-3 flex space-x-1">
                  <div className="w-2 h-2 bg-transcription rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-transcription rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-2 bg-transcription rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                </div>
              </h3>
              <div className="bg-black/20 rounded-xl p-4 max-h-40 overflow-y-auto space-y-3">
                {transcription.length === 0 ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="text-center">
                      <div className="w-12 h-12 border-2 border-transcription/30 border-t-transcription rounded-full animate-spin mx-auto mb-3"></div>
                      <p className="text-white/60">Waiting for speech...</p>
                    </div>
                  </div>
                ) : (
                  transcription.map((segment, index) => (
                    <div 
                      key={segment.id} 
                      className="bg-white/5 rounded-lg p-3 animate-fade-in"
                      style={{animationDelay: `${index * 0.1}s`}}
                    >
                      <span className="font-semibold text-transcription">{segment.speaker}:</span>
                      <span className="text-white/90 ml-3">{segment.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>
        )}
      </main>

      {/* Enhanced Meeting Controls */}
      <footer className="fixed bottom-0 left-0 right-0 p-8 bg-black/40 backdrop-blur-lg border-t border-white/10">
        <div className="flex items-center justify-center space-x-6">
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            size="lg"
            onClick={toggleMute}
            className={`rounded-2xl h-16 w-16 p-0 transition-smooth hover-lift ${
              isMuted 
                ? 'bg-red-500 hover:bg-red-600 shadow-glow' 
                : 'glass-effect hover:bg-white/20'
            }`}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          <Button
            variant={isTranscriptionEnabled ? "default" : "outline"}
            size="lg"
            onClick={toggleTranscription}
            className={`rounded-2xl h-16 px-8 transition-smooth hover-lift ${
              isTranscriptionEnabled 
                ? 'bg-transcription hover:bg-transcription/90 shadow-glow' 
                : 'glass-effect hover:bg-white/20 border-white/30'
            }`}
          >
            <FileText className="h-5 w-5 mr-3" />
            <span className="font-semibold">
              {isTranscriptionEnabled ? 'Stop Transcription' : 'Start Transcription'}
            </span>
          </Button>

          <Button
            variant="destructive"
            size="lg"
            onClick={handleLeaveMeeting}
            className="rounded-2xl h-16 w-16 p-0 bg-red-600 hover:bg-red-700 shadow-glow transition-smooth hover-lift"
          >
            <Phone className="h-6 w-6" />
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default Meeting;