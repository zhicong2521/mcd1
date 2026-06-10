import React, { useRef, useState, useEffect } from 'react';
import { MessageCard } from '../types';
import { Heart, RefreshCw, PenTool, Check, RotateCcw, Gift } from 'lucide-react';

interface CardEditorProps {
  card: MessageCard;
  onChange: (updatedCard: MessageCard) => void;
  isLocked: boolean;
  isReadOnly?: boolean;
}

const TEMPLATE_MESSAGES = [
  "今天也是为你开心的一天！分你一根热乎乎的薯条，金黄酥脆的那种，祝你天天开心！🍟",
  "生活就像一盒麦乐鸡，你永远不知道下一块沾甜酸酱还是蒜蓉辣椒酱。但有你在，总是最甜的！🍗",
  "你就像大薯里的双份番茄酱，多一分甜，少一分酸，配我的心情刚刚好。❤️",
  "愿你的快乐比巨无霸（Big Mac）还要加厚双倍，芝士满溢，满足感随时随地都在线！🍔",
  "生活即便偶尔让我们当个‘小土豆’，也要在油锅里历练，炸成最闪亮的金色麦薯！✨",
  "想和你分享一盒刚出炉的麦辣鸡翅，辣得过瘾，快乐加倍，我们的友谊也一样热气腾腾！🔥",
  "只要在心里‘喜欢您来’，任何烦恼都能在第二杯半价的甜品站前，烟消云散。🍧"
];

const CARD_PATTERNS = [
  { id: 'classic-red', label: '深红薯条盒', bg: 'bg-[#DA291C]', text: 'text-white' },
  { id: 'brown-receipt', label: '小票收据单', bg: 'bg-[#FAF6F0] border border-[#d2b48c]', text: 'text-neutral-800' },
  { id: 'fries-yellow', label: '活力薯条黄', bg: 'bg-[#FFC72C]', text: 'text-red-900 font-sans' },
  { id: 'crisp-white', label: '经典包装纸', bg: 'bg-white border-2 border-[#1e3932]', text: 'text-neutral-800' }
];

