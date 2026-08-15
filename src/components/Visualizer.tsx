import React, { useEffect, useRef } from 'react';
import { rockyAudioEngine } from '../services/rockyEngine';

export const Visualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const analyser = rockyAudioEngine.getAnalyser();

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle systems
    interface Particle {
      x: number;
      y: number;
      size: number;
      speedY: number;
      alpha: number;
      color: string;
    }
    const particles: Particle[] = [];

    const draw = () => {
      animationId = requestAnimationFrame(draw);

      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;

      // 1. Draw solid retro grid background
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(0, 0, w, h);

      // 2. Draw blocky screen grid lines
      ctx.strokeStyle = '#f2e2be';
      ctx.lineWidth = 1;
      const gridSize = 16; // smaller grid for tiny corner screen
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 3. Draw centerline
      ctx.strokeStyle = 'rgba(45, 36, 36, 0.15)';
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // 4. Retrieve audio data or simulate electromagnetic background static
      let waveData = new Float32Array(256);
      let isPlaying = false;

      if (analyser) {
        const values = analyser.getValue() as Float32Array;
        let sumSquare = 0;
        for (let i = 0; i < values.length; i++) {
          waveData[i] = values[i];
          sumSquare += values[i] * values[i];
        }
        const rms = Math.sqrt(sumSquare / values.length);
        if (rms > 0.005) {
          isPlaying = true;
        }
      }

      // Silent state static noise
      if (!isPlaying) {
        for (let i = 0; i < waveData.length; i++) {
          waveData[i] = (Math.random() - 0.5) * 0.03;
        }
      }

      // 5. Draw the Waveform (Solid Pixel style - no neon glow)
      ctx.strokeStyle = isPlaying ? '#f08134' : '#2d2424'; // Orange when playing, Brown when idle
      ctx.lineWidth = isPlaying ? 2 : 1;
      ctx.shadowBlur = 0; // No glowing effects

      ctx.beginPath();
      const sliceWidth = w / waveData.length;
      let x = 0;

      for (let i = 0; i < waveData.length; i++) {
        const v = waveData[i] * 1.1;
        const y = (v * h) / 2 + h / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // 6. Draw floating blocky particles
      if (isPlaying && Math.random() < 0.2) {
        particles.push({
          x: Math.random() * w,
          y: h - 4,
          size: Math.random() * 2 + 1, // smaller pixel particles
          speedY: -(Math.random() * 1.2 + 0.3),
          alpha: 1.0,
          color: Math.random() > 0.5 ? '#5db3a4' : '#f08134' // Teal or Orange
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.y += p.speedY;
        p.alpha -= 0.02;

        if (p.alpha <= 0 || p.y < 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        // Draw square pixel particles instead of circles
        ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
      }
      ctx.globalAlpha = 1.0;
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <div className="relative w-full h-full bg-[#000] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
