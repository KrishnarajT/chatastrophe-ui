import { Button } from "@/components/ui/button";
import { Video, ArrowRight, Mic, Users, FileText, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="p-4 bg-primary rounded-2xl">
              <Video className="h-12 w-12 text-primary-foreground" />
            </div>
          </div>

          {/* Hero Content */}
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Personal Meet
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Video calls and meetings for your personal use. Connect, collaborate, 
            and communicate with high-quality audio and smart transcription.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              size="lg" 
              onClick={() => navigate("/login")}
              className="h-14 px-8 text-lg"
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate("/login")}
              className="h-14 px-8 text-lg"
            >
              Sign In
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            <div className="text-center p-6">
              <div className="p-3 bg-primary/10 rounded-full w-fit mx-auto mb-4">
                <Mic className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Crystal Clear Audio</h3>
              <p className="text-muted-foreground">
                High-quality audio calls with noise suppression and echo cancellation
              </p>
            </div>

            <div className="text-center p-6">
              <div className="p-3 bg-transcription/10 rounded-full w-fit mx-auto mb-4">
                <FileText className="h-8 w-8 text-transcription" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Smart Transcription</h3>
              <p className="text-muted-foreground">
                Real-time meeting transcription to never miss important details
              </p>
            </div>

            <div className="text-center p-6">
              <div className="p-3 bg-green-500/10 rounded-full w-fit mx-auto mb-4">
                <Shield className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Personal & Secure</h3>
              <p className="text-muted-foreground">
                Built for personal use with your privacy and security in mind
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card">
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">
            Personal Meet - Your private meeting space
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
