import { useState, useRef, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { generatePassword, calculateStrength } from "@/lib/password";
import { SecurityMonitor } from "@/lib/security-monitor";
import { Copy, RefreshCw, Shield, AlertTriangle } from "lucide-react";

const PasswordGenerator = () => {
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [length, setLength] = useState([12]);
  const [options, setOptions] = useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: false,
  });
  
  // SECURITY: Client-side rate limiting to prevent abuse and brute force attacks
  // Tracks generation attempts in a sliding window to limit frequency
  const generationAttempts = useRef<number[]>([]);
  const MAX_GENERATIONS_PER_MINUTE = 30;

  // SECURITY: Real-time security monitoring integration
  // Monitors browser security features and provides user warnings
  const [securityStatus, setSecurityStatus] = useState<{
    secure: boolean;
    criticalIssues: number;
    highIssues: number;
    recommendations: string[];
  }>({ secure: true, criticalIssues: 0, highIssues: 0, recommendations: [] });

  useEffect(() => {
    const monitor = SecurityMonitor.getInstance();
    const updateSecurityStatus = () => {
      const status = monitor.getSecurityStatus();
      const recommendations = monitor.getRecommendations();
      setSecurityStatus({
        secure: status.secure,
        criticalIssues: status.criticalIssues,
        highIssues: status.highIssues,
        recommendations
      });
    };
    
    // Initial security check
    updateSecurityStatus();
    
    // SECURITY: Periodic security status updates to catch runtime changes
    const interval = setInterval(updateSecurityStatus, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  /**
   * SECURITY: Rate limiting implementation using sliding window
   * Prevents password generation abuse by limiting requests per time window
   */
  const isRateLimited = () => {
    const now = Date.now();
    const oneMinuteAgo = now - 60000;
    
    // Clean up old attempts (sliding window)
    generationAttempts.current = generationAttempts.current.filter(
      timestamp => timestamp > oneMinuteAgo
    );
    
    return generationAttempts.current.length >= MAX_GENERATIONS_PER_MINUTE;
  };

  /**
   * SECURITY: Multi-layer password generation with safety checks
   * 1. Security environment validation
   * 2. Rate limiting check
   * 3. Secure password generation
   * 4. User security notifications
   */
  const handleGenerate = () => {
    const monitor = SecurityMonitor.getInstance();
    
    // SECURITY: Pre-generation safety check
    if (!monitor.isSafeToGenerate()) {
      toast({
        title: "Security Warning",
        description: "Cannot generate secure passwords. Please check your connection and browser security.",
        variant: "destructive",
      });
      return;
    }

    // SECURITY: Rate limiting enforcement
    if (isRateLimited()) {
      toast({
        title: "Rate Limited",
        description: `Too many password generations. Please wait a minute before generating more.`,
        variant: "destructive",
      });
      return;
    }

    try {
      // Generate cryptographically secure password
      const newPassword = generatePassword(length[0], options);
      setPassword(newPassword);
      
      // Record this generation attempt for rate limiting
      generationAttempts.current.push(Date.now());
      
      // SECURITY: Show security recommendations to improve user security posture
      if (securityStatus.recommendations.length > 0) {
        toast({
          title: "Security Notice",
          description: securityStatus.recommendations[0],
          variant: "default",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate password. Please try again.",
        variant: "destructive",
      });
    }
  };

  /**
   * SECURITY: Enhanced clipboard handling with fallback mechanisms
   * Handles both modern Clipboard API and legacy fallback methods
   */
  const handleCopy = async () => {
    try {
      // Modern secure clipboard API
      await navigator.clipboard.writeText(password);
      toast({
        title: "Copied!",
        description: "Password copied to clipboard",
      });
    } catch (error) {
      // SECURITY: Fallback for browsers without clipboard API support
      const textArea = document.createElement('textarea');
      textArea.value = password;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        toast({
          title: "Copied!",
          description: "Password copied to clipboard",
        });
      } catch (fallbackError) {
        toast({
          title: "Copy Failed",
          description: "Unable to copy password. Please copy manually.",
          variant: "destructive",
        });
      }
      document.body.removeChild(textArea);
    }
  };

  const strength = calculateStrength(password, options);
  const getStrengthColor = () => {
    if (strength < 25) return "bg-red-500";
    if (strength < 50) return "bg-orange-500";
    if (strength < 75) return "bg-yellow-500";
    return "bg-green-500";
  };

  return (
    <div className="w-full max-w-md p-6 bg-white border border-gray-200 rounded-lg shadow-lg">
      {/* SECURITY: Header with real-time security status indicator */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Password Generator</h2>
        <div className="flex items-center gap-2">
          {securityStatus.secure ? (
            <Shield className="h-5 w-5 text-green-500" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
          )}
          {!securityStatus.secure && (
            <span className="text-xs text-yellow-600">
              {securityStatus.criticalIssues > 0 ? 'Critical' : 'Warning'}
            </span>
          )}
        </div>
      </div>
      
      <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-200">
        <div className="flex items-center gap-2">
          {password ? (
            <code className="font-mono text-lg text-gray-900 flex-1 overflow-x-auto">
              {password}
            </code>
          ) : (
            <span className="text-gray-500 text-lg flex-1">
              Click Generate Password
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="hover:bg-gray-100"
            disabled={!password}
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="mt-2 h-2 rounded-full bg-gray-200 overflow-hidden">
          <div
            className={`h-full ${getStrengthColor()} transition-all duration-300`}
            style={{ width: `${strength}%` }}
          />
        </div>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-gray-700 text-sm">Password Length: {length[0]}</label>
          <Slider
            value={length}
            onValueChange={setLength}
            max={32}
            min={8}
            step={1}
            className="py-4"
          />
        </div>

        <div className="space-y-3">
          {Object.entries(options).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <label className="text-gray-700 capitalize">{key}</label>
              <Switch
                checked={value}
                onCheckedChange={(checked) =>
                  setOptions((prev) => ({ ...prev, [key]: checked }))
                }
              />
            </div>
          ))}
        </div>

        <Button
          className="w-full"
          onClick={handleGenerate}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Generate Password
        </Button>
      </div>
    </div>
  );
};

export default PasswordGenerator;