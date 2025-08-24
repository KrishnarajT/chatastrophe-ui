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
    <div className="min-h-screen bg-meeting text-meeting-foreground">
      {/* Header */}
      <header className="p-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ChevronLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <div className="flex items-center space-x-2">
            <Circle className="h-3 w-3 text-red-500 fill-current animate-pulse" />
            <span className="text-sm font-medium">Meeting {formatDuration(meetingDuration)}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="bg-white/10 text-white border-white/20">
            <Users className="h-3 w-3 mr-1" />
            {participants.length} participants
          </Badge>
          {isTranscriptionEnabled && (
            <Badge className="bg-transcription text-white">
              <FileText className="h-3 w-3 mr-1" />
              Transcribing
            </Badge>
          )}
        </div>
      </header>

      {/* Main meeting area */}
      <main className="flex-1 p-6">
        {/* Participants Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {participants.map((participant) => (
            <Card key={participant.id} className="bg-participant border-white/10 aspect-video flex items-center justify-center relative">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xl font-bold mb-2 mx-auto">
                  {getParticipantInitials(participant.name)}
                </div>
                <p className="text-sm font-medium text-white">{participant.name}</p>
                <p className="text-xs text-white/70">{participant.email}</p>
              </div>
              
              {/* Mute indicator */}
              <div className="absolute bottom-2 right-2">
                {participant.isMuted ? (
                  <div className="bg-red-500 p-1 rounded-full">
                    <MicOff className="h-3 w-3 text-white" />
                  </div>
                ) : (
                  <div className="bg-green-500 p-1 rounded-full">
                    <Mic className="h-3 w-3 text-white" />
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Transcription Panel */}
        {isTranscriptionEnabled && (
          <Card className="bg-white/5 border-white/10 mb-6">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Live Transcription
              </h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {transcription.length === 0 ? (
                  <p className="text-white/60 text-sm">Transcription will appear here...</p>
                ) : (
                  transcription.map((segment) => (
                    <div key={segment.id} className="text-sm">
                      <span className="font-medium text-primary">{segment.speaker}:</span>
                      <span className="text-white/90 ml-2">{segment.text}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </Card>
        )}
      </main>

      {/* Meeting Controls */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 bg-meeting/90 backdrop-blur-sm border-t border-white/10">
        <div className="flex items-center justify-center space-x-4">
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            size="lg"
            onClick={toggleMute}
            className="rounded-full h-12 w-12 p-0"
          >
            {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>

          <Button
            variant={isTranscriptionEnabled ? "default" : "outline"}
            size="lg"
            onClick={toggleTranscription}
            className="rounded-full h-12 px-6"
          >
            <FileText className="h-5 w-5 mr-2" />
            {isTranscriptionEnabled ? 'Stop Transcription' : 'Start Transcription'}
          </Button>

          <Button
            variant="destructive"
            size="lg"
            onClick={handleLeaveMeeting}
            className="rounded-full h-12 w-12 p-0 bg-red-600 hover:bg-red-700"
          >
            <Phone className="h-5 w-5" />
          </Button>
        </div>
      </footer>
    </div>
  );
};

export default Meeting;