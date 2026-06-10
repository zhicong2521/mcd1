import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCard } from './types';
import { downloadCardAsImage, downloadCardAsAnimation } from './utils/imageGenerator';
import CardEditor from './components/CardEditor';
import BagContainer from './components/BagContainer';
import { Sparkles, RefreshCw, Heart, Scroll, Send, Gift, RotateCcw, Link2, Copy, ToggleLeft } from 'lucide-react';
import { playPaperOpenSound, playPaperCloseSound } from './utils/audioEffects';

const DRAFT_LOCAL_KEY = 'mcd_active_card_draft';

export default function App() {
  const [currentCard, setCurrentCard] = useState<MessageCard>({
    id: 'card-initial',
    to: '',
    from: '',
    content: '',
    bgPattern: 'brown-receipt',
    timestamp: new Date().toISOString()
  });

  const [isOpen, setIsOpen] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isViewingGift, setIsViewingGift] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  // Parse URL search parameters on load to check if recipient mode active
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const giftData = params.get('gift');

    if (giftData) {
      try {
        const decoded = decodeURIComponent(giftData);
        const parsed = JSON.parse(decoded);
        if (parsed) {
          let parsedCard: MessageCard | null = null;
          
          // Check if it's our ultra-compact shortened format to avoid 414 URLs
          if ('c' in parsed && typeof parsed.c === 'string') {
            parsedCard = {
              id: parsed.i || 'card-' + Date.now().toString(),
              to: parsed.t || '',
              from: parsed.f || '',
              content: parsed.c,
              signature: parsed.s || undefined,
              bgPattern: parsed.b || 'brown-receipt',
              timestamp: parsed.d || new Date().toISOString()
            };
          } else if (parsed.content) {
            // Legacy format support for backwards compatibility
            parsedCard = parsed as MessageCard;
          }

          if (parsedCard && parsedCard.content) {
            setCurrentCard(parsedCard);
            setIsViewingGift(true);
            setIsOpen(false); // Recipients receive the gift perfectly SEALED for maximum surprise!
            triggerToast('🎁 麦当劳特配送达！一份精美的安心蜜封纸袋已呈递，点击纸袋解封拆箱 🍟');
            return; // Skip loading local draft
          }
        }
      } catch (err) {
        console.error('Failed to parse gift from URL state:', err);
      }
    }

    // Otherwise, load draft from local storage
    const cached = localStorage.getItem(DRAFT_LOCAL_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as MessageCard;
        setCurrentCard(parsed);
      } catch (e) {
        console.error('Failed to parse cached draft', e);
      }
    }
  }, []);

  // Save draft whenever it changes (only when not in viewing mode)
  const handleCardChange = (updated: MessageCard) => {
    if (isViewingGift) return;
    setCurrentCard(updated);
    localStorage.setItem(DRAFT_LOCAL_KEY, JSON.stringify(updated));
    // If user changes draft and bag was closed, automatically pop it open
    if (!isOpen) {
      setIsOpen(true);
      playPaperOpenSound();
      triggerToast('✨ 麦麦卡片已自动弹出展示！');
    }
  };

  const triggerToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage(null);
    }, 4000);
  };

  // Reset to empty card editor
  const handleCreateNew = () => {
    const newCard: MessageCard = {
      id: 'card-' + Date.now().toString(),
      to: '',
      from: '',
      content: '',
      bgPattern: 'brown-receipt',
      timestamp: new Date().toISOString()
    };
    setCurrentCard(newCard);
    localStorage.setItem(DRAFT_LOCAL_KEY, JSON.stringify(newCard));
    setIsOpen(true);
    triggerToast('🧹 已重置贺卡纸面并清空签名，开始绘制新的心愿纸袋吧！');
  };

  // Toggle bag state
  const handleToggleOpen = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      playPaperOpenSound();
      triggerToast('📂 纸袋平滑解封，温热的心愿贺卡高高弹跳升起！🍟');
    } else {
      playPaperCloseSound();
      triggerToast('🔒 餐袋密封折叠，留言已安心折入，严阵守护美味与心意！');
    }
  };

  // Generate and Copy self-contained shareable courier gift link
  const handleGenerateShareLink = () => {
    // Basic verification
    if (!currentCard.to && !currentCard.content) {
      triggerToast('⚠️ 请至少书写一些贺卡内容或填写收件人后再发送给对方哦！');
      return;
    }

    try {
      // Map to highly compact key representation to avoid HTTP 414 Request-URI Too Large error
      const compactPayload = {
        i: currentCard.id,
        t: currentCard.to,
        f: currentCard.from,
        c: currentCard.content,
        s: currentCard.signature, // already ultra-compressed 150x50 PNG base64
        b: currentCard.bgPattern,
        d: currentCard.timestamp
      };

      const jsonStr = JSON.stringify(compactPayload);
      const encodedGift = encodeURIComponent(jsonStr);
      const hostUrl = window.location.origin + window.location.pathname;
      const finalLink = `${hostUrl}?gift=${encodedGift}`;

      // Clipboard logic
      navigator.clipboard.writeText(finalLink).then(() => {
        triggerToast('🔗 麦麦速递链接已复制到剪贴板！可以直接发送给微信/QQ/空间好友啦！💌');
      }).catch((writeErr) => {
        // Fallback for isolated browsers
        console.error('Clipboard write permission issues, fallback active.', writeErr);
        // Show prompt to manually copy in worst-case scenario
        const fallbackTextarea = document.createElement('textarea');
        fallbackTextarea.value = finalLink;
        document.body.appendChild(fallbackTextarea);
        fallbackTextarea.select();
        document.execCommand('copy');
        document.body.removeChild(fallbackTextarea);
        triggerToast('🔗 复制成功 (兼容备选方案)！快发去给收信人送上喜悦。🍗');
      });
    } catch (err) {
      console.error('Failed to generate sharing URL:', err);
      triggerToast('❌ 生成失败，请保证贺卡数据大小合适。');
    }
  };

  // Switch recipient view back to writer so they can compose their own
  const handleSwitchToWriter = () => {
    // Clear URL parameters
    window.history.replaceState({}, '', window.location.pathname);
    setIsViewingGift(false);
    setIsOpen(true);
    // Setup clean template card
    const freshCard: MessageCard = {
      id: 'card-' + Date.now().toString(),
      to: '',
      from: '',
      content: '我也写下了一席真挚的祝福，点击这里定制并发送！🍔',
      bgPattern: 'brown-receipt',
      timestamp: new Date().toISOString()
    };
    setCurrentCard(freshCard);
    localStorage.setItem(DRAFT_LOCAL_KEY, JSON.stringify(freshCard));
    triggerToast('🎨 已切换入留言工坊模式！快来制作你专属的麦麦心愿密封袋！');
  };

  // Trigger high-fidelity card drawing to PNG and direct download
  const handleDownloadCard = () => {
    triggerToast('🎨 正在精心绘制您的高清心愿卡，请稍候...');
    downloadCardAsImage(currentCard)
      .then(() => {
        triggerToast('🎉 贺卡图片已成功输出！快去系统相册或下载管理看看吧！💖');
      })
      .catch((err) => {
        console.error('Card image drawing failed:', err);
        triggerToast('❌ 高清贺卡生成失败，请稍后重试');
      });
  };

  // Trigger high-fidelity video/WebM animation recording
  const handleDownloadAnimation = () => {
    if (isRecording) {
      triggerToast('⚠️ 动画正在全力录制中，请勿重复点击哦！');
      return;
    }
    setIsRecording(true);
    downloadCardAsAnimation(currentCard, (progressMsg) => {
      triggerToast(progressMsg);
    })
      .then((ext) => {
        setIsRecording(false);
        if (ext === 'mp4') {
          triggerToast('🎉 麦麦弹射拆箱动画视频已成功下载为 MP4 格式！可以直接发送到微信群或保存手机相册啦！🎬🍗');
        } else {
          triggerToast('🎉 动画视频已成功下载 (极高清 WebM 格式)！主流浏览器、微信内置播放器、安卓手机与电脑均能流畅播放。💡小提示：因苹果 iOS 暂不支持 WebM 直接导入系统相册，苹果用户推荐在微信或 Safari 浏览器下长按极速下载，或转换后完美保存相册播放。🎬🍔');
        }
      })
      .catch((err) => {
        setIsRecording(false);
        console.error('Animation recording failure:', err);
        triggerToast('❌ 动画视频录制失败，请检查浏览器是否支持视频录制接口');
      });
  };

  return (
    <div id="app-root" className="min-h-screen bg-gradient-to-b from-[#DA291C] to-[#9C110C] text-white flex flex-col justify-between py-8 px-4 md:px-8 relative overflow-hidden font-sans">
      
      {/* Decorative Golden Arches watermark for authenticity */}
      <div className="absolute top-10 left-5 pointer-events-none select-none opacity-5">
        <div className="text-[250px] font-black text-white font-display">M</div>
      </div>
      <div className="absolute bottom-10 right-5 pointer-events-none select-none opacity-5">
        <div className="text-[280px] font-black text-white font-display">M</div>
      </div>

      {/* Main Content wrapper */}
      <div className="max-w-5xl mx-auto w-full z-10 flex flex-col gap-6">
        
        {/* Header Block */}
        <header className="flex flex-col sm:flex-row items-center justify-between border-b border-white/10 pb-5 gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left flex-col sm:flex-row">
            {/* Logo Emblem */}
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg border-2 border-[#FFC72C] shrink-0 transform rotate-[-2deg] hover:rotate-[2deg] transition-transform duration-300">
              <span className="text-3xl font-extrabold text-[#DA291C] tracking-tighter font-display">M</span>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center justify-center sm:justify-start gap-1.5">
                麦麦心愿密封速递纸袋
                <Sparkles className="w-5 h-5 text-[#FFC72C] fill-[#FFC72C] animate-pulse" />
              </h1>
              <p className="text-xs text-rose-100/90 font-medium mt-1">
                {isViewingGift ? '—— 您收到了一份专属定制的保温极速送心愿，快点击开启祝福 ——' : '写下你的精美悄悄话与手写署名，一键装袋密封防撬，再度拉起开启惊喜。'}
              </p>
            </div>
          </div>

          {/* Action Header Button: Context-dependent */}
          {isViewingGift ? (
            <button
              onClick={handleSwitchToWriter}
              type="button"
              className="bg-white hover:bg-neutral-100 text-red-600 font-extrabold py-2.5 px-4 rounded-xl text-xs border border-white flex items-center gap-1.5 transition-all shadow-md cursor-pointer whitespace-nowrap active:scale-[0.98]"
            >
              <Heart className="w-3.5 h-3.5 fill-red-600 animate-pulse" />
              我也要写一封寄给好友 🍟
            </button>
          ) : (
            <button
              onClick={handleCreateNew}
              type="button"
              className="bg-white/10 hover:bg-white/15 text-white hover:text-[#FFC72C] font-extrabold py-2.5 px-4 rounded-xl text-xs border border-white/15 flex items-center gap-1.5 transition-all shadow-sm cursor-pointer whitespace-nowrap active:scale-[0.98]"
            >
              <RefreshCw className="w-3.5 h-3.5 font-bold" />
              重置并清空画板贺卡
            </button>
          )}
        </header>

        {/* Dynamic Status Toast banner */}
        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              className="bg-yellow-400 border border-yellow-300 text-neutral-900 rounded-xl py-3 px-5 text-xs sm:text-sm font-black shadow-2xl flex items-center gap-3 self-center z-50 fixed bottom-6 sm:top-6 sm:bottom-auto max-w-[90%] text-center"
            >
              <span>{statusMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conditional Layout implementation */}
        {!isViewingGift ? (
          /* CREATOR WRITING MODE (Double Column Setup) */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mt-2">
            
            {/* Left Column: CardEditor & Create Link Box */}
            <div className="flex flex-col gap-6">
              <CardEditor
                card={currentCard}
                onChange={handleCardChange}
                isLocked={!isOpen}
              />

              {/* McDonald's rules bottom block */}
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 text-xs text-rose-50 leading-relaxed flex flex-col gap-1.5 relative overflow-hidden shadow-inner">
                <span className="font-extrabold flex items-center gap-1.5 text-[#FFC72C] font-display">
                  <Scroll className="w-4 h-4" />
                  麦麦心愿密封折备说明
                </span>
                <p className="text-rose-100/80 font-sans leading-relaxed">
                  • <b>手写签名特色</b>：您可以亲自用手写笔迹 or 手指绘画签写。签名采用高对比度算法，使您的纸面留言更富有个性。<br />
                  • <b>超高弹跳演出</b>：点击牛皮纸袋极速不留缝扣合，再次开启时，您的贺卡会以极高的阻尼弹力，带着物理重心感向高空完全跃升。
                </p>
              </div>
            </div>

            {/* Right Column: Stage & BagContainer */}
            <div className="bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-2xl flex flex-col items-center justify-center min-h-[460px]">
              <BagContainer
                card={currentCard}
                isOpen={isOpen}
                onToggleOpen={handleToggleOpen}
              />

              {/* Core Helper Button below the Stage */}
              <div className="mt-8 w-full max-w-[280px] flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleToggleOpen}
                  className={`w-full py-4.5 px-6 rounded-2xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 shadow-xl ${
                    isOpen 
                      ? 'bg-gradient-to-r from-[#DA291C] to-[#E52D27] text-white hover:opacity-95' 
                      : 'bg-gradient-to-r from-[#FFC72C] to-[#FFA700] text-red-950 hover:opacity-95 ring-4 ring-yellow-400/15'
                  }`}
                >
                  {isOpen ? (
                    <>
                      <Heart className="w-4 h-4 fill-white animate-pulse" />
                      <span>打包折叠入纸袋密封</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-red-950 animate-bounce" />
                      <span>拆封密信 / 弹出保温贺卡</span>
                    </>
                  )}
                </button>

                {/* Provide Card Download option for the Creator too! */}
                {isOpen && (
                  <div className="flex flex-col gap-2 w-full mt-1">
                    <button
                      type="button"
                      onClick={handleDownloadCard}
                      disabled={isRecording}
                      className="w-full py-3 px-6 bg-white/10 hover:bg-white/15 text-[#FFC72C] hover:text-white disabled:opacity-50 font-extrabold text-xs rounded-xl border border-white/10 flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-[0.98]"
                    >
                      <span>📸 下载并保存贺卡图片 (PNG)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadAnimation}
                      disabled={isRecording}
                      className="w-full py-3 px-6 bg-gradient-to-r from-red-600 to-[#DA291C]/90 hover:from-red-500 hover:to-red-600 disabled:from-zinc-700 disabled:to-zinc-800 disabled:text-zinc-500 text-white font-extrabold text-xs rounded-xl border border-red-500/30 flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-[0.98]"
                    >
                      <span>🎬 {isRecording ? '正在进行生成制片...' : '连带开箱动画一起下载 (视频/MP4)'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

          </div>
        ) : (
          /* RECIPIENT/VIEWER MODE (Beautifully Centered Unified Single Canvas View) */
          <div className="flex flex-col items-center justify-center max-w-[480px] mx-auto w-full gap-6 mt-2 animate-fade-in">
            
            {/* Ambient greeting card subtitle header panel */}
            <div className="w-full bg-[#FAF6F0] rounded-2xl p-5 border border-zinc-300/40 text-neutral-800 text-center font-sans shadow-xl relative overflow-hidden flex flex-col gap-1">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-600 via-[#FFC72C] to-red-600" />
              <span className="text-[10px] font-mono font-bold tracking-widest text-[#DA291C] mr-1 ml-1">MCD HEARTWARMING DELIVERY SERVICE / 麦麦暖心特送</span>
              
              <div className="text-base font-black text-zinc-950 mt-1.5 flex items-center justify-center gap-1">
                致：<span className="text-red-600 text-lg font-black underline decoration-[#FFC72C] decoration-2 underline-offset-4">{currentCard.to || '亲爱的麦麦搭子'}</span>
              </div>
              <p className="text-[11px] text-zinc-500 font-semibold mt-1">
                特派派送自发件人 <span className="italic font-bold text-zinc-800">{currentCard.from || '热心麦友'}</span> 的温热心愿密封袋。
              </p>
            </div>

            {/* Immersive 3D Stage & Bag Container */}
            <div className="w-full bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-2xl flex flex-col items-center justify-center min-h-[460px]">
              <BagContainer
                card={currentCard}
                isOpen={isOpen}
                onToggleOpen={handleToggleOpen}
              />

              {/* Action Panels specifically designed for recipients */}
              <div className="mt-8 w-full max-w-[320px] flex flex-col gap-3.5">
                
                {/* 1. Toggle Bag seal button & interactive feedback */}
                <button
                  type="button"
                  onClick={handleToggleOpen}
                  className={`w-full py-4.5 px-6 rounded-2xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 shadow-xl ${
                    isOpen 
                      ? 'bg-gradient-to-r from-[#DA291C] to-[#E52D27] text-white hover:opacity-95' 
                      : 'bg-gradient-to-r from-[#FFC72C] to-[#FFA700] text-red-950 hover:opacity-95 ring-4 ring-yellow-400/15'
                  }`}
                >
                  {isOpen ? (
                    <>
                      <Heart className="w-4 h-4 fill-white" />
                      <span>折叠入袋 / 重新密封纸袋</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-red-950 animate-pulse" />
                      <span>拆封贺卡 / 弹出心愿信件 🎁</span>
                    </>
                  )}
                </button>

                {/* 2. Download Card Image (Only displayed when card is popped up/opened for high-fidelity) */}
                {isOpen && (
                  <div className="flex flex-col gap-2.5 w-full mt-1 animate-pulse">
                    <button
                      type="button"
                      onClick={handleDownloadCard}
                      disabled={isRecording}
                      className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:from-zinc-700 disabled:to-zinc-800 disabled:text-zinc-500 text-white font-extrabold text-xs rounded-xl shadow-lg border border-emerald-400 flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer scale-102 hover:scale-105 active:scale-98"
                    >
                      <span>📸 保存贺卡大图至手机相册 (PNG)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadAnimation}
                      disabled={isRecording}
                      className="w-full py-4 px-6 bg-gradient-to-r from-[#FFC72C] to-[#FFA700] hover:from-[#ffd451] hover:to-[#ffb21e] disabled:from-zinc-700 disabled:to-zinc-800 disabled:text-zinc-500 text-red-950 font-extrabold text-xs rounded-xl shadow-lg border border-yellow-400 flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer scale-102 hover:scale-105 active:scale-98"
                    >
                      <span>🎬 {isRecording ? '开箱动画制片中...' : '连带心愿开箱动画保存 (视频)'}</span>
                    </button>
                  </div>
                )}

                {/* 3. Let recipient easily compose their own card */}
                <button
                  onClick={handleSwitchToWriter}
                  type="button"
                  className="w-full py-3 px-4 bg-white/10 hover:bg-white/15 text-white hover:text-[#FFC72C] font-extrabold text-xs gap-1.5 rounded-xl border border-white/10 shadow-sm transition flex items-center justify-center cursor-pointer active:scale-[0.99]"
                >
                  我也去定制一个麦麦心愿密封袋 🍟
                </button>

              </div>
            </div>

          </div>
        )}

      </div>

      {/* Warm Footer */}
      <footer className="max-w-5xl mx-auto w-full border-t border-white/10 mt-16 pt-6 text-center text-xs text-rose-100/40 font-medium">
        <p className="tracking-wide">
          © 2026 麦麦暖心速递餐馆。手写艺术签名折叠密封袋，让心意温热送达每一片金色拱门下。
        </p>
        <p className="mt-1 font-mono text-[10px] text-[#FFC72C]/50 uppercase tracking-widest">
          "i'm lovin' it" - CRAFTED WITH SOUL AND GOLDEN ARCHES
        </p>
      </footer>

    </div>
  );
}