export default function CardEditor({ card, onChange, isLocked, isReadOnly = false }: CardEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPosition = useRef<{ x: number; y: number } | null>(null);

  const effectiveLocked = isLocked || isReadOnly;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Responsive Canvas dimensions matching visible size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width || 300;
    canvas.height = rect.height || 100;

    // Stylize drawing line
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#DA291C'; // Vibrant Signature Stylus Red Pen
    ctx.lineWidth = 3.5;

    // Load existing base64 signature if present
    if (card.signature) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = card.signature;
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [card.id]);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (effectiveLocked) return;
    const coords = getCoordinates(e);
    if (!coords) return;

    setIsDrawing(true);
    lastPosition.current = coords;
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || effectiveLocked) return;
    if ('touches' in e) {
      e.preventDefault(); // Stop touch drag-to-scroll screen behavior
    }

    const coords = getCoordinates(e);
    if (!coords || !lastPosition.current) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(lastPosition.current.x, lastPosition.current.y);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();

    lastPosition.current = coords;
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    lastPosition.current = null;
    saveSignature();
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      // Create a temporary offscreen canvas scale down the signature to save bandwidth and URL payload structure
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) {
        // Fallback to original image if context cannot be acquired
        const dataUrl = canvas.toDataURL('image/png');
        onChange({
          ...card,
          signature: dataUrl
        });
        return;
      }

      // 150x50 is completely sufficient for a crisp signature when viewed scaled down on the card footer
      tempCanvas.width = 150;
      tempCanvas.height = 50;

      // Draw original canvas gracefully into the downscaled canvas
      tempCtx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, tempCanvas.width, tempCanvas.height);

      const dataUrl = tempCanvas.toDataURL('image/png');
      onChange({
        ...card,
        signature: dataUrl
      });
    } catch (e) {
      console.warn('Offscreen signature scaling error, applying raw fallback:', e);
      const dataUrl = canvas.toDataURL('image/png');
      onChange({
        ...card,
        signature: dataUrl
      });
    }
  };

  const clearSignature = () => {
    if (effectiveLocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    onChange({
      ...card,
      signature: undefined
    });
  };

  const handleRandomPrompt = () => {
    if (effectiveLocked) return;
    const randomIndex = Math.floor(Math.random() * TEMPLATE_MESSAGES.length);
    onChange({
      ...card,
      content: TEMPLATE_MESSAGES[randomIndex]
    });
  };

  const updateField = (field: keyof MessageCard, value: any) => {
    if (effectiveLocked) return;
    onChange({
      ...card,
      [field]: value
    });
  };

  return (
    <div id="card-editor-root" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/20 flex flex-col gap-5 text-white">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <h2 className="text-lg font-bold text-[#FFC72C] flex items-center gap-2 font-display">
          {isReadOnly ? (
            <Gift className="w-5 h-5 text-[#FFC72C] animate-pulse" />
          ) : (
            <PenTool className="w-5 h-5 text-[#FFC72C]" />
          )}
          {isReadOnly ? '收到一份麦麦暖心贺卡' : '写一张麦麦卡片'}
        </h2>
      </div>

      {/* Recipient Input */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-rose-100/70 uppercase tracking-wider">收信人 (TO):</label>
          <input
            type="text"
            className="w-full text-sm bg-white/5 border border-white/20 focus:border-[#FFC72C] focus:bg-white/10 text-white rounded-lg px-3 py-2 outline-none transition disabled:opacity-60 placeholder-rose-100/40"
            placeholder={isReadOnly ? '无' : '例如: 麦麦搭子、亲爱的'}
            value={card.to}
            disabled={effectiveLocked}
            onChange={(e) => updateField('to', e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-rose-100/70 uppercase tracking-wider">发信人 (FROM):</label>
          <input
            type="text"
            className="w-full text-sm bg-white/5 border border-white/20 focus:border-[#FFC72C] focus:bg-white/10 text-white rounded-lg px-3 py-2 outline-none transition disabled:opacity-60 placeholder-rose-100/40"
            placeholder={isReadOnly ? '匿名麦友' : '你的名字'}
            value={card.from}
            disabled={effectiveLocked}
            onChange={(e) => updateField('from', e.target.value)}
          />
        </div>
      </div>

      {/* Content Textarea */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-rose-100/70 uppercase tracking-wider flex items-center justify-between">
          <span>留言内容 (MESSAGE):</span>
          <span className="text-[10px] text-rose-200/50 font-mono">{card.content.length} / 200</span>
        </label>
        <textarea
          rows={4}
          maxLength={200}
          className="w-full text-sm bg-white/5 border border-white/20 focus:border-[#FFC72C] focus:bg-white/10 text-white rounded-lg px-3 py-2.5 outline-none resize-none transition leading-relaxed disabled:opacity-60 placeholder-rose-100/40"
          placeholder="写点暖胃暖心的话吧..."
          value={card.content}
          disabled={effectiveLocked}
          onChange={(e) => updateField('content', e.target.value)}
        />
      </div>

      {/* Bg Pattern Selection */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-rose-100/70 uppercase tracking-wider">贺卡款式款式:</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CARD_PATTERNS.map((p) => (
            <button
              key={p.id}
              onClick={() => updateField('bgPattern', p.id as any)}
              disabled={effectiveLocked}
              type="button"
              className={`relative py-2.5 px-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 shadow-sm overflow-hidden border cursor-pointer border-white/10
                ${p.id === card.bgPattern ? 'ring-2 ring-[#FFC72C] ring-offset-1 ring-offset-red-700 border-transparent scale-102 font-black' : 'hover:scale-[1.02] bg-white/5 text-white'}
                ${p.id === card.bgPattern && p.id === 'classic-red' ? 'bg-[#DA291C] text-white' : ''}
                ${p.id === card.bgPattern && p.id === 'brown-receipt' ? 'bg-[#FAF6F0] text-neutral-800 border-[#d2b48c]' : ''}
                ${p.id === card.bgPattern && p.id === 'fries-yellow' ? 'bg-[#FFC72C] text-[#DA291C]' : ''}
                ${p.id === card.bgPattern && p.id === 'crisp-white' ? 'bg-white text-zinc-900 border-[#DA291C]/35' : ''}
                disabled:opacity-65 disabled:cursor-not-allowed
              `}
            >
              <span className="truncate">{p.label}</span>
              {p.id === card.bgPattern && (
                <Check className="w-3.5 h-3.5 absolute right-1.5 top-1.5" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sender Handwritten Signature (手写签名画板) */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-rose-100/70 uppercase tracking-wider flex items-center gap-1.5">
            <span>✍️ 发信者手写艺术签名:</span>
          </label>
          {card.signature && !effectiveLocked && (
            <button
              type="button"
              onClick={clearSignature}
              className="text-[10px] text-rose-200 hover:text-[#FFC72C] flex items-center gap-0.5 bg-white/10 px-2 py-0.5 rounded transition cursor-pointer"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              重写 / 清除签名
            </button>
          )}
        </div>

        {/* The Signature Pad Drawing Canvas Workspace */}
        <div className="relative w-full rounded-xl bg-amber-50/95 overflow-hidden border border-amber-200 p-0.5">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className={`w-full h-24 block cursor-crosshair touch-none ${effectiveLocked ? 'opacity-50 pointer-events-none' : ''}`}
            style={{ backgroundImage: 'linear-gradient(rgba(218,41,28,0.06) 1px, transparent 1px)', backgroundSize: '100% 12px' }}
          />

          {!card.signature && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none text-[10px] sm:text-xs font-semibold text-neutral-400 p-4 text-center">
              {isReadOnly ? '此温情贺卡无附带手写签名' : '使用鼠标或手指在虚线底纹内手写一个您的专属签名吧'}
            </div>
          )}

          {effectiveLocked && (
            <div className="absolute inset-0 bg-neutral-900/10 backdrop-blur-[0.5px] flex items-center justify-center pointer-events-none text-xs font-bold text-neutral-600">
              {isReadOnly ? '[ 收到亲笔签画 ]' : '[ 密封状态下无法签署 ]'}
            </div>
          )}
        </div>
      </div>

      {/* Clean Aesthetic Quote Tip info */}
      <div className="mt-1 text-[11px] text-[#FFC72C]/95 leading-relaxed font-sans bg-white/5 p-3.5 rounded-lg border border-white/10 flex items-start gap-2">
        <Heart className="w-3.5 h-3.5 text-[#FFC72C] fill-[#FFC72C] shrink-0 mt-0.5" />
        <div>
          {isReadOnly ? (
            <span>这是别人赠送您的专属祝福贺卡（只读）。您依然可以<b>点击右侧牛皮纸袋</b>来将其任意密封打包或再次拆开弹出播放欢喜音乐与卡片！</span>
          ) : (
            <span>写好贺卡和手写签名后，直接点击右侧漂亮的麦当劳包装袋对其<b>“打包装订”</b>或通过下方的<b>“发送提取链接”</b>寄送这份特别的礼物！</span>
          )}
        </div>
      </div>
    </div>
  );
}
