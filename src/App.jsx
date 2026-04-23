import React, { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

function ConfettiCanvas({ fireSignal }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const particlesRef = useRef([]);

  const colors = useMemo(
    () => ["#8b5cf6", "#c084fc", "#5b2cff", "#ff4fd8", "#ffd27a", "#ffffff"],
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: true });

    const resize = () => {
      const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 1;

        p.vx *= 0.995;
        p.vy *= 0.995;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();

        if (p.life <= 0 || p.y > window.innerHeight + 60) {
          particles.splice(i, 1);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const burst = (amount = 180) => {
    const particles = particlesRef.current;
    const originX = window.innerWidth / 2;
    const originY = Math.min(window.innerHeight * 0.35, 320);

    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      const w = 6 + Math.random() * 8;
      const h = 6 + Math.random() * 14;

      particles.push({
        x: originX + (Math.random() * 24 - 12),
        y: originY + (Math.random() * 18 - 9),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (4 + Math.random() * 4),
        g: 0.14 + Math.random() * 0.08,
        w,
        h,
        rot: Math.random() * Math.PI,
        vr: Math.random() * 0.2 - 0.1,
        color: colors[(Math.random() * colors.length) | 0],
        life: 110 + ((Math.random() * 60) | 0),
        maxLife: 170
      });
    }
  };

  useEffect(() => {
    burst(220);
  }, []);

  useEffect(() => {
    if (!fireSignal) return;
    burst(260);
  }, [fireSignal]);

  return <canvas ref={canvasRef} className="confettiCanvas" aria-hidden="true" />;
}

function BalloonField({ count = 10 }) {
  const balloons = useMemo(() => {
    const palette = [
      { a: "#8b5cf6", b: "#c084fc" },
      { a: "#5b2cff", b: "#8b5cf6" },
      { a: "#ff4fd8", b: "#c084fc" },
      { a: "#ffd27a", b: "#c084fc" }
    ];

    return Array.from({ length: count }, (_, i) => {
      const p = palette[(Math.random() * palette.length) | 0];
      return {
        id: i,
        left: Math.random() * 100,
        size: 34 + Math.random() * 34,
        delay: Math.random() * 6,
        duration: 10 + Math.random() * 10,
        drift: -30 + Math.random() * 60,
        hueA: p.a,
        hueB: p.b
      };
    });
  }, [count]);

  return (
    <div className="balloonLayer" aria-hidden="true">
      {balloons.map((b) => (
        <div
          key={b.id}
          className="balloon"
          style={{
            left: `${b.left}%`,
            width: `${b.size}px`,
            height: `${b.size * 1.25}px`,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.duration}s`,
            "--drift": `${b.drift}px`,
            "--balloonA": b.hueA,
            "--balloonB": b.hueB
          }}
        >
          <div className="balloonBody" />
          <div className="balloonKnot" />
          <div className="balloonString" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [message, setMessage] = useState(
    "Happiest birthday baby ko!! We’ve celebrated your birthday three times already, and sana mas maraming beses pa nating ma celebrate yon together. I really hope na nagustuhan mo yung gift ko sayo, and sana ma enjoy mo yung birthday mo ngayon. Goodluck sa duty baby and happy birthday again! I love you"
  );

  const [fireSignal, setFireSignal] = useState(0);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const onCelebrate = () => setFireSignal((x) => x + 1);

  const onPlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
    }
  };

  const onPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.pause();
    };
  }, []);

  return (
    <div className="page">
      <ConfettiCanvas fireSignal={fireSignal} />
      <BalloonField count={12} />

      <main className="card" role="main">
        <audio ref={audioRef} src="/song.mp3" preload="auto" />

      <div className="headerRow">
        <h1 className="title">
          <span className="titleTop">Happy Birthday</span>
          <span className="name titleBottom">My Dearest Pau!</span>
        </h1>

        <img
          className="headerPic"
          src="/pau.png"
          alt="Pau"
          loading="eager"
          decoding="async"
        />
    </div>

        <div className="divider" />

        <div className="controls">
          <textarea
            id="messageInput"
            className="textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
          />

          <div className="row endRow">
            <button
              className="button ghost"
              onClick={onPlay}
              type="button"
              disabled={isPlaying}
              aria-disabled={isPlaying}
              title={isPlaying ? "Already playing" : "Play music"}
            >
              Play
            </button>

            <button
              className="button ghost"
              onClick={onPause}
              type="button"
              disabled={!isPlaying}
              aria-disabled={!isPlaying}
              title={!isPlaying ? "Already paused" : "Pause music"}
            >
              Pause
            </button>

            <button className="button" onClick={onCelebrate} type="button">
              uwu
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}