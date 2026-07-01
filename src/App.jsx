import React, { useState, useRef, useEffect } from 'react';

// --- CONFIGURATION THEME UI ---
const UI_THEME = {
  bgColor: '#FDFBF7',       
  cardBg: '#FFFFFF',        
  accentColor: '#E6DAD3',   
  textColor: '#4A3525',     
  darkTextColor: '#5C412E', 
  btnColor: '#6F4E37',      
  btnTextColor: '#FFFFFF',
};

const LIST_EFFECTS = [
  { id: 'none', name: 'Original ✨', filter: 'none' },
  { id: 'grayscale', name: 'B&W 🖤', filter: 'grayscale(1)' },
  { id: 'sepia', name: 'Vintage ☕', filter: 'sepia(0.8)' },
  { id: 'warm', name: 'Warm 🍯', filter: 'brightness(1.1) sepia(0.15) saturate(1.2)' },
  { id: 'cool', name: 'Cool ❄️', filter: 'contrast(1.05) brightness(1.1) hue-rotate(185deg) saturate(0.7)' },
  { id: 'soft', name: 'Dreamy ☁️', filter: 'brightness(1.05) blur(0.3px) contrast(0.9)' },
];

const STRIP_THEMES = [
  { id: 'cokelat', name: 'Brown 🤎', bgColor: '#D5BDAF', textColor: '#4A3525', emojis: ['🤎', '🐻', '☕', '🍫'] },
  { id: 'pink', name: 'Pink 🌸', bgColor: '#F4ACB7', textColor: '#9D8189', emojis: ['💖', '🌸', '🎀', '🍓'] },
  { id: 'biru', name: 'Blue 💙', bgColor: '#A8DADC', textColor: '#1D3557', emojis: ['💙', '🖤', '🕶️', '🌌'] }
];

