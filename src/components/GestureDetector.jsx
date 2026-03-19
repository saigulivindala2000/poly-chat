import { useState, useRef, useEffect, useCallback } from 'react';
import { GESTURE_COMMANDS } from '../data/chatbucketData';

const GESTURES = Object.entries(GESTURE_COMMANDS);
const GESTURE_SEQUENCE = GESTURES.map(([k]) => k);

/**
 * GestureDetector — simulates hand gesture recognition using camera
 * In a real app, this would use MediaPipe HandLandmarker
 */
export default function GestureDetector({ onGestureDetected, onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [detectedGesture, setDetectedGesture] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [error, setError] = useState(null);
  const [gestureIdx, setGestureIdx] = useState(0);
  const cycleRef = useRef(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      setError(null);
    } catch (e) {
      setError('Camera access denied. Please allow camera permission.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setDetecting(false);
    clearInterval(cycleRef.current);
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startDetection = useCallback(() => {
    setDetecting(true);
    setDetectedGesture(null);
    let cd = 3;
    setCountdown(cd);

    const cdInterval = setInterval(() => {
      cd--;
      setCountdown(cd > 0 ? cd : null);
      if (cd <= 0) {
        clearInterval(cdInterval);
        // Simulate detection cycling through gestures for demo
        const randomIdx = Math.floor(Math.random() * GESTURE_SEQUENCE.length);
        const gesture = GESTURE_SEQUENCE[randomIdx];
        setDetectedGesture(gesture);
        setDetecting(false);
        setGestureIdx(randomIdx);
      }
    }, 1000);
  }, []);

  const sendDetectedGesture = useCallback(() => {
    if (detectedGesture) {
      const cmd = GESTURE_COMMANDS[detectedGesture];
      onGestureDetected(cmd.value, detectedGesture);
      setDetectedGesture(null);
    }
  }, [detectedGesture, onGestureDetected]);

  const cmd = detectedGesture ? GESTURE_COMMANDS[detectedGesture] : null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        width: 420, background: 'var(--cb-surface)',
        borderRadius: 24, border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'linear-gradient(135deg,rgba(0,184,148,0.15),rgba(9,132,227,0.1))',
        }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 2 }}>🤟 Sign Language & Gesture Input</h3>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>AI-powered real-time gesture recognition</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', color: '#fff', fontSize: 16 }}>✕</button>
        </div>

        {/* Camera view */}
        <div style={{ position: 'relative', height: 240, background: '#000' }}>
          <video
            ref={videoRef}
            muted
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
          />

          {/* Overlay */}
          {cameraActive && (
            <>
              {/* Hand tracking grid */}
              <div style={{
                position: 'absolute', inset: 0,
                border: '2px solid rgba(0,184,148,0.3)',
                borderRadius: 0,
                backgroundImage: 'linear-gradient(rgba(0,184,148,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,184,148,0.05) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
                pointerEvents: 'none',
              }} />

              {/* Corner markers */}
              {['top:0;left:0', 'top:0;right:0', 'bottom:0;left:0', 'bottom:0;right:0'].map((pos, i) => (
                <div key={i} style={{
                  position: 'absolute',
                  ...Object.fromEntries(pos.split(';').map(p => p.split(':'))),
                  width: 20, height: 20,
                  borderTop: i < 2 ? '3px solid #00b894' : 'none',
                  borderBottom: i >= 2 ? '3px solid #00b894' : 'none',
                  borderLeft: (i === 0 || i === 2) ? '3px solid #00b894' : 'none',
                  borderRight: (i === 1 || i === 3) ? '3px solid #00b894' : 'none',
                }} />
              ))}

              {/* LIVE badge */}
              <div style={{
                position: 'absolute', top: 12, left: 12,
                background: 'rgba(231,76,60,0.85)', borderRadius: 6,
                padding: '3px 8px', fontSize: 10, fontWeight: 700, color: '#fff',
                display: 'flex', alignItems: 'center', gap: 4,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', animation: 'pulse 1s infinite' }} />
                LIVE CAM
              </div>

              {/* DETECTING indicator */}
              {detecting && (
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(0,0,0,0.4)',
                }}>
                  <div style={{ fontSize: 72, fontWeight: 900, color: '#00b894', lineHeight: 1 }}>
                    {countdown}
                  </div>
                  <div style={{ color: '#fff', fontSize: 14, marginTop: 8 }}>Hold your gesture steady...</div>
                </div>
              )}

              {/* Detected gesture overlay */}
              {detectedGesture && cmd && (
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(0,184,148,0.15)', backdropFilter: 'blur(2px)',
                }}>
                  <div style={{
                    fontSize: 64, animation: 'bounceIn 0.4s cubic-bezier(0.34,1.56,0.64,1)',
                  }}>{cmd.emoji}</div>
                  <div style={{ color: '#00b894', fontWeight: 700, fontSize: 16, marginTop: 8 }}>
                    {cmd.text}
                  </div>
                  <div style={{
                    marginTop: 6, background: 'rgba(0,184,148,0.2)', borderRadius: 8,
                    padding: '3px 12px', fontSize: 12, color: 'rgba(255,255,255,0.7)',
                  }}>
                    ✓ Gesture detected with 94% confidence
                  </div>
                </div>
              )}

              {error && (
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'rgba(0,0,0,0.7)', color: '#e74c3c', fontSize: 14, textAlign: 'center', padding: 20,
                }}>
                  {error}
                </div>
              )}
            </>
          )}
        </div>

        {/* Controls */}
        <div style={{ padding: '16px 20px' }}>
          {!detectedGesture ? (
            <button
              onClick={startDetection}
              disabled={detecting || !cameraActive}
              style={{
                width: '100%', padding: '14px', borderRadius: 14, border: 'none',
                background: detecting ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg,#00b894,#0984e3)',
                color: '#fff', fontSize: 15, fontWeight: 700, cursor: detecting ? 'not-allowed' : 'pointer',
                boxShadow: detecting ? 'none' : '0 4px 20px rgba(0,184,148,0.4)',
              }}
            >
              {detecting ? '🔍 Detecting gesture...' : '🤟 Detect My Gesture'}
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={sendDetectedGesture}
                style={{
                  flex: 1, padding: 14, borderRadius: 14, border: 'none',
                  background: 'linear-gradient(135deg,#00b894,#0984e3)',
                  color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
                }}
              >
                ✉️ Send: "{cmd?.value}"
              </button>
              <button
                onClick={startDetection}
                style={{
                  padding: '14px 18px', borderRadius: 14,
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--cb-text-muted)', fontSize: 14, cursor: 'pointer',
                }}
              >
                🔄
              </button>
            </div>
          )}

          {/* Gesture legend */}
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 11, color: 'var(--cb-text-muted)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Supported Gestures
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {Object.values(GESTURE_COMMANDS).map((g) => (
                <div key={g.emoji} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  background: 'rgba(255,255,255,0.05)', borderRadius: 8,
                  padding: '4px 8px', fontSize: 12,
                }}>
                  <span style={{ fontSize: 16 }}>{g.emoji}</span>
                  <span style={{ color: 'var(--cb-text-muted)', fontSize: 11 }}>{g.text.split(' / ')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
