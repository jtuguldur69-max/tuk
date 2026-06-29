import { useState, useEffect, useRef, PointerEvent } from 'react';
import { X, RotateCcw, Trophy, Activity } from 'lucide-react';

interface VolleyballGameProps {
  onClose: () => void;
}

export function VolleyballGame({ onClose }: VolleyballGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('tuguldur_volleyball_high_score');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Game physics variables using refs to avoid re-render lag
  const ballRef = useRef({
    x: 200,
    y: 100,
    vx: 3,
    vy: 0,
    radius: 18,
    gravity: 0.25,
    bounce: -0.85,
  });

  const paddleRef = useRef({
    x: 200,
    y: 350,
    width: 80,
    height: 12,
    targetX: 200,
  });

  // Load high score from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('tuguldur_volleyball_high_score');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  // Set high score
  const updateHighScore = (newScore: number) => {
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('tuguldur_volleyball_high_score', newScore.toString());
    }
  };

  // Start the game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const ball = ballRef.current;
    const paddle = paddleRef.current;

    // Reset positions on start
    ball.x = canvas.width / 2;
    ball.y = 80;
    ball.vx = (Math.random() - 0.5) * 4;
    ball.vy = 2;
    setScore(0);

    const updateGame = () => {
      // 1. Move paddle smoothly towards target
      paddle.x += (paddle.targetX - paddle.x) * 0.3;
      // Clamp paddle inside canvas
      if (paddle.x < 0) paddle.x = 0;
      if (paddle.x + paddle.width > canvas.width) paddle.x = canvas.width - paddle.width;

      // 2. Physics & movement for ball
      ball.vy += ball.gravity;
      ball.x += ball.vx;
      ball.y += ball.vy;

      // Wall collisions (left / right)
      if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.vx = -ball.vx * 0.9;
      } else if (ball.x + ball.radius > canvas.width) {
        ball.x = canvas.width - ball.radius;
        ball.vx = -ball.vx * 0.9;
      }

      // Top ceiling collision
      if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.vy = -ball.vy * 0.9;
      }

      // Bottom out (Game over)
      if (ball.y + ball.radius > canvas.height) {
        setGameState('gameover');
        return;
      }

      // 3. Collision with dynamic paddle
      const ballNextY = ball.y + ball.radius;
      if (
        ball.x >= paddle.x &&
        ball.x <= paddle.x + paddle.width &&
        ballNextY >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.vy > 0
      ) {
        // Bounce ball upwards
        ball.y = paddle.y - ball.radius;
        ball.vy = ball.bounce * (8 + Math.abs(ball.vx) * 0.1);
        
        // Dynamic angle deflection based on where the ball hits the paddle
        const hitPoint = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
        ball.vx = hitPoint * 6 + (Math.random() - 0.5);

        // Score increment
        setScore((prev) => {
          const next = prev + 1;
          updateHighScore(next);
          return next;
        });
      }

      // 4. Render
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw background glow pattern inside canvas
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Net style design line across mid-height
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      // Draw Volleyball Paddle (Set of arms/hands)
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
      ctx.shadowBlur = 8;
      
      // Rounded dynamic paddle representing modern court styling
      ctx.beginPath();
      ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 6);
      ctx.fill();
      ctx.shadowBlur = 0; // reset

      // Draw Volleyball
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#fef08a'; // Bright yellow volleyball style
      ctx.fill();

      // Volleyball lines
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, -Math.PI / 4, Math.PI * 0.75);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, Math.PI * 0.75, -Math.PI / 4);
      ctx.stroke();

      // Request next frame
      animationId = requestAnimationFrame(updateGame);
    };

    animationId = requestAnimationFrame(updateGame);
    return () => cancelAnimationFrame(animationId);
  }, [gameState]);

  // Handle pointer/mouse moves inside container
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    paddleRef.current.targetX = x - paddleRef.current.width / 2;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div 
        ref={containerRef}
        className="liquid-glass border border-white/20 w-full max-w-md rounded-2xl overflow-hidden flex flex-col items-center p-6 shadow-2xl transition-all"
        onPointerMove={handlePointerMove}
      >
        {/* Header */}
        <div className="w-full flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-yellow-400 animate-pulse" />
            <h2 className="text-xl font-semibold tracking-tight">Волейбол Тоглоом</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Stats Row */}
        <div className="w-full flex justify-between items-center mb-4 bg-white/5 rounded-xl px-4 py-2 text-sm border border-white/5">
          <div className="flex items-center gap-1.5">
            <span className="text-gray-400">Оноо:</span>
            <span className="font-semibold text-lg text-yellow-400">{score}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="text-gray-400">Дээд амжилт:</span>
            <span className="font-semibold text-white">{highScore}</span>
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="relative w-full aspect-[4/5] bg-neutral-950/80 rounded-xl overflow-hidden border border-white/10">
          <canvas 
            ref={canvasRef}
            width={400}
            height={500}
            className="w-full h-full block cursor-none"
          />

          {/* Idle overlay */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 p-4 text-center">
              <span className="text-5xl mb-4">🏐</span>
              <p className="text-lg font-medium mb-1">Волейбол Хадгалах Тэмцээн</p>
              <p className="text-xs text-gray-400 max-w-xs mb-6 leading-relaxed">
                Хулгана эсвэл хуруугаараа хавтанг удирдан волейболын бөмбөгийг газарт уналгүй ойлгоорой.
              </p>
              <button 
                onClick={() => setGameState('playing')}
                className="bg-white text-black font-semibold px-6 py-2.5 rounded-lg text-sm hover:bg-gray-200 transition-colors cursor-pointer"
              >
                Тоглоом Эхлэх
              </button>
            </div>
          )}

          {/* Game Over overlay */}
          {gameState === 'gameover' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 p-4 text-center">
              <span className="text-5xl mb-4">💥</span>
              <h3 className="text-xl font-bold text-red-500 mb-1">Тоглоом Дууслаа</h3>
              <p className="text-sm text-gray-300 mb-4">Таны авсан оноо: <span className="font-bold text-yellow-400">{score}</span></p>
              
              {score >= highScore && score > 0 && (
                <div className="mb-4 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-3 py-1 rounded-full text-xs flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5" /> Шинэ дээд амжилт!
                </div>
              )}

              <button 
                onClick={() => setGameState('playing')}
                className="flex items-center gap-2 bg-white text-black font-semibold px-6 py-2.5 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Дахин тоглох
              </button>
            </div>
          )}
        </div>

        {/* Footer info instructions */}
        <div className="w-full text-center mt-3">
          <p className="text-[11px] text-gray-500">
            Төгөлдөрийн волейболын ур чадварыг сорьж, бөмбөгийг тасралтгүй тогшоорой!
          </p>
        </div>
      </div>
    </div>
  );
}