export default function PhotocihuyyApp() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [maxPhotos, setMaxPhotos] = useState(6); 
  const [selectedTimer, setSelectedTimer] = useState(0); 
  
  const [countdown, setCountdown] = useState(null);
  const [photoList, setPhotoList] = useState(Array(6).fill(null));
  const [selectedEffect, setSelectedEffect] = useState(LIST_EFFECTS[0]);
  const [selectedStripTheme, setSelectedStripTheme] = useState(STRIP_THEMES[0]); 
  const [isCapturingSession, setIsCapturingSession] = useState(false);
  const [capturedImg, setCapturedImg] = useState(null);
  const [flash, setFlash] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setPhotoList(Array(maxPhotos).fill(null));
    setCapturedImg(null);
    setIsCapturingSession(false);
  }, [maxPhotos]);

  useEffect(() => {
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.backgroundColor = UI_THEME.bgColor;

    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      document.body.style.overflow = window.innerWidth <= 768 ? "auto" : "hidden";
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);

    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false })
      .then((stream) => { if (videoRef.current) videoRef.current.srcObject = stream; })
      .catch((err) => console.error("Akses kamera ditolak", err));

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getNextEmptyIndex = (list) => {
    return list.findIndex(item => item === null);
  };

  const getFilledPhotosCount = () => {
    return photoList.filter(item => item !== null).length;
  };

  const handleCaptureButtonClick = () => {
    if (!isCapturingSession) {
      if (getFilledPhotosCount() === maxPhotos) {
        setPhotoList(Array(maxPhotos).fill(null));
        setCapturedImg(null);
      }
      setIsCapturingSession(true);

      if (selectedTimer !== 0) {
        setCountdown(selectedTimer);
      }
    } else {
      if (selectedTimer === 0) {
        takeSingleSnap();
      }
    }
  };

  useEffect(() => {
    if (countdown === 0) {
      takeSingleSnap();
      setCountdown(null);
    } else if (countdown !== null) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const takeSingleSnap = () => {
    const video = videoRef.current;
    if (!video) return;

    const targetIndex = getNextEmptyIndex(photoList);
    if (targetIndex === -1) return;

    setFlash(true);
    setTimeout(() => setFlash(false), 100);

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 640;
    tempCanvas.height = 480;
    const ctx = tempCanvas.getContext('2d');
    
    ctx.filter = selectedEffect.filter;
    ctx.translate(tempCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);

    const base64Image = tempCanvas.toDataURL('image/png');
    
    const newList = [...photoList];
    newList[targetIndex] = base64Image;
    setPhotoList(newList);

    const nextIndex = getNextEmptyIndex(newList);
    if (nextIndex !== -1) {
      if (selectedTimer !== 0) {
        setTimeout(() => setCountdown(selectedTimer), 1000);
      }
    } else {
      setIsCapturingSession(false);
    }
  };

  const handleRetakeSinglePhoto = (indexToRetake) => {
    const newList = [...photoList];
    newList[indexToRetake] = null;
    setPhotoList(newList);
    setCapturedImg(null); 
    setIsCapturingSession(true); 
    
    if (selectedTimer !== 0) {
      setCountdown(selectedTimer);
    }
  };

  // --- FIX TOTAL RENDERING TEXT SUPAYA TIDAK BENTROK DI TENGAH ---
  const renderFinalCollage = (allPhotos, theme) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const canvasW = 1000;
    const totalRows = Math.ceil(maxPhotos / 2);
    
    const margin = 80;   // Margin luar diperlebar biar teks pinggir aman
    const gapX = 50;     // Gap horizontal diperbesar biar antar foto lega
    const gapY = 70;     // Gap vertikal diperbesar
    
    const colW = (canvasW - (margin * 2) - gapX) / 2;
    const photoRatio = 3/4;
    const rowH = colW * photoRatio;
    
    const canvasH = margin + totalRows * (rowH + gapY) + 180; 
    
    canvas.width = canvasW;
    canvas.height = canvasH;

    ctx.fillStyle = theme.bgColor;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const emojiString = theme.emojis.join(' ');

    let loadedPhotosCount = 0;
    allPhotos.forEach((photoSrc, index) => {
      if (!photoSrc) return;
      
      const img = new Image();
      img.src = photoSrc;
      img.onload = () => {
        const col = index % 2;
        const row = Math.floor(index / 2);
        
        const x = margin + col * (colW + gapX);
        const y = margin + row * (rowH + gapY);

        // Pasang foto utama
        ctx.drawImage(img, x, y, colW, rowH);

        // Atur font text border
        ctx.fillStyle = theme.textColor;
        ctx.font = '14px "Courier New", monospace';
        ctx.textAlign = 'center';

        // Teks Horizontal Atas & Bawah Foto (Aman tetap ada di tiap foto)
        ctx.fillText(`photocihuyy ${emojiString}`, x + colW / 2, y - 14);
        ctx.fillText(`photocihuyy ${emojiString}`, x + colW / 2, y + rowH + 22);

        // FIX: Teks Vertikal diatur hanya muncul di ujung pinggir luar border kanvas!
        // Jika kolom kiri (col == 0), gambar teks vertikal di sisi kiri luar foto
        if (col === 0) {
          ctx.save();
          ctx.translate(x - 20, y + rowH / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText(`photocihuyy ${emojiString}`, 0, 0);
          ctx.restore();
        }

        // Jika kolom kanan (col == 1), gambar teks vertikal di sisi kanan luar foto
        if (col === 1) {
          ctx.save();
          ctx.translate(x + colW + 20, y + rowH / 2);
          ctx.rotate(Math.PI / 2);
          ctx.fillText(`photocihuyy ${emojiString}`, 0, 0);
          ctx.restore();
        }

        loadedPhotosCount++;
        
        // Buat watermark bawah / footer setelah semua foto termuat
        if (loadedPhotosCount === maxPhotos) {
          const bottomY = margin + totalRows * (rowH + gapY) + 10; 

          ctx.fillStyle = theme.textColor;
          ctx.strokeStyle = theme.textColor;
          ctx.lineWidth = 5;
          
          ctx.strokeRect(canvasW / 2 - 35, bottomY, 70, 45);
          ctx.fillRect(canvasW / 2 - 18, bottomY - 10, 36, 10);
          ctx.beginPath();
          ctx.arc(canvasW / 2, bottomY + 22, 14, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = theme.textColor;
          ctx.font = 'bold 34px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText("PHOTOCIHUYY STRIP", canvasW / 2, bottomY + 85);

          ctx.font = '18px "Courier New", monospace';
          ctx.fillText("© exelanndys_ | All Rights Reserved", canvasW / 2, bottomY + 120);

          setCapturedImg(canvas.toDataURL('image/png'));
        }
      };
    });
  };

  useEffect(() => {
    if (getFilledPhotosCount() === maxPhotos && !isCapturingSession) {
      renderFinalCollage(photoList, selectedStripTheme);
    }
  }, [photoList, selectedStripTheme, isCapturingSession, maxPhotos]);

  const getButtonText = () => {
    const filled = getFilledPhotosCount();
    if (!isCapturingSession) {
      return filled === maxPhotos ? `START OVER NEW SESSION 🎉` : `CONTINUE FILLING POSES 🚀`;
    }
    
    const currentSlotIndex = getNextEmptyIndex(photoList);
    if (selectedTimer === 0) {
      return `📸 SNAP PHOTO FOR SLOT #${currentSlotIndex + 1} (${filled}/${maxPhotos})`;
    }
    return `📸 CAPTURING SLOT #${currentSlotIndex + 1} (${filled}/${maxPhotos})...`;
  };

  return (
    <div style={{
      position: isMobile ? 'relative' : 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      height: isMobile ? 'auto' : '100vh', width: '100vw',
      backgroundColor: UI_THEME.bgColor, color: UI_THEME.textColor,
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start',
      boxSizing: 'border-box', padding: isMobile ? '10px 10px' : '10px 20px',
      overflowY: 'auto', overflowX: 'hidden'
    }}>
      
      {/* --- HERO AREA --- */}
      <div style={{ textAlign: 'center', marginBottom: '12px', width: '100%', zIndex: 100 }}>
        <h1 style={{ fontSize: isMobile ? '24px' : '30px', fontWeight: '900', letterSpacing: '3px', margin: '0', color: UI_THEME.textColor, textTransform: 'lowercase' }}>
          photocihuyy
        </h1>
        <p style={{ margin: '2px 0 0 0', fontSize: '11px', fontWeight: '600', color: UI_THEME.darkTextColor, opacity: 0.7 }}>
          — adjustable pose aesthetic screen strip —
        </p>
      </div>

      {/* --- MAIN WORKSPACE --- */}
      <div style={{
        flex: 1, width: '100%', maxWidth: '1050px',
        display: 'flex', flexDirection: isMobile ? 'column' : 'row',
        gap: isMobile ? '15px' : '30px', justifyContent: 'center', alignItems: 'stretch',
        boxSizing: 'border-box', height: isMobile ? 'auto' : 'calc(100% - 75px)'
      }}>
        
        {/* KOLOM KIRI: KAMERA + CONTROLS */}
        <div style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
          <div style={{
            position: 'relative', border: `8px solid #FFF`, borderRadius: '20px', overflow: 'hidden',
            boxShadow: '0 15px 35px rgba(74, 53, 37, 0.05)', backgroundColor: '#EFEBE6',
            width: '100%', aspectRatio: '4/3'
          }}>
            <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', filter: selectedEffect.filter }} />
            {flash && <div style={{ position: 'absolute', inset: 0, background: '#FFF' }} />}
            {countdown !== null && <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '60px', color: '#FFF', fontWeight: 'bold', background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(1px)'
            }}>{countdown}</div>}
          </div>

          {/* PANEL KONTROL RINGKAS */}
          <div style={{ 
            marginTop: '8px', backgroundColor: UI_THEME.cardBg, padding: '12px', borderRadius: '16px', 
            boxShadow: '0 8px 25px rgba(0,0,0,0.02)', width: '100%', boxSizing: 'border-box'
          }}>
            
            {/* BUTTON JEPRET */}
            <button 
              onClick={handleCaptureButtonClick} 
              disabled={isCapturingSession && selectedTimer !== 0} 
              style={{
                width: '100%', padding: '11px', borderRadius: '10px', border: 'none',
                background: (isCapturingSession && selectedTimer !== 0) ? '#D5BDAF' : UI_THEME.btnColor, 
                color: UI_THEME.btnTextColor,
                fontWeight: '700', cursor: (isCapturingSession && selectedTimer !== 0) ? 'not-allowed' : 'pointer', fontSize: '13px',
                letterSpacing: '1px', boxShadow: '0 4px 12px rgba(111, 78, 55, 0.1)', transition: 'all 0.2s ease',
                marginBottom: '10px' 
              }}
            >
              {getButtonText()}
            </button>

            {/* PENGATURAN JUMLAH FOTO & TIMER */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
              <div>
                <p style={{ fontWeight: '700', marginBottom: '4px', fontSize: '11px', color: UI_THEME.textColor }}>JUMLAH POSE:</p>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[2, 4, 6].map(num => (
                    <button key={num} disabled={isCapturingSession} onClick={() => setMaxPhotos(num)} style={{
                      flex: 1, padding: '6px 0', border: maxPhotos === num ? `2px solid ${UI_THEME.btnColor}` : '1px solid #EAE6DF',
                      borderRadius: '6px', background: maxPhotos === num ? UI_THEME.accentColor : '#FFF',
                      color: UI_THEME.textColor, fontSize: '11px', fontWeight: '700', cursor: 'pointer'
                    }}>{num}</button>
                  ))}
                </div>
              </div>

              <div>
                <p style={{ fontWeight: '700', marginBottom: '4px', fontSize: '11px', color: UI_THEME.textColor }}>TIMER JEDA:</p>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[0, 3, 5, 10].map(sec => (
                    <button key={sec} disabled={isCapturingSession} onClick={() => setSelectedTimer(sec)} style={{
                      flex: 1, padding: '6px 0', border: selectedTimer === sec ? `2px solid ${UI_THEME.btnColor}` : '1px solid #EAE6DF',
                      borderRadius: '6px', background: selectedTimer === sec ? UI_THEME.accentColor : '#FFF',
                      color: UI_THEME.textColor, fontSize: '11px', fontWeight: '700', cursor: 'pointer'
                    }}>{sec === 0 ? 'Manual' : `${sec}s`}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* BACKGROUND STRIP */}
            <p style={{ fontWeight: '700', marginBottom: '4px', fontSize: '11px', color: UI_THEME.textColor }}>BACKGROUND STRIP:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px' }}>
              {STRIP_THEMES.map(theme => (
                <button key={theme.id} onClick={() => setSelectedStripTheme(theme)} style={{
                  padding: '6px 2px', border: selectedStripTheme.id === theme.id ? `2px solid ${UI_THEME.btnColor}` : '1px solid #EAE6DF',
                  borderRadius: '8px', cursor: 'pointer', background: theme.bgColor,
                  color: theme.textColor, fontSize: '10px', fontWeight: '700'
                }}>
                  {theme.name}
                </button>
              ))}
            </div>

            {/* FILTER KAMERA */}
            <p style={{ fontWeight: '700', marginBottom: '4px', fontSize: '11px', color: UI_THEME.textColor }}>FILTER KAMERA:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
              {LIST_EFFECTS.map(fx => (
                <button key={fx.id} onClick={() => setSelectedEffect(fx)} style={{
                  padding: '7px 2px', border: selectedEffect.id === fx.id ? `2px solid ${UI_THEME.btnColor}` : '1px solid #EAE6DF',
                  borderRadius: '8px', cursor: 'pointer', background: selectedEffect.id === fx.id ? UI_THEME.accentColor : '#FFF',
                  color: UI_THEME.darkTextColor, fontSize: '10px', fontWeight: selectedEffect.id === fx.id ? '700' : '500'
                }}>
                  {fx.name}
                </button>
              ))}
            </div>
            
          </div>
        </div>

        {/* KOLOM KANAN / BAWAH: PANEL PREVIEW DAN SELEKSI RETAKE */}
        <div style={{ 
          flex: 1, maxWidth: '340px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginTop: isMobile ? '10px' : '0', height: isMobile ? 'auto' : '100%'
        }}>
          {capturedImg ? (
            <div style={{
              width: '100%', height: '100%', minHeight: isMobile ? '450px' : 'auto',
              position: 'relative', boxShadow: '0 20px 45px rgba(74, 53, 37, 0.1)',
              borderRadius: '16px', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#FFF'
            }}>
              <div style={{ overflowY: 'auto', flex: 1, padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', maxHeight: isMobile ? '420px' : 'calc(100vh - 210px)' }}>
                <img src={capturedImg} alt="Photocihuyy Strip" style={{ width: '100%', objectFit: 'contain', borderRadius: '6px', marginBottom: '10px' }} />
                
                <div style={{ width: '100%', padding: '0 5px' }}>
                  <p style={{ margin: '5px 0', fontSize: '11px', fontWeight: 'bold', color: UI_THEME.textColor, textAlign: 'center' }}>⚙️ KLIK UNTUK RETAKE FOTO TERTENTU:</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                    {photoList.map((_, i) => (
                      <button key={i} onClick={() => handleRetakeSinglePhoto(i)} style={{
                        padding: '6px 2px', background: '#FFF', border: '1px solid #E6DAD3', borderRadius: '6px',
                        cursor: 'pointer', fontSize: '10px', fontWeight: 'bold', color: UI_THEME.textColor
                      }}>Pose #{i+1} 🔄</button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '6px', padding: '10px', background: '#FFF', borderTop: '1px solid #F5EBE0' }}>
                <a href={capturedImg} download={`photocihuyy_${maxPhotos}pose.png`} style={{
                  flex: 1, textAlign: 'center', padding: '10px 0', background: UI_THEME.btnColor,
                  color: '#FFF', textDecoration: 'none', borderRadius: '8px', fontSize: '11px', fontWeight: '700'
                }}>📥 Download</a>
                <button onClick={() => { setPhotoList(Array(maxPhotos).fill(null)); setCapturedImg(null); }} style={{
                  flex: 1, padding: '10px 0', background: '#F0E6DF', color: UI_THEME.textColor,
                  border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: '700'
                }}>Hapus Semua</button>
              </div>
            </div>
          ) : (
            <div style={{
              width: '100%', height: '100%', minHeight: '400px',
              border: `2px dashed ${UI_THEME.accentColor}`, borderRadius: '16px',
              display: 'flex', flexDirection: 'column', justifyContent: 'flex-start',
              background: 'rgba(255,255,255,0.7)', color: UI_THEME.textColor, padding: '12px', boxSizing: 'border-box'
            }}>
              <p style={{ margin: '0 0 10px 0', fontSize: '12px', fontWeight: '800', textAlign: 'center', letterSpacing: '0.5px' }}>
                📸 REVIEW POSES ({getFilledPhotosCount()}/{maxPhotos})
              </p>
              
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', 
                flex: 1, overflowY: 'auto', contentVisibility: 'auto'
              }}>
                {photoList.map((imgSrc, idx) => (
                  <div key={idx} style={{
                    position: 'relative', background: '#EFEBE6', borderRadius: '10px',
                    overflow: 'hidden', border: imgSrc ? '3px solid #FFF' : '2px dashed #D5BDAF',
                    aspectRatio: '4/3', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {imgSrc ? (
                      <>
                        <img src={imgSrc} alt={`Pose ${idx+1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button 
                          onClick={() => handleRetakeSinglePhoto(idx)}
                          style={{
                            position: 'absolute', bottom: '4px', left: '4px', right: '4px',
                            background: 'rgba(111, 78, 55, 0.85)', color: '#FFF', border: 'none',
                            borderRadius: '4px', padding: '3px 0', fontSize: '9px', fontWeight: '700',
                            cursor: 'pointer', backdropFilter: 'blur(2px)'
                          }}
                        >
                          Hapus / Retake 🔄
                        </button>
                      </>
                    ) : (
                      <span style={{ fontSize: '10px', fontWeight: 'bold', opacity: 0.5 }}>Slot #{idx+1} Kosong</span>
                    )}
                  </div>
                ))}
              </div>
              
              {isCapturingSession && (
                <p style={{ textTransform: 'uppercase', textAlign: 'center', fontSize: '10px', opacity: 0.7, margin: '8px 0 0 0', fontWeight: 'bold', color: '#8E7361' }}>
                  ⚠️ {selectedTimer === 0 ? "Tekan tombol cokelat di kiri untuk menjepret!" : "Bersiap untuk jepretan otomatis berikutnya..."}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}