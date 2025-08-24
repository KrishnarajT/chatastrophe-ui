// API service layer with graceful fallbacks and dummy data

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  duration: number;
  participants: string[];
  hasTranscription: boolean;
  status: 'completed' | 'active' | 'scheduled';
}

export interface MeetingParticipant {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isMuted: boolean;
  isVideoOff: boolean;
}

export interface TranscriptionSegment {
  id: string;
  speaker: string;
  text: string;
  timestamp: string;
}

// Mock API base URL - replace with your actual backend URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Utility function for API calls with graceful fallback
async function apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (response.ok) {
      return await response.json();
    }
    
    throw new Error(`API call failed: ${response.status}`);
  } catch (error) {
    console.warn(`API call to ${endpoint} failed, using dummy data:`, error);
    return getDummyData(endpoint) as T;
  }
}

// Dummy data for graceful fallbacks
function getDummyData(endpoint: string): any {
  switch (endpoint) {
    case '/auth/login':
      return {
        user: {
          id: 'user_123',
          email: 'demo@example.com',
          name: 'Demo User',
          avatar: null
        },
        token: 'dummy_jwt_token'
      };

    case '/meetings':
      return [
        {
          id: 'meeting_1',
          title: 'Team Standup',
          date: '2024-08-24T10:00:00Z',
          duration: 30,
          participants: ['John Doe', 'Jane Smith', 'Demo User'],
          hasTranscription: true,
          status: 'completed'
        },
        {
          id: 'meeting_2',
          title: 'Project Review',
          date: '2024-08-23T14:30:00Z',
          duration: 45,
          participants: ['Alice Johnson', 'Demo User'],
          hasTranscription: false,
          status: 'completed'
        },
        {
          id: 'meeting_3',
          title: 'Client Presentation',
          date: '2024-08-22T16:00:00Z',
          duration: 60,
          participants: ['Demo User', 'Client Name', 'Sarah Wilson'],
          hasTranscription: true,
          status: 'completed'
        }
      ];

    default:
      // Handle join meeting endpoints
      if (endpoint.includes('/join')) {
        return {
          participants: [
            {
              id: 'user_123',
              name: 'Demo User',
              email: 'demo@example.com',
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
          ]
        };
      }
      return {};
  }
}

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    return apiCall<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  logout: async () => {
    return apiCall<{ success: boolean }>('/auth/logout', {
      method: 'POST',
    });
  },

  getCurrentUser: async () => {
    return apiCall<User>('/auth/me');
  },
};

// Meetings API
export const meetingsAPI = {
  getUserMeetings: async () => {
    return apiCall<Meeting[]>('/meetings');
  },

  createMeeting: async (title: string) => {
    return apiCall<{ meetingId: string; joinUrl: string }>('/meetings', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  joinMeeting: async (meetingId: string) => {
    return apiCall<{ participants: MeetingParticipant[] }>(`/meetings/${meetingId}/join`, {
      method: 'POST',
    });
  },

  leaveMeeting: async (meetingId: string) => {
    return apiCall<{ success: boolean }>(`/meetings/${meetingId}/leave`, {
      method: 'POST',
    });
  },

  toggleTranscription: async (meetingId: string, enabled: boolean) => {
    return apiCall<{ success: boolean }>(`/meetings/${meetingId}/transcription`, {
      method: 'POST',
      body: JSON.stringify({ enabled }),
    });
  },

  getTranscription: async (meetingId: string) => {
    return apiCall<TranscriptionSegment[]>(`/meetings/${meetingId}/transcription`);
  },
};