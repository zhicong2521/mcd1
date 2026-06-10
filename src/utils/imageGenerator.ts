import { MessageCard } from '../types';

export function downloadCardAsImage(card: MessageCard): Promise<void> {
  return new Promise((resolve, reject) => {
    // Render on a hidden canvas with high-density Retina scaling
    const scale = 3.5; 
    const canvas = document.createElement('canvas');
    canvas.width = 600 * scale;
    canvas.height = 800 * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    // Set high-quality scaling & smoothing for crisp texts and signatures
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Scale all operations by the device/upscale multiplier
    ctx.scale(scale, scale);

    // Preload signature if exists
    if (card.signature) {
      const sigImg = new Image();
      sigImg.onload = () => {
        drawCardWithTransform(ctx, card, 0, 0, 1.0, 0, 1.0, sigImg);
        triggerDownload(canvas, card, resolve);
      };
      sigImg.onerror = (e) => {
        console.warn('Signature failed to load, drawing without it', e);
        drawCardWithTransform(ctx, card, 0, 0, 1.0, 0, 1.0, null);
        triggerDownload(canvas, card, resolve);
      };
      sigImg.src = card.signature;
    } else {
      drawCardWithTransform(ctx, card, 0, 0, 1.0, 0, 1.0, null);
      triggerDownload(canvas, card, resolve);
    }
  });
}

function triggerDownload(canvas: HTMLCanvasElement, card: MessageCard, resolve: () => void) {
  try {
    const dataUrl = canvas.toDataURL('image/png', 1.0);
    const link = document.createElement('a');
    const nameTo = (card.to || '麦麦搭子').replace(/[\\\/:*?"<>|]/g, '');
    link.download = `麦麦密封心愿贺卡-致-${nameTo}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    resolve();
  } catch (err) {
    console.error('Canvas download triggering issue:', err);
    resolve();
  }
}

/**
 * High quality general-purpose message card drawer
 */
export function drawCardWithTransform(
  ctx: CanvasRenderingContext2D,
  card: MessageCard,
  tx: number, // translation coordinates X
  ty: number, // translation coordinates Y
  scale: number,
  angleRad: number,
  opacity: number,
  sigImg: HTMLImageElement | null
) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(tx, ty);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  const baseW = 600;
  const baseH = 800;
  const pattern = card.bgPattern || 'brown-receipt';
  
  const margin = 20;
  const cardW = baseW - margin * 2;
  const cardH = baseH - margin * 2;
  const radius = 24;

  // 1. Draw card shadows nicely
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;
  drawRoundedRectHelper(ctx, margin, margin, cardW, cardH, radius);
  ctx.fillStyle = '#000';
  ctx.fill();
  ctx.restore();

  // 2. Draw card background body with clipped margins
  ctx.save();
  drawRoundedRectHelper(ctx, margin, margin, cardW, cardH, radius);
  ctx.clip(); 

  let textColor = '#18181b';
  let quoteColor = 'rgba(218, 41, 28, 0.85)';
  let dividerColor = 'rgba(0, 0, 0, 0.08)';
  let secondaryTextColor = '#52525b';
  let tagColor = '#DA291C';

  if (pattern === 'classic-red') {
    const grad = ctx.createLinearGradient(0, 0, 0, baseH);
    grad.addColorStop(0, '#DA291C');
    grad.addColorStop(1, '#9C110C');
    ctx.fillStyle = grad;
    ctx.fill();

    // Top colored border (Yellow)
    ctx.fillStyle = '#FFC72C';
    ctx.fillRect(margin, margin, cardW, 14);

    textColor = '#ffffff';
    quoteColor = 'rgba(255, 199, 44, 0.8)';
    dividerColor = 'rgba(255, 255, 255, 0.15)';
    secondaryTextColor = 'rgba(255, 255, 255, 0.7)';
    tagColor = '#FFC72C';
  } else if (pattern === 'fries-yellow') {
    const grad = ctx.createLinearGradient(0, 0, baseW, baseH);
    grad.addColorStop(0, '#FFC72C');
    grad.addColorStop(1, '#f4b612');
    ctx.fillStyle = grad;
    ctx.fill();

    // Top colored border (Red)
    ctx.fillStyle = '#DA291C';
    ctx.fillRect(margin, margin, cardW, 14);

    textColor = '#450a0a';
    quoteColor = '#DA291C';
    dividerColor = 'rgba(218, 41, 28, 0.12)';
    secondaryTextColor = '#7f1d1d';
    tagColor = '#DA291C';
  } else if (pattern === 'brown-receipt') {
    ctx.fillStyle = '#FAF6F0';
    ctx.fill();

    // Top colored border (Yellow)
    ctx.fillStyle = '#FFC72C';
    ctx.fillRect(margin, margin, cardW, 14);

    // Receipt jagged line highlight
    ctx.fillStyle = '#f4eae1';
    ctx.fillRect(margin, margin + 14, cardW, 10);

    textColor = '#27272a';
    quoteColor = '#DA291C';
    dividerColor = 'rgba(0, 0, 0, 0.08)';
    secondaryTextColor = '#52525b';
    tagColor = '#DA291C';
  } else { // crisp-white
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Top colored border (Yellow)
    ctx.fillStyle = '#FFC72C';
    ctx.fillRect(margin, margin, cardW, 14);

    textColor = '#18181b';
    quoteColor = '#DA291C';
    dividerColor = 'rgba(0, 0, 0, 0.08)';
    secondaryTextColor = '#52525b';
    tagColor = '#DA291C';
  }

  // Draw McDonald's Arch Watermark in Background
  ctx.save();
  ctx.globalAlpha = pattern === 'classic-red' ? 0.05 : 0.04;
  ctx.fillStyle = pattern === 'classic-red' ? '#ffffff' : '#FFC72C';
  ctx.font = '900 320px "Space Grotesk", "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', baseW / 2, baseH / 2 + 30);
  ctx.restore();

  // Draw Header Block
  const headY = margin + 50;
  
  ctx.beginPath();
  ctx.arc(margin + 40, headY, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#FFC72C';
  ctx.fill();
  ctx.closePath();

  ctx.fillStyle = '#DA291C';
  ctx.font = 'italic 900 18px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', margin + 40, headY + 1.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = textColor;
  ctx.font = 'bold 12px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText('MCD HEARTWARMING EXPRESS / 麦当劳特送', margin + 65, headY - 4);
  
  ctx.fillStyle = secondaryTextColor;
  ctx.font = 'bold 9px "JetBrains Mono", monospace';
  ctx.fillText(`ORDER: #WISH-BAG-${card.id.slice(-6).toUpperCase()}`, margin + 65, headY + 10);

  ctx.textAlign = 'right';
  ctx.fillStyle = quoteColor;
  ctx.font = 'bold 10px "Inter", sans-serif';
  ctx.fillText('★ SEALED CONVEYANCE', cardW + margin - 20, headY + 4);

  // Divider Line 1
  ctx.beginPath();
  ctx.moveTo(margin + 20, headY + 30);
  ctx.lineTo(cardW + margin - 20, headY + 30);
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Draw Recipients (TO:)
  const toY = headY + 70;
  ctx.textAlign = 'left';
  ctx.fillStyle = secondaryTextColor;
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.fillText('TO RECEIVER / 致收卡人:', margin + 30, toY);

  ctx.fillStyle = tagColor;
  ctx.font = 'bold 22px "Inter", sans-serif';
  ctx.fillText(card.to || '亲爱的麦麦搭子', margin + 30, toY + 28);

  // Message Content Box
  const contentY = toY + 75;
  ctx.fillStyle = pattern === 'classic-red' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)';
  drawRoundedRectHelper(ctx, margin + 20, contentY, cardW - 40, 320, 16);
  ctx.fill();

  // Quote
  ctx.fillStyle = quoteColor;
  ctx.font = 'bold 75px "Georgia", serif';
  ctx.textAlign = 'left';
  ctx.fillText('“', margin + 40, contentY + 60);

  // Text Wrapping Layout
  ctx.fillStyle = textColor;
  ctx.font = '500 18px "Georgia", "Inter", sans-serif';
  if (pattern === 'brown-receipt') {
    ctx.font = 'bold 17px "JetBrains Mono", "Courier New", monospace';
  }

  const textToDraw = card.content || '写好顺顺温热的心意留言，装进我的袋子里吧...';
  const maxTextWidth = cardW - 100;
  const chars = Array.from(textToDraw);
  let line = '';
  const lines: string[] = [];
  const maxLines = 10;
  const lineHeight = 28;

  for (let n = 0; n < chars.length; n++) {
    const testLine = line + chars[n];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxTextWidth && n > 0) {
      lines.push(line);
      line = chars[n];
    } else {
      line = testLine;
    }
  }
  lines.push(line);

  ctx.save();
  ctx.textBaseline = 'top';
  const linesToPrint = lines.slice(0, maxLines);
  const startY = contentY + 65;
  for (let k = 0; k < linesToPrint.length; k++) {
    ctx.fillText(linesToPrint[k], margin + 50, startY + (k * lineHeight));
  }
  ctx.restore();

  // Closing quote
  ctx.fillStyle = quoteColor;
  ctx.font = 'bold 75px "Georgia", serif';
  ctx.textAlign = 'right';
  const finalQuoteY = Math.min(startY + linesToPrint.length * lineHeight + 20, contentY + 295);
  ctx.fillText('”', cardW + margin - 40, finalQuoteY);

  // Divider Line 2
  const footerLineY = contentY + 355;
  ctx.beginPath();
  ctx.moveTo(margin + 20, footerLineY);
  ctx.lineTo(cardW + margin - 20, footerLineY);
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Sender labels
  const fromY = footerLineY + 25;
  ctx.textAlign = 'left';
  ctx.fillStyle = secondaryTextColor;
  ctx.font = 'bold 10px "JetBrains Mono", monospace';
  ctx.fillText('FROM SENDER / 来自寄卡人:', margin + 30, fromY);

  ctx.fillStyle = tagColor;
  ctx.font = 'italic bold 20px "Georgia", "Inter", sans-serif';
  ctx.fillText(card.from || '热心麦友', margin + 30, fromY + 28);

  ctx.fillStyle = secondaryTextColor;
  ctx.font = 'bold 8px "JetBrains Mono", monospace';
  ctx.fillText('I\'M LOVIN\' IT! 🍟 McWISH EXPRESS DELIGHT', margin + 30, fromY + 48);

  // Handwritten Badge
  if (sigImg) {
    ctx.save();
    ctx.translate(cardW + margin - 80, fromY + 12);
    ctx.rotate(-0.04);
    
    ctx.fillStyle = pattern === 'classic-red' ? 'rgba(255,255,255,0.72)' : 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(0,0,0,0.05)';
    
    const badgeW = 95;
    const badgeH = 40;
    ctx.beginPath();
    const rx = -badgeW / 2, ry = -badgeH / 2;
    ctx.arc(rx + 6, ry + 6, 6, Math.PI, Math.PI * 1.5);
    ctx.lineTo(rx + badgeW - 6, ry);
    ctx.arc(rx + badgeW - 6, ry + 6, 6, Math.PI * 1.5, 0);
    ctx.lineTo(rx + badgeW, ry + badgeH - 6);
    ctx.arc(rx + badgeW - 6, ry + badgeH - 6, 6, 0, Math.PI * 0.5);
    ctx.lineTo(rx + 6, ry + badgeH);
    ctx.arc(rx + 6, ry + badgeH - 6, 6, Math.PI * 0.5, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.drawImage(sigImg, -badgeW/2 + 4, -badgeH/2 + 4, badgeW - 8, badgeH - 8);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Capture canvas live render pipeline as a high quality WebM/MP4 unpacking dynamic video!
 */
export function downloadCardAsAnimation(
  card: MessageCard,
  onProgress: (status: string) => void
): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      onProgress('🍳 正在预热，为您筹备高清录制环境...');
      
      const canvas = document.createElement('canvas');
      const baseW = 720;
      const baseH = 1280;
      const scale = 1.5; // High performance high-definition canvas scaling
      canvas.width = baseW * scale;
      canvas.height = baseH * scale;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas context not available');
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.scale(scale, scale);

      // Preload signature image if exists
      let sigImg: HTMLImageElement | null = null;
      if (card.signature) {
        onProgress('✍️ 正在预加载您的亲笔手写签名勋章...');
        sigImg = new Image();
        sigImg.src = card.signature;
        await new Promise<void>((res) => {
          sigImg!.onload = () => res();
          sigImg!.onerror = () => {
            console.warn('Signature loading failed for animation recorder');
            sigImg = null;
            res();
          };
        });
      }

      // Check stream capturing support
      if (!canvas.captureStream) {
        throw new Error('Canvas CaptureStream Web API is unsupported on this device browser.');
      }

      const stream = canvas.captureStream(30); // Capture continuous feed at 30 FPS
      const mimeType = getSupportedMimeType();
      if (!mimeType) {
        throw new Error('MP4/WebM recording is not supported on this browser context.');
      }

      onProgress('🎞️ 正在配置超低延时动画多媒体流录制器...');
      const chunks: Blob[] = [];
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 5000000 // 5 Mbps rich fidelity bitrate
      });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        onProgress('🎉 录制打包完毕！开始封装生成高清视频 file...');
        
        const blob = new Blob(chunks, { type: mimeType });
        const videoURL = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        const nameTo = (card.to || '麦麦搭子').replace(/[\\\/:*?"<>|]/g, '');
        const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
        a.download = `麦麦密封心愿包特派升空动画-致-${nameTo}.${extension}`;
        a.href = videoURL;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(videoURL);
        
        resolve(extension);
      };

      // Start recording
      mediaRecorder.start();

      // Setup physics particles splash lists
      interface Particle {
        x: number;
        y: number;
        vx: number;
        vy: number;
        size: number;
        color: string;
        alpha: number;
        type: 'heart' | 'star' | 'circle';
        rot: number;
        vrot: number;
      }
      const particles: Particle[] = [];
      const particleColors = ['#FFC72C', '#DA291C', '#FF8F8F', '#FFE18F', '#FFFFFF'];

      // Animation length: 150 frames (5.0 seconds total at 30FPS)
      const totalFrames = 150;
      
      for (let frame = 0; frame < totalFrames; frame++) {
        // Feed live updates to the APP Toast UI
        const progressPercent = Math.round((frame / totalFrames) * 100);
        onProgress(`🎞️ 正在绘制并录制心愿纸袋弹射动画 [${progressPercent}%]...`);

        // 1. Draw Canvas Background Gradient with Golden Red Ambient
        const bgGrad = ctx.createRadialGradient(baseW / 2, baseH / 3, 50, baseW / 2, baseH / 2, baseH * 0.76);
        bgGrad.addColorStop(0, '#E52D27');
        bgGrad.addColorStop(0.5, '#DA291C');
        bgGrad.addColorStop(1, '#660a07');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, baseW, baseH);

        // Center ambient shine circle behind the bag
        const glowRad = 260 + Math.sin(frame * 0.08) * 18;
        const glowGrad = ctx.createRadialGradient(baseW / 2, baseH - 320, 20, baseW / 2, baseH - 320, glowRad);
        glowGrad.addColorStop(0, 'rgba(255, 199, 44, 0.25)');
        glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glowGrad;
        ctx.save();
        ctx.beginPath();
        ctx.arc(baseW / 2, baseH - 320, glowRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 2. Timeline interpolation calculation
        let pikaOpacity = 1;
        let pikaScale = 1.0;
        let pikaYOffset = 0;
        let pikaAngle = -3 * Math.PI / 180;
        let lipAngleProgress = 0; // lip angle open progression: 0 to 1

        // Closed stage: Frame 0-30
        // Tear seal stage: Frame 30-45
        // Rise card with spring overshoot stage: Frame 45-90
        // Hover float stage: Frame 90-150

        if (frame >= 30 && frame < 38) {
          // Tension shake build-up before seal tears open
          const tShake = Math.sin((frame - 30) * 1.5) * 4;
          pikaYOffset = tShake * 0.6;
          pikaAngle = (-3 + tShake) * Math.PI / 180;
        } else if (frame >= 38 && frame < 50) {
          // Peel Pikachu sticker open
          const tP = (frame - 38) / 12;
          pikaOpacity = 1 - tP;
          pikaScale = 1.0 + tP * 0.45;
          pikaYOffset = -tP * 48;
          pikaAngle = (-3 + tP * 42) * Math.PI / 180;
          
          lipAngleProgress = Math.sin(tP * Math.PI / 2);
        } else if (frame >= 50) {
          pikaOpacity = 0;
          lipAngleProgress = 1.0;
        }

        // Paper bag base position and dimensions
        const bx = baseW / 2;
        const by = baseH - 399 - 60; // perfect footer padding

        // Message Card dynamic layout variables
        let cardXLoc = baseW / 2;
        let cardYLoc = by + 196; // Starts deep within the scaled bag
        let cardScaleFactor = 0.52;
        let cardRotationFactor = -8 * Math.PI / 180;
        let cardAlpha = 0;

        if (frame >= 45) {
          cardAlpha = 1.0;
          const cardT = (frame - 45) / 45; // rises over 45 frames
          
          if (cardT < 1.0) {
            // Elegant physical spring overshoot damping
            const elasticOut = (x: number): number => {
              const c4 = (2 * Math.PI) / 3;
              return x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
            };
            const easeP = elasticOut(cardT);
            
            const startY = by + 196;
            const endY = 440;
            cardYLoc = startY - (startY - endY) * easeP;
            
            cardScaleFactor = 0.52 + (0.88 - 0.52) * easeP;
            cardRotationFactor = (-8 * Math.PI / 180) + (1 * Math.PI / 180 - (-8 * Math.PI / 180)) * easeP;
          } else {
            // Smooth float hover cycle
            const hoverTime = frame - 90;
            cardYLoc = 440 + Math.sin(hoverTime * 0.08) * 8;
            cardScaleFactor = 0.88;
            cardRotationFactor = 1 * Math.PI / 180 + Math.sin(hoverTime * 0.05) * 0.01;
          }

          // Trigger gorgeous sparks from open bag mouth
          if (frame >= 46 && frame <= 72 && frame % 3 === 0) {
            const numP = 4 + Math.floor(Math.random() * 3);
            for (let i = 0; i < numP; i++) {
              particles.push({
                x: baseW / 2 + (Math.random() - 0.5) * 160,
                y: by + 36,
                vx: (Math.random() - 0.5) * 11,
                vy: -6 - Math.random() * 11,
                size: 6 + Math.random() * 14,
                color: particleColors[Math.floor(Math.random() * particleColors.length)],
                alpha: 1.0,
                type: Math.random() > 0.6 ? 'heart' : Math.random() > 0.3 ? 'star' : 'circle',
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 0.22
              });
            }
          }
        }

        // Draw Paper Bag Back flap and inside depth slit
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(1.4, 1.4);

        ctx.fillStyle = '#BB9770';
        drawRoundedRectHelper(ctx, -120, 0, 240, 285, 12);
        ctx.fill();
        
        ctx.fillStyle = '#a7835d';
        drawRoundedRectHelper(ctx, -120, 10, 240, 275, 12);
        ctx.fill();
        
        // Dark depth filler
        ctx.fillStyle = '#95744f';
        ctx.fillRect(-118, 50, 236, 233);
        ctx.restore();

        // Draw Customized Message card (rises from within the depth sandwich layer)
        if (cardAlpha > 0) {
          drawCardWithTransform(
            ctx,
            card,
            cardXLoc - 300 * cardScaleFactor, 
            cardYLoc - 400 * cardScaleFactor, 
            cardScaleFactor,
            cardRotationFactor,
            cardAlpha,
            sigImg
          );
        }

        // Draw Front layer of packaging paper bag
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(1.4, 1.4);

        const bagGrad = ctx.createLinearGradient(-120, 26, 120, 285);
        bagGrad.addColorStop(0, '#D4AF84');
        bagGrad.addColorStop(1, '#C09B70');
        ctx.fillStyle = bagGrad;
        drawRoundedRectHelper(ctx, -120, 26, 240, 259, 12);
        ctx.fill();
        ctx.strokeStyle = '#BB9770';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Side 3D ears
        ctx.fillStyle = '#C5A67A';
        drawRoundedRectHelper(ctx, -120 - 14, 40, 14, 176, 6);
        ctx.fill();
        ctx.strokeStyle = '#B59163';
        ctx.lineWidth = 1;
        ctx.stroke();

        drawRoundedRectHelper(ctx, 120, 40, 14, 176, 6);
        ctx.fill();
        ctx.stroke();

        // Jagged cut pattern
        ctx.fillStyle = '#D4AF84';
        ctx.beginPath();
        const jY = 20;
        ctx.moveTo(-120, 26);
        ctx.lineTo(-120, jY + 12);
        const tCount = 18;
        const tWidth = 240 / tCount;
        for (let i = 0; i <= tCount; i++) {
          const tx_coord = -120 + i * tWidth;
          const ty_coord = jY + (i % 2 === 0 ? 0 : 8);
          ctx.lineTo(tx_coord, ty_coord);
        }
        ctx.lineTo(120, 26);
        ctx.closePath();
        ctx.fill();

        // Golden arch
        ctx.save();
        ctx.fillStyle = '#FFC72C';
        ctx.translate(-32, 46);
        ctx.scale(0.65, 0.68);
        const goldP = new Path2D("M 12 75 C 12 40, 22 15, 34 15 C 46 15, 48 35, 50 50 C 52 35, 54 15, 66 15 C 78 15, 88 40, 88 75 C 88 75, 96 75, 96 75 C 96 35, 82 5, 66 5 C 56 5, 51 22, 50 30 C 49 22, 44 5, 34 5 C 18 5, 4 35, 4 75 C 4 75, 12 75, 12 75 Z");
        ctx.fill(goldP);
        ctx.restore();

        // Slogan
        ctx.fillStyle = 'rgba(185, 28, 28, 0.8)';
        ctx.font = 'bold 9px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText("i'm lovin' it / 喜欢您来", 0, 106);

        // Service ticket custom print details on front
        const tx_coord = -62;
        const ty_coord = 118;
        const tw_coord = 124;
        const th_coord = 110;
        ctx.fillStyle = '#FFFDF9';
        drawRoundedRectHelper(ctx, tx_coord, ty_coord, tw_coord, th_coord, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#a1a1aa';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('MCD SERVICE TICKET', 0, ty_coord + 12);

        ctx.strokeStyle = '#f4f4f5';
        ctx.beginPath();
        ctx.moveTo(tx_coord + 8, ty_coord + 18);
        ctx.lineTo(tx_coord + tw_coord - 8, ty_coord + 18);
        ctx.stroke();

        ctx.fillStyle = '#52525b';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`订单: 1份专属`, tx_coord + 8, ty_coord + 30);
        ctx.textAlign = 'right';
        ctx.fillText(frame > 45 ? '已启封' : '已安心密封', tx_coord + tw_coord - 8, ty_coord + 30);

        ctx.fillStyle = '#71717a';
        ctx.font = '500 7px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`TO: ${card.to || '麦麦搭子'}`, tx_coord + 8, ty_coord + 46);
        ctx.fillText(`FROM: ${card.from || '寄信人'}`, tx_coord + 8, ty_coord + 58);
        ctx.fillText(`签名印记: ${sigImg ? '✓ 已手写印章' : '✕ 无印章'}`, tx_coord + 8, ty_coord + 70);
        ctx.fillText(`卡数: 1 封升空密信 🍟`, tx_coord + 8, ty_coord + 82);

        // Footer stamp
        ctx.fillStyle = '#8c673d';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('★ RECYCLABLE BIODEGRADABLE PAPER ★', 0, 285 - 10);

        // Draw top fold lip progress
        if (lipAngleProgress < 1.0) {
          ctx.save();
          const lipH = 40;
          if (lipAngleProgress > 0) {
            ctx.rotate(-lipAngleProgress * Math.PI * 0.85);
          }
          const lipGrad = ctx.createLinearGradient(-120, 0, -120, lipH);
          lipGrad.addColorStop(0, '#C49D72');
          lipGrad.addColorStop(1, '#B28B5E');
          ctx.fillStyle = lipGrad;
          drawRoundedRectHelper(ctx, -120, 0, 240, lipH, 12);
          ctx.fill();
          ctx.restore();
        }

        // Pikachu Sticker overlay
        if (pikaOpacity > 0) {
          drawCanvasPikachuSticker(
            ctx,
            -145 / 2,
            pikaYOffset,
            pikaScale,
            pikaOpacity
          );
        }

        ctx.restore();

        // Draw and update active particle spray
        ctx.save();
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vy += 0.28; // gravity drop
          pt.vx *= 0.98;
          pt.vy *= 0.98;
          pt.alpha -= 0.016;
          pt.rot += pt.vrot;

          if (pt.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = pt.alpha;
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;

          if (pt.type === 'heart') {
            ctx.beginPath();
            const hs = pt.size / 16;
            ctx.moveTo(0, hs * -3);
            ctx.bezierCurveTo(hs * -6, hs * -9, hs * -12, hs * -3, hs * -12, hs * 3);
            ctx.bezierCurveTo(hs * -12, hs * 12, 0, hs * 18, 0, hs * 22);
            ctx.bezierCurveTo(0, hs * 18, hs * 12, hs * 12, hs * 12, hs * 3);
            ctx.bezierCurveTo(hs * 12, hs * -3, hs * 6, hs * -9, 0, hs * -3);
            ctx.closePath();
            ctx.fill();
          } else if (pt.type === 'star') {
            ctx.beginPath();
            const spikes = 5;
            const outerR = pt.size;
            const innerR = pt.size / 2;
            let rotAngle = Math.PI / 2 * 3;
            const step = Math.PI / spikes;

            ctx.moveTo(0, -outerR);
            for (let s = 0; s < spikes; s++) {
              let px = Math.cos(rotAngle) * outerR;
              let py = Math.sin(rotAngle) * outerR;
              ctx.lineTo(px, py);
              rotAngle += step;

              px = Math.cos(rotAngle) * innerR;
              py = Math.sin(rotAngle) * innerR;
              ctx.lineTo(px, py);
              rotAngle += step;
            }
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, pt.size / 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();

        // Yield slightly so browser capturing logs standard frames pacing nicely
        await new Promise((resSleep) => setTimeout(resSleep, 28));
      }

      // Stop media capturing
      onProgress('🎬 正在合拢视频并输出完美大片...');
      mediaRecorder.stop();

    } catch (err) {
      console.error('Recording animation pipeline crashed:', err);
      reject(err);
    }
  });
}

function drawCanvasPikachuSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1.0,
  opacity: number = 1.0
) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const w = 145;
  const h = 65;

  // Ears
  // Left ear
  ctx.save();
  ctx.translate(25, -10);
  ctx.rotate(-28 * Math.PI / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#FFDE17';
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(0, -9, 7, 5, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#222222';
  ctx.fill();
  ctx.restore();

  // Right ear
  ctx.save();
  ctx.translate(w - 25, -10);
  ctx.rotate(28 * Math.PI / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#FFDE17';
  ctx.fill();
  
  ctx.beginPath();
  ctx.ellipse(0, -9, 7, 5, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#222222';
  ctx.fill();
  ctx.restore();

  // Sticker container
  const radius = 16;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(w - radius, 0);
  ctx.quadraticCurveTo(w, 0, w, radius);
  ctx.lineTo(w, h - radius);
  ctx.quadraticCurveTo(w, h, w - radius, h);
  ctx.lineTo(radius, h);
  ctx.quadraticCurveTo(0, h, 0, h - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#FFDE17';
  ctx.fill();

  // Pikachu eyes
  const eyeY = 16;
  ctx.beginPath();
  ctx.arc(45, eyeY, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#222222';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(43.5, eyeY - 1.5, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(w - 45, eyeY, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#222222';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w - 46.5, eyeY - 1.5, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Cheeks
  ctx.beginPath();
  ctx.arc(28, eyeY + 4, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#FF3E3E';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(w - 28, eyeY + 4, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#FF3E3E';
  ctx.fill();

  // Nose and curvey mouth
  ctx.beginPath();
  ctx.arc(w / 2, eyeY + 1, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#222222';
  ctx.fill();

  ctx.save();
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(w/2 - 2.5, eyeY + 4, 2.5, Math.PI, 0, true);
  ctx.arc(w/2 + 2.5, eyeY + 4, 2.5, Math.PI, 0, true);
  ctx.stroke();
  ctx.restore();

  // Slogans
  ctx.fillStyle = '#831414';
  ctx.font = '900 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚡ PIKA FRESH ⚡', w / 2, eyeY + 23);

  ctx.fillStyle = '#222222';
  ctx.font = 'bold 7px sans-serif';
  ctx.fillText('已由皮卡丘安心密封', w / 2, eyeY + 33);

  ctx.restore();
}

function drawRoundedRectHelper(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function getSupportedMimeType(): string {
  // Check if browser is Safari or running under iOS. Safari natively produces beautiful, playable MP4s.
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent) || 
                   /iPad|iPhone|iPod/.test(navigator.platform) ||
                   (navigator.maxTouchPoints && navigator.maxTouchPoints > 2 && /Macintosh/.test(navigator.userAgent));

  if (isSafari) {
    const safariTypes = [
      'video/mp4;codecs=h264',
      'video/mp4'
    ];
    for (const t of safariTypes) {
      if (MediaRecorder.isTypeSupported(t)) {
        return t;
      }
    }
  }

  // For other browsers (Chrome, Firefox, Edge, etc.), WebM is the absolute gold standard for canvas recording.
  // Chrome's experimental "video/mp4" writes a draft/fragmented container that is completely unplayable in most native players (QuickTime, iOS native, WeChat, etc.),
  // so we enforce WebM to guarantee structurally sound, playable video files on non-Safari platforms.
  const chromeTypes = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  for (const t of chromeTypes) {
    if (MediaRecorder.isTypeSupported(t)) {
      return t;
    }
  }

  // Final fallback list if none of the above matched
  const fallbacks = [
    'video/mp4;codecs=h264',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  for (const t of fallbacks) {
    if (MediaRecorder.isTypeSupported(t)) {
      return t;
    }
  }

  return '';
}
