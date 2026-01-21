import React, { useState, useEffect, useRef } from "react";

// --- Game Constants ---
const GAME_DURATION = 15; // seconds
const GRANNY_SIZE = 70;
const FIREMAN_SIZE = 80;
const CATCH_DISTANCE = 60; // How close to trigger a catch
const BASE_SPEED = 5;
const FIREMAN_SPEED = 12; // Speed for arrow key movement
const COCONUTS_PER_CATCH = 2;

export default function App() {
  const [gameState, setGameState] = useState("hero"); // hero, playing, gameover
  const [score, setScore] = useState(0); // This now represents Coconuts
  const [highScore, setHighScore] = useState(0);

  // Asset Management - Hardcoded paths
  const [assets] = useState({
    granny: "./GrannyRun.jpg",
    fireman: "./FiremanRun.jpg",
    heroBg: "./Burning.jpg",
  });

  const startGame = () => {
    setScore(0);
    setGameState("playing");
  };

  const endGame = (finalScore) => {
    if (finalScore > highScore) setHighScore(finalScore);
    setGameState("gameover");
  };

  return (
    <div className="w-full h-screen overflow-hidden font-sans text-white select-none bg-slate-800">
      {gameState === "hero" && (
        <HeroScreen onStart={startGame} assets={assets} />
      )}

      {gameState === "playing" && (
        <GameCanvas onGameOver={endGame} setScore={setScore} assets={assets} />
      )}

      {gameState === "gameover" && (
        <GameOverScreen
          score={score}
          highScore={highScore}
          onRestart={startGame}
        />
      )}
    </div>
  );
}

// --- Components ---

function HeroScreen({ onStart, assets }) {
  return (
    <div
      className="relative flex flex-col items-center justify-center w-full h-full bg-cover bg-center transition-all duration-500"
      style={{
        backgroundImage: `url(${assets.heroBg})`,
        backgroundColor: "#334155",
      }}
    >
      <div className="absolute inset-0 "></div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-4xl px-4 animate-in fade-in zoom-in duration-500">
        <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-lg mb-2 text-center">
          COCONUT CHASE
        </h1>
        <p className="text-xl text-gray-200 mb-8 text-center max-w-xl">
          Use <strong>Arrow Keys</strong> to chase Granny! <br />
          You have <strong>{GAME_DURATION} seconds</strong>. <br />
          Catch her to win <strong>2 Coconuts</strong>!
        </p>

        <button
          onClick={onStart}
          className="group relative inline-flex items-center justify-center px-12 py-6 text-2xl font-bold text-white transition-all duration-200 bg-orange-600 rounded-full hover:bg-orange-500 hover:scale-105 hover:shadow-[0_0_30px_rgba(234,88,12,0.6)] shadow-xl cursor-pointer"
        >
          <span className="mr-3">🥥</span> START CHASE{" "}
          <span className="ml-3">🥥</span>
        </button>
      </div>
    </div>
  );
}

function GameOverScreen({ score, highScore, onRestart }) {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-slate-800 text-center p-6">
      <h2 className="text-6xl font-black text-white mb-2">TIME'S UP!</h2>
      <p className="text-xl text-gray-400 mb-8">Let's count your loot.</p>

      <div className="grid grid-cols-2 gap-8 mb-10 text-left bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl">
        <div className="flex flex-col items-center">
          <p className="text-sm text-gray-400 uppercase tracking-wider mb-1">
            Coconuts Won
          </p>
          <p className="text-6xl font-mono font-bold text-yellow-400">
            🥥 {score}
          </p>
        </div>
        <div className="flex flex-col items-center border-l border-slate-700">
          <p className="text-sm text-gray-400 uppercase tracking-wider mb-1">
            High Score
          </p>
          <p className="text-6xl font-mono font-bold text-white">{highScore}</p>
        </div>
      </div>

      <button
        onClick={onRestart}
        className="px-10 py-4 text-lg bg-white text-slate-900 font-bold rounded-full hover:bg-gray-200 transition-colors shadow-lg hover:shadow-white/20"
      >
        Chase Again
      </button>
    </div>
  );
}

// --- The Arena Game Engine ---

function GameCanvas({ onGameOver, setScore, assets }) {
  const canvasRef = useRef(null);
  const requestRef = useRef(null);
  const scoreRef = useRef(0);
  const keysPressed = useRef({});

  // Game State Refs
  const gameState = useRef({
    // Granny moves independently
    granny: {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: 5,
      vy: 3,
    },
    // Fireman controlled by keyboard
    fireman: { x: 100, y: 100 },
    particles: [], // visual effects
    startTime: Date.now(),
    timeLeft: GAME_DURATION,
    isRunning: true,
  });

  // Assets Refs
  const images = useRef({
    granny: null,
    fireman: null,
  });

  // Load Images
  useEffect(() => {
    if (assets.granny) {
      const img = new Image();
      img.src = assets.granny;
      img.onload = () => {
        images.current.granny = img;
      };
    }
    if (assets.fireman) {
      const img = new Image();
      img.src = assets.fireman;
      img.onload = () => {
        images.current.fireman = img;
      };
    }
  }, [assets]);

  // Input handling (Keyboard)
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current[e.key] = true;
    };
    const handleKeyUp = (e) => {
      keysPressed.current[e.key] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Start Loop
  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const spawnParticles = (x, y) => {
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      gameState.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color: `hsl(${Math.random() * 40 + 40}, 100%, 50%)`, // Yellow/Gold particles (Coconuts!)
      });
    }
  };

  const animate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const state = gameState.current;

    if (state.isRunning) {
      // 1. Logic Update
      const now = Date.now();
      const elapsed = (now - state.startTime) / 1000;
      state.timeLeft = Math.max(0, GAME_DURATION - elapsed);

      if (state.timeLeft <= 0) {
        state.isRunning = false;
        onGameOver(scoreRef.current);
      }

      // -- Fireman Movement (Arrow Keys) --
      const f = state.fireman;
      if (keysPressed.current["ArrowUp"] || keysPressed.current["w"])
        f.y -= FIREMAN_SPEED;
      if (keysPressed.current["ArrowDown"] || keysPressed.current["s"])
        f.y += FIREMAN_SPEED;
      if (keysPressed.current["ArrowLeft"] || keysPressed.current["a"])
        f.x -= FIREMAN_SPEED;
      if (keysPressed.current["ArrowRight"] || keysPressed.current["d"])
        f.x += FIREMAN_SPEED;

      // Clamp Fireman to screen
      if (f.x < FIREMAN_SIZE / 2) f.x = FIREMAN_SIZE / 2;
      if (f.x > canvas.width - FIREMAN_SIZE / 2)
        f.x = canvas.width - FIREMAN_SIZE / 2;
      if (f.y < FIREMAN_SIZE / 2) f.y = FIREMAN_SIZE / 2;
      if (f.y > canvas.height - FIREMAN_SIZE / 2)
        f.y = canvas.height - FIREMAN_SIZE / 2;

      // -- Granny Logic (Bouncing Ball + Fleeing) --
      const g = state.granny;

      // Calculate distance to player
      const dx = g.x - f.x;
      const dy = g.y - f.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Flee behavior: If player is close, accelerate away
      if (dist < 300) {
        g.vx += (dx / dist) * 0.8; // Slightly faster flee response
        g.vy += (dy / dist) * 0.8;
      }

      // Apply Friction/Speed Cap
      const speed = Math.sqrt(g.vx * g.vx + g.vy * g.vy);
      const maxSpeed = BASE_SPEED + scoreRef.current * 0.2; // Get faster as score increases
      if (speed > maxSpeed) {
        g.vx = (g.vx / speed) * maxSpeed;
        g.vy = (g.vy / speed) * maxSpeed;
      }
      // Minimum speed so she doesn't stop
      if (speed < 2) {
        g.vx *= 1.1;
        g.vy *= 1.1;
      }

      // Move Granny
      g.x += g.vx;
      g.y += g.vy;

      // Wall Bounce
      if (g.x < GRANNY_SIZE / 2) {
        g.x = GRANNY_SIZE / 2;
        g.vx *= -1;
      }
      if (g.x > canvas.width - GRANNY_SIZE / 2) {
        g.x = canvas.width - GRANNY_SIZE / 2;
        g.vx *= -1;
      }
      if (g.y < GRANNY_SIZE / 2) {
        g.y = GRANNY_SIZE / 2;
        g.vy *= -1;
      }
      if (g.y > canvas.height - GRANNY_SIZE / 2) {
        g.y = canvas.height - GRANNY_SIZE / 2;
        g.vy *= -1;
      }

      // -- Catch Logic --
      if (dist < CATCH_DISTANCE) {
        // CAUGHT!
        scoreRef.current += COCONUTS_PER_CATCH;
        setScore(scoreRef.current);
        spawnParticles(g.x, g.y);

        // Teleport Granny to random safe spot (far from player)
        let safe = false;
        while (!safe) {
          const rx = Math.random() * (canvas.width - 200) + 100;
          const ry = Math.random() * (canvas.height - 200) + 100;
          const rdx = rx - f.x;
          const rdy = ry - f.y;
          if (Math.sqrt(rdx * rdx + rdy * rdy) > 400) {
            g.x = rx;
            g.y = ry;
            safe = true;
          }
        }

        // Reset velocity
        g.vx = (Math.random() - 0.5) * 10;
        g.vy = (Math.random() - 0.5) * 10;
      }

      // -- Particle Logic --
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        if (p.life <= 0) state.particles.splice(i, 1);
      }
    }

    // 2. Render
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background Pattern
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Grid
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    const gridSize = 50;
    ctx.beginPath();
    for (let x = 0; x < canvas.width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
    }
    for (let y = 0; y < canvas.height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
    }
    ctx.stroke();

    // Draw Particles
    state.particles.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    });

    // Draw Granny (Target)
    const g = state.granny;
    if (images.current.granny) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(g.x, g.y, GRANNY_SIZE / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        images.current.granny,
        g.x - GRANNY_SIZE / 2,
        g.y - GRANNY_SIZE / 2,
        GRANNY_SIZE,
        GRANNY_SIZE
      );
      ctx.restore();
      // Ring
      ctx.strokeStyle = "#fbbf24"; // Coconut Yellow/Gold
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(g.x, g.y, GRANNY_SIZE / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(g.x, g.y, GRANNY_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "black";
      ctx.font = "30px Arial";
      ctx.textAlign = "center";
      ctx.fillText("👵", g.x, g.y + 10);
    }

    // Draw Fireman (Player)
    const f = state.fireman;
    if (images.current.fireman) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(f.x, f.y, FIREMAN_SIZE / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        images.current.fireman,
        f.x - FIREMAN_SIZE / 2,
        f.y - FIREMAN_SIZE / 2,
        FIREMAN_SIZE,
        FIREMAN_SIZE
      );
      ctx.restore();
      // Ring
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, FIREMAN_SIZE / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#ef4444"; // Red
      ctx.beginPath();
      ctx.arc(f.x, f.y, FIREMAN_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "30px Arial";
      ctx.textAlign = "center";
      ctx.fillText("👨‍🚒", f.x, f.y + 10);
    }

    if (state.isRunning) {
      requestRef.current = requestAnimationFrame(animate);
    }
  };

  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="relative w-full h-full bg-slate-800">
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* HUD */}
      <div className="absolute top-4 left-0 w-full flex justify-between px-8 pointer-events-none select-none">
        <div className="flex flex-col">
          <span className="text-gray-400 text-sm uppercase font-bold">
            Coconuts
          </span>
          <span className="text-4xl font-mono text-yellow-400 font-bold">
            🥥 {scoreRef.current}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-gray-400 text-sm uppercase font-bold">
            Time Left
          </span>
          <span
            className={`text-5xl font-mono font-bold ${
              gameState.current.timeLeft < 5
                ? "text-red-500 animate-pulse"
                : "text-white"
            }`}
          >
            {Math.ceil(gameState.current.timeLeft)}s
          </span>
        </div>
      </div>

      <div className="absolute bottom-4 w-full text-center text-white/30 text-sm pointer-events-none select-none">
        Use Arrow Keys or WASD to Move
      </div>
    </div>
  );
}
