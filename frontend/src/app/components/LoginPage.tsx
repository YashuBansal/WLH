import { useState } from "react";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Checkbox } from "./ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { toast } from "sonner";
import { useTheme } from "../contexts/ThemeContext";
import logoImage from "figma:asset/007d0a0cf9bab525710407c4087405f0b6856b85.png";
import zoomLogo from "figma:asset/c6cb92659d2782ddd93dcf13aa901414ec348af5.png";
import wlhLogo from "figma:asset/ffdce0de8d32a1a1b1891dec5b4e3484f7fa3c4d.png";
import funnelLogo from "figma:asset/6135552eb99e858fe5160c301dae206d547ab430.png";
import pLogo from "figma:asset/319bb00389e8e35c7c523863a728ed25e3e61f69.png";
import sLogo from "figma:asset/dbbba7c36af0c6976ca82d264cb74de6b4a01842.png";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface LoginPageProps {
  onLoginSuccess: (email: string) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("demo@gmail.com");
  const [password, setPassword] = useState("Demo@123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true); // Default checked
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [forgotPasswordOpen, setForgotPasswordOpen] =
    useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (email === "demo@gmail.com" && password === "Demo@123") {
      toast.success("Login Successful 🎉", {
        style: {
          background: "#22B573",
          color: "white",
        },
      });
      setTimeout(() => {
        onLoginSuccess(email);
      }, 1500);
    } else {
      setError("Username / Password is invalid");
      setShake(true);
      setTimeout(() => setShake(false), 300);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Please check your email 📧", {
      style: {
        background: "#22B573",
        color: "white",
      },
    });
    setResetEmail("");
    setForgotPasswordOpen(false);
  };

  return (
    <div
      className={`relative flex items-center justify-center min-h-screen overflow-hidden transition-colors duration-500 ${
        theme === "dark" ? "bg-gray-900" : ""
      }`}
    >
      {/* Gradient Background with Animated Shapes */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background:
            theme === "dark"
              ? "linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #1e293b 75%, #0f172a 100%)"
              : "linear-gradient(135deg, #0a1628 0%, #1a2847 25%, #0f3460 50%, #1a2847 75%, #0a1628 100%)",
        }}
      >
        {/* Animated Gradient Orbs */}
        <div
          className={`absolute top-0 left-0 w-[500px] h-[500px] rounded-full blur-3xl animate-pulse-slow ${
            theme === "dark"
              ? "opacity-10 bg-gradient-to-r from-purple-600 to-pink-600"
              : "opacity-20 bg-gradient-to-r from-green-500 to-teal-500"
          }`}
        ></div>
        <div
          className={`absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse-slower ${
            theme === "dark"
              ? "opacity-10 bg-gradient-to-r from-blue-600 to-cyan-600"
              : "opacity-15 bg-gradient-to-r from-blue-500 to-purple-500"
          }`}
        ></div>
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full blur-3xl animate-pulse-slowest ${
            theme === "dark"
              ? "opacity-10 bg-gradient-to-r from-indigo-600 to-purple-600"
              : "opacity-10 bg-gradient-to-r from-cyan-500 to-green-400"
          }`}
        ></div>

        {/* Grid Pattern Overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{}}
        ></div>
      </div>

      {/* Floating Animated Logos */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Leads Logo - Top Left */}
        <div className="floating-logo floating-logo-1 absolute top-24 left-24">
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 opacity-50 blur-2xl"></div>
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-blue-500 opacity-30 blur-xl animate-pulse"></div>
            {/* White Circle Container */}
            <div
              className="relative w-24 h-24 bg-white rounded-full flex items-center justify-center p-4"
              style={{
                boxShadow:
                  "0 10px 40px rgba(59, 130, 246, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.9) inset",
              }}
            >
              <ImageWithFallback
                src={logoImage}
                alt="Leads"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Funnel Logo - Top Right */}
        <div className="floating-logo floating-logo-4 absolute top-24 right-24">
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 opacity-50 blur-2xl"></div>
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-green-500 opacity-30 blur-xl animate-pulse"></div>
            {/* White Circle Container */}
            <div
              className="relative w-24 h-24 bg-white rounded-full flex items-center justify-center p-4"
              style={{
                boxShadow:
                  "0 10px 40px rgba(34, 181, 115, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.9) inset",
              }}
            >
              <ImageWithFallback
                src={funnelLogo}
                alt="Funnel"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* P Logo - Middle Left */}
        <div className="floating-logo floating-logo-5 absolute top-1/2 -translate-y-1/2 left-24">
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 opacity-50 blur-2xl"></div>
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-teal-500 opacity-30 blur-xl animate-pulse"></div>
            {/* White Circle Container */}
            <div
              className="relative w-24 h-24 bg-white rounded-full flex items-center justify-center p-4"
              style={{
                boxShadow:
                  "0 10px 40px rgba(20, 184, 166, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.9) inset",
              }}
            >
              <ImageWithFallback
                src={pLogo}
                alt="P Logo"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* S Logo - Middle Right */}
        <div className="floating-logo floating-logo-6 absolute top-1/2 -translate-y-1/2 right-24">
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 opacity-50 blur-2xl"></div>
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-blue-500 opacity-30 blur-xl animate-pulse"></div>
            {/* White Circle Container */}
            <div
              className="relative w-24 h-24 bg-white rounded-full flex items-center justify-center p-4"
              style={{
                boxShadow:
                  "0 10px 40px rgba(59, 130, 246, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.9) inset",
              }}
            >
              <ImageWithFallback
                src={sLogo}
                alt="S Logo"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* WhatsApp Logo - Bottom Left */}
        <div className="floating-logo floating-logo-2 absolute bottom-24 left-24">
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 opacity-50 blur-2xl"></div>
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-green-500 opacity-30 blur-xl animate-pulse"></div>
            {/* White Circle Container */}
            <div
              className="relative w-24 h-24 bg-white rounded-full flex items-center justify-center p-4"
              style={{
                boxShadow:
                  "0 10px 40px rgba(37, 211, 102, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.9) inset",
              }}
            >
              <svg
                className="w-full h-full text-green-500"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Zoom Logo - Bottom Right */}
        <div className="floating-logo floating-logo-3 absolute bottom-24 right-24">
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 opacity-50 blur-2xl"></div>
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-blue-500 opacity-30 blur-xl animate-pulse"></div>
            {/* White Circle Container */}
            <div
              className="relative w-24 h-24 bg-white rounded-full flex items-center justify-center p-4"
              style={{
                boxShadow:
                  "0 10px 40px rgba(45, 140, 255, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.9) inset",
              }}
            >
              <ImageWithFallback
                src={zoomLogo}
                alt="Zoom"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Dark Mode Toggle - Top Right */}
      <button
        onClick={toggleTheme}
        className="fixed top-6 right-6 z-50 p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-300 hover:scale-110 group"
        style={{
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
        }}
        title={
          theme === "light"
            ? "Switch to Dark Mode"
            : "Switch to Light Mode"
        }
      >
        {theme === "light" ? (
          <Moon className="w-5 h-5 text-white group-hover:text-blue-300 transition-colors" />
        ) : (
          <Sun className="w-5 h-5 text-yellow-300 group-hover:text-yellow-200 transition-colors" />
        )}
      </button>

      {/* Glassmorphism Login Card */}
      <div
        className={`relative z-10 w-full max-w-md mx-4 login-card-fade ${
          shake ? "animate-shake" : ""
        }`}
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(15px)",
          WebkitBackdropFilter: "blur(15px)",
          borderRadius: "16px",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.25)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          padding: "48px 40px",
        }}
      >
        {/* Heading */}
        <div className="text-center mb-8">
          {/* Logo Image */}
          <div className="flex justify-center mb-4">
            <img
              src={wlhLogo}
              alt="Webinar Leads Hub"
              className="w-24 h-24 object-contain"
            />
          </div>

          <h1
            className="text-3xl text-white mb-2"
            style={{
              textShadow:
                "0 2px 10px rgba(0, 0, 0, 0.8), 0 0 20px rgba(34, 181, 115, 0.5)",
            }}
          >
            WEBINAR LEADS{" "}
            <span style={{ color: "#22B573" }}>HUB</span>
          </h1>
          <p className="text-lg text-white opacity-90">
            Welcome back 👋
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="block mb-2 text-white text-sm"
            >
              Email
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-12 rounded-lg bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:border-green-500 focus:ring-green-500 focus:bg-white/30 backdrop-blur-sm"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block mb-2 text-white text-sm"
            >
              Password
            </label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-12 rounded-lg bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:border-green-500 focus:ring-green-500 focus:bg-white/30 backdrop-blur-sm pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-all duration-300 w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-500/20 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) =>
                  setRememberMe(checked as boolean)
                }
                className="border-white/50 data-[state=checked]:bg-green-500"
              />
              <label
                htmlFor="remember"
                className="text-sm cursor-pointer text-white"
              >
                Remember me
              </label>
            </div>

            <Dialog
              open={forgotPasswordOpen}
              onOpenChange={setForgotPasswordOpen}
            >
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="text-sm hover:underline text-white"
                >
                  Forgot your password?
                </button>
              </DialogTrigger>
              <DialogContent
                className="sm:max-w-md"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <DialogHeader>
                  <DialogTitle style={{ color: "#071028" }}>
                    Reset Password
                  </DialogTitle>
                  <DialogDescription>
                    Enter your email address and we'll send you
                    a link to reset your password.
                  </DialogDescription>
                </DialogHeader>
                <form
                  onSubmit={handleForgotPassword}
                  className="space-y-4 mt-4"
                >
                  <div>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={resetEmail}
                      onChange={(e) =>
                        setResetEmail(e.target.value)
                      }
                      className="h-11"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-11"
                    style={{ backgroundColor: "#22B573" }}
                  >
                    Get Password
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Button
            type="submit"
            className="w-full h-12 transition-all hover:scale-105 hover:shadow-glow-button"
            style={{ backgroundColor: "#22B573" }}
          >
            Sign In
          </Button>

          <p className="text-center text-sm text-white/60">
            Use demo credentials: demo@gmail.com / Demo@123
          </p>
        </form>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          50% { transform: translateX(8px); }
          75% { transform: translateX(-6px); }
          90% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 300ms ease-in-out;
        }

        @keyframes float1 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(10px, -15px) rotate(5deg);
          }
          50% {
            transform: translate(-5px, -25px) rotate(-3deg);
          }
          75% {
            transform: translate(-15px, -10px) rotate(4deg);
          }
        }

        @keyframes float2 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          33% {
            transform: translate(-12px, 18px) rotate(-6deg);
          }
          66% {
            transform: translate(8px, 10px) rotate(4deg);
          }
        }

        @keyframes float3 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          30% {
            transform: translate(15px, -12px) rotate(7deg);
          }
          60% {
            transform: translate(-10px, -20px) rotate(-5deg);
          }
        }

        @keyframes float4 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(10px, -15px) rotate(5deg);
          }
          50% {
            transform: translate(-5px, -25px) rotate(-3deg);
          }
          75% {
            transform: translate(-15px, -10px) rotate(4deg);
          }
        }

        @keyframes float5 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(10px, -15px) rotate(5deg);
          }
          50% {
            transform: translate(-5px, -25px) rotate(-3deg);
          }
          75% {
            transform: translate(-15px, -10px) rotate(4deg);
          }
        }

        @keyframes float6 {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(10px, -15px) rotate(5deg);
          }
          50% {
            transform: translate(-5px, -25px) rotate(-3deg);
          }
          75% {
            transform: translate(-15px, -10px) rotate(4deg);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .floating-logo-1 {
          animation: float1 8s ease-in-out infinite;
        }

        .floating-logo-2 {
          animation: float2 10s ease-in-out infinite;
        }

        .floating-logo-3 {
          animation: float3 9s ease-in-out infinite;
        }

        .floating-logo-4 {
          animation: float1 7s ease-in-out infinite;
        }

        .floating-logo-5 {
          animation: float2 11s ease-in-out infinite;
        }

        .floating-logo-6 {
          animation: float3 8.5s ease-in-out infinite;
        }

        .login-card-fade {
          animation: fadeIn 0.8s ease-out;
        }

        .shadow-glow-green {
          box-shadow: 0 0 30px rgba(34, 181, 115, 0.6);
        }

        .shadow-glow-whatsapp {
          box-shadow: 0 0 30px rgba(37, 211, 102, 0.6);
        }

        .shadow-glow-zoom {
          box-shadow: 0 0 30px rgba(45, 140, 255, 0.6);
        }

        .shadow-glow-teal {
          box-shadow: 0 0 30px rgba(55, 215, 183, 0.6);
        }

        .shadow-glow-blue {
          box-shadow: 0 0 30px rgba(59, 130, 246, 0.6);
        }

        .shadow-glow-button {
          box-shadow: 0 0 20px rgba(34, 181, 115, 0.8);
        }

        @keyframes pulse-slow {
          0%, 100% {
            transform: scale(1);
            opacity: 0.2;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.25;
          }
        }

        @keyframes pulse-slower {
          0%, 100% {
            transform: scale(1);
            opacity: 0.15;
          }
          50% {
            transform: scale(1.15);
            opacity: 0.2;
          }
        }

        @keyframes pulse-slowest {
          0%, 100% {
            transform: scale(1) rotate(0deg);
            opacity: 0.1;
          }
          50% {
            transform: scale(1.2) rotate(180deg);
            opacity: 0.15;
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 8s ease-in-out infinite;
        }

        .animate-pulse-slower {
          animation: pulse-slower 10s ease-in-out infinite;
        }

        .animate-pulse-slowest {
          animation: pulse-slowest 12s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}