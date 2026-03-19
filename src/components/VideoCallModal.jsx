import { useState, useEffect, useRef } from 'react';
import { getLang } from '../data/chatbucketData';

// Feature #2: Video Call UI with live subtitles, lip sync indicator, voice clone
export default function VideoCallModal({ contact, myLang, onClose }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [captionLang, setCaptionLang] = useState(myLang);
  const [showCaptions, setShowCaptions] = useState(true);
  const [lipSyncActive, setLipSyncActive] = useState(true);
  const [voiceCloneActive, setVoiceCloneActive] = useState(true);
  const [captionIdx, setCaptionIdx] = useState(0);
  const [e2eVerified, setE2eVerified] = useState(true);
  const [networkQuality, setNetworkQuality] = useState(92);

  const CAPTIONS = {
    en: [
      '"Hey! The translation works perfectly in real-time!"',
      '"I can hear you speaking in my language — amazing!"',
      '"ChatBucket is revolutionary for video calls!"',
      '"The lip sync matches my mouth movements!"',
    ],
    hi: [
      '"अरे! अनुवाद रियल-टाइम में बहुत अच्छा काम करता है!"',
      '"मैं अपनी भाषा में सुन सकता हूँ — शानदार!"',
      '"वीडियो कॉल के लिए ChatBucket क्रांतिकारी है!"',
      '"लिप सिंक मेरे मुँह की हरकतों से मेल खाता है!"',
    ],
    te: [
      '"అనువాదం రియల్-టైమ్‌లో అద్భుతంగా పనిచేస్తోంది!"',
      '"నా భాషలో వినగలుగుతున్నాను — అద్భుతం!"',
      '"వీడియో కాల్స్‌కి ChatBucket విప్లవాత్మకం!"',
    ],
  };

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => { if (videoRef.current) videoRef.current.srcObject = stream; })
      .catch(() => {});
    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setCaptionIdx(i => (i + 1) % 4), 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNetworkQuality(85 + Math.floor(Math.random() * 14)), 3000);
    return () => clearInterval(t);
  }, []);

  const fmtTime = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  const captions = CAPTIONS[captionLang] || CAPTIONS.en;

  return (
    <div style={{ position:'fixed',inset:0,zIndex:3000,background:'#000',display:'flex',alignItems:'center',justifyContent:'center' }}>
      {/* Main video (contact) */}
      <div style={{ position:'absolute',inset:0,background:contact.avatarBg || 'linear-gradient(135deg,#1a1a2e,#16213e)' }}>
        <div style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.3)' }} />
        <div style={{ position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',textAlign:'center' }}>
          <div style={{ width:120,height:120,borderRadius:'50%',background:contact.avatarBg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:56,margin:'0 auto 16px',boxShadow:'0 0 40px rgba(0,184,148,0.4)',animation:'pulse 3s ease-in-out infinite' }}>{contact.avatar}</div>
          <div style={{ fontSize:24,fontWeight:700,color:'#fff' }}>{contact.name}</div>
          <div style={{ fontSize:14,color:'rgba(255,255,255,0.6)',marginTop:4 }}>{getLang(contact.language).flag} {getLang(contact.language).name}</div>
        </div>
      </div>

      {/* Self camera - pip */}
      <div style={{ position:'absolute',top:20,right:20,width:180,height:240,borderRadius:16,overflow:'hidden',border:'2px solid rgba(0,184,148,0.5)',boxShadow:'0 8px 30px rgba(0,0,0,0.6)' }}>
        <video ref={videoRef} autoPlay muted playsInline style={{ width:'100%',height:'100%',objectFit:'cover',transform:'scaleX(-1)' }} />
        {videoOff && <div style={{ position:'absolute',inset:0,background:'#1a1a2e',display:'flex',alignItems:'center',justifyContent:'center',fontSize:40 }}>📷</div>}
      </div>

      {/* Top bar */}
      <div style={{ position:'absolute',top:0,left:0,right:0,padding:'16px 24px',display:'flex',justifyContent:'space-between',alignItems:'center',background:'linear-gradient(to bottom,rgba(0,0,0,0.7),transparent)' }}>
        <div style={{ display:'flex',alignItems:'center',gap:12 }}>
          {/* E2E encryption badge - Feature #18 */}
          {e2eVerified && (
            <div style={{ display:'flex',alignItems:'center',gap:5,background:'rgba(0,184,148,0.15)',border:'1px solid rgba(0,184,148,0.3)',borderRadius:20,padding:'4px 12px',fontSize:11,color:'#00b894',fontWeight:600 }}>
              🔒 End-to-End Encrypted
            </div>
          )}
          <div style={{ background:'rgba(0,0,0,0.5)',borderRadius:8,padding:'4px 12px',fontSize:13,color:'#fff' }}>
            {fmtTime(elapsed)}
          </div>
          <div style={{ background:'rgba(0,0,0,0.5)',borderRadius:8,padding:'4px 10px',fontSize:11,color:'#00b894',fontWeight:600 }}>
            📶 {networkQuality}%
          </div>
        </div>
        <button onClick={onClose} style={{ background:'rgba(255,255,255,0.1)',border:'none',borderRadius:'50%',width:40,height:40,color:'#fff',cursor:'pointer',fontSize:20 }}>✕</button>
      </div>

      {/* AI overlay indicators */}
      <div style={{ position:'absolute',top:80,left:24,display:'flex',flexDirection:'column',gap:8 }}>
        {/* Lip Sync - Feature #2 */}
        <div onClick={() => setLipSyncActive(v=>!v)} style={{ display:'flex',alignItems:'center',gap:6,background:lipSyncActive?'rgba(108,92,231,0.2)':'rgba(255,255,255,0.05)',border:`1px solid ${lipSyncActive?'rgba(108,92,231,0.4)':'rgba(255,255,255,0.1)'}`,borderRadius:12,padding:'6px 14px',fontSize:12,color:lipSyncActive?'#a29bfe':'rgba(255,255,255,0.5)',cursor:'pointer',fontWeight:600 }}>
          💋 Lip Sync {lipSyncActive ? 'ON' : 'OFF'}
          {lipSyncActive && <span style={{ width:6,height:6,borderRadius:'50%',background:'#a29bfe',animation:'pulse 1s infinite' }} />}
        </div>
        {/* Voice Clone */}
        <div onClick={() => setVoiceCloneActive(v=>!v)} style={{ display:'flex',alignItems:'center',gap:6,background:voiceCloneActive?'rgba(0,184,148,0.2)':'rgba(255,255,255,0.05)',border:`1px solid ${voiceCloneActive?'rgba(0,184,148,0.4)':'rgba(255,255,255,0.1)'}`,borderRadius:12,padding:'6px 14px',fontSize:12,color:voiceCloneActive?'#00b894':'rgba(255,255,255,0.5)',cursor:'pointer',fontWeight:600 }}>
          🗣️ Voice Clone {voiceCloneActive ? 'ON' : 'OFF'}
        </div>
        {/* Translation active */}
        <div style={{ display:'flex',alignItems:'center',gap:6,background:'rgba(0,184,148,0.15)',border:'1px solid rgba(0,184,148,0.3)',borderRadius:12,padding:'6px 14px',fontSize:12,color:'#00b894',fontWeight:600 }}>
          🌐 {getLang(myLang).flag} → {getLang(contact.language).flag} LIVE
        </div>
      </div>

      {/* Subtitles */}
      {showCaptions && (
        <div style={{ position:'absolute',bottom:120,left:'50%',transform:'translateX(-50%)',width:'70%',maxWidth:600 }}>
          <div style={{ display:'flex',justifyContent:'center',gap:6,marginBottom:8 }}>
            {['en','hi','te'].map(l => (
              <button key={l} onClick={() => setCaptionLang(l)} style={{ background:captionLang===l?'rgba(0,184,148,0.7)':'rgba(0,0,0,0.5)',border:'none',borderRadius:6,padding:'3px 10px',color:'#fff',fontSize:11,cursor:'pointer',fontWeight:captionLang===l?700:400 }}>
                {getLang(l).flag} {getLang(l).name}
              </button>
            ))}
          </div>
          <div style={{ background:'rgba(0,0,0,0.75)',borderRadius:14,padding:'10px 20px',textAlign:'center',border:'1px solid rgba(0,184,148,0.2)' }}>
            <div style={{ fontSize:10,color:'#00b894',fontWeight:700,marginBottom:4 }}>🌐 AI LIVE TRANSLATION</div>
            <div style={{ color:'#fff',fontSize:16,fontStyle:'italic',lineHeight:1.5 }}>{captions[captionIdx % captions.length]}</div>
          </div>
        </div>
      )}

      {/* Bottom controls */}
      <div style={{ position:'absolute',bottom:0,left:0,right:0,padding:'24px',display:'flex',justifyContent:'center',gap:16,background:'linear-gradient(to top,rgba(0,0,0,0.8),transparent)' }}>
        <button onClick={() => setMuted(v=>!v)} style={{ width:56,height:56,borderRadius:'50%',border:'none',background:muted?'rgba(231,76,60,0.8)':'rgba(255,255,255,0.15)',color:'#fff',cursor:'pointer',fontSize:22,backdropFilter:'blur(10px)' }}>
          {muted ? '🔇' : '🎤'}
        </button>
        <button onClick={() => setVideoOff(v=>!v)} style={{ width:56,height:56,borderRadius:'50%',border:'none',background:videoOff?'rgba(231,76,60,0.8)':'rgba(255,255,255,0.15)',color:'#fff',cursor:'pointer',fontSize:22 }}>
          {videoOff ? '📷' : '📹'}
        </button>
        <button onClick={() => setShowCaptions(v=>!v)} style={{ width:56,height:56,borderRadius:'50%',border:'none',background:showCaptions?'rgba(0,184,148,0.3)':'rgba(255,255,255,0.15)',color:'#fff',cursor:'pointer',fontSize:14,fontWeight:800 }}>
          CC
        </button>
        <button style={{ width:56,height:56,borderRadius:'50%',border:'none',background:'rgba(255,255,255,0.15)',color:'#fff',cursor:'pointer',fontSize:22 }}>📱</button>
        <button onClick={onClose} style={{ width:56,height:56,borderRadius:'50%',border:'none',background:'#e74c3c',color:'#fff',cursor:'pointer',fontSize:22,boxShadow:'0 4px 20px rgba(231,76,60,0.5)' }}>📞</button>
      </div>
    </div>
  );
}
