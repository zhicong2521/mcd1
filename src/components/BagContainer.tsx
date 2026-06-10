import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCard } from '../types';
import { Sparkles, Heart } from 'lucide-react';

interface BagContainerProps {
  card: MessageCard;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export default function BagContainer({
  card,
  isOpen,
  onToggleOpen,
}: BagContainerProps) {
  const [hoveredBox, setHoveredBox] = useState(false);

  // Background style helper for cards
  const getCardBgStyle = (type: string) => {
    switch (type) {
      case 'classic-red':
        return 'bg-gradient-to-b from-[#DA291C] to-[#b02015] text-white border-x border-b border-white/20 shadow-2xl border-t-4 border-[#FFC72C]';
      case 'brown-receipt':
        return 'bg-[#FAF6F0] text-zinc-800 border-x border-b border-[#c5a382] shadow-inner font-mono border-t-4 border-[#FFC72C]';
      case 'fries-yellow':
        return 'bg-gradient-to-br from-[#FFC72C] to-[#f4b612] text-red-950 border-x border-b border-[#DA291C]/10 shadow-md border-t-4 border-red-600 font-sans';
      case 'crisp-white':
      default:
        return 'bg-white text-zinc-900 border-x border-b border-neutral-200 shadow-2xl border-t-4 border-[#FFC72C]';
    }
  };

  return (
    <div id="bag-container-root" className="flex flex-col items-center justify-center gap-4 py-2 px-2 select-none w-full">
      
      {/* Interaction Help Pill */}
      <div className="text-xs bg-white/10 backdrop-blur-md border border-white/15 py-2 px-4 rounded-full text-rose-100 flex items-center gap-1.5 shadow-sm animate-pulse">
        <Sparkles className="w-3.5 h-3.5 text-[#FFC72C] fill-[#FFC72C]" />
        <span>提示: <b>直接点击纸袋</b> 即可折叠密封 or 顺滑弹出卡片</span>
      </div>

      {/* The Physical Table Stage */}
      <div 
        onClick={onToggleOpen}
        onMouseEnter={() => setHoveredBox(true)}
        onMouseLeave={() => setHoveredBox(false)}
        className={`relative w-full max-w-[340px] aspect-[4/5] bg-gradient-to-b from-black/15 to-black/35 rounded-3xl border border-white/10 flex items-end justify-center p-4 shadow-2xl overflow-visible cursor-pointer transition-transform duration-300 ${
          hoveredBox ? 'scale-[1.015]' : 'scale-100'
        }`}
      >
        
        {/* Stage shadow pattern */}
        <div className="absolute inset-x-4 bottom-2 h-14 bg-black/40 blur-[18px] rounded-full" />

        {/* 1. Behind Layer: Bag back flap inside depth */}
        <div className="absolute bottom-6 w-[240px] h-[295px] bg-[#BB9770] rounded-b-xl border-t-2 border-[#9b7b59] flex items-start justify-center overflow-visible z-10">
          
          {/* Inner shade & texture */}
          <div className="w-full h-full bg-[#a7835d] relative rounded-b-xl overflow-hidden shadow-inner">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#1a1a1a_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>

        </div>

        {/*  middle depth connector: prevents layout gaps */}
        <div className="absolute bottom-6 w-[238px] h-52 bg-[#95744f] z-11 pointer-events-none" />

        {/* 2. Middle Layer: The Interactive Message Card */}
        <AnimatePresence mode="popLayout">
          {isOpen ? (
            /* Active Writing Card (Dramatically pops and bounces completely up in the air!) */
            <motion.div
              key="active-card"
              layoutId="message-card-main"
              className={`absolute left-1/2 w-[190px] min-h-[220px] rounded-xl p-4.5 shadow-2x-strong select-text overflow-hidden flex flex-col gap-3 cursor-pointer z-15
                ${getCardBgStyle(card.bgPattern)}
              `}
              initial={{ y: 120, x: '-50%', rotate: -8, scale: 0.65, opacity: 0 }}
              animate={{ y: -300, x: '-50%', rotate: 1, scale: 1.05, opacity: 1 }}
              exit={{ y: 120, x: '-50%', rotate: -4, scale: 0.65, opacity: 0 }}
              whileHover={{ rotate: -0.5, scale: 1.09, y: -312 }}
              transition={{ type: 'spring', damping: 11, stiffness: 105 }}
            >
              {/* Card specific aesthetics */}
              {card.bgPattern === 'brown-receipt' && (
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-transparent via-red-500/20 to-transparent" />
              )}
              {card.bgPattern === 'fries-yellow' && (
                <div className="absolute top-1 right-2 opacity-15 text-3xl font-bold select-none text-red-700">🍟</div>
              )}
              {card.bgPattern === 'classic-red' && (
                <div className="absolute bottom-2 right-2 opacity-15 text-5xl font-black select-none text-[#FFC72C]">M</div>
              )}

              {/* Card Header Emblem */}
              <div className="flex items-center justify-between border-b border-black/5 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 bg-[#FFC72C] rounded-full flex items-center justify-center text-red-600 font-extrabold text-[10px] italic shadow-sm">M</div>
                  <span className="text-[9px] uppercase tracking-wider font-extrabold opacity-85">McD Special Heart</span>
                </div>
                <span className="text-[8px] font-mono opacity-50">#WISH-BAG</span>
              </div>

              {/* To Label */}
              <div className="flex flex-col leading-tight">
                <span className="text-[8px] uppercase tracking-wider font-bold opacity-55">TO:</span>
                <span className="text-sm font-black line-clamp-1">{card.to || '(收件人姓名/昵称)'}</span>
              </div>

              {/* Message Content with quotes inside */}
              <p className="text-[11px] leading-relaxed break-words font-serif font-medium line-clamp-5 min-h-[60px] italic text-[#DA291C]/90 [text-shadow:0_0_1px_rgba(218,41,28,0.05)]">
                “ {card.content || '写点条理舒畅的美味留言，装进我的袋子里吧...'} ”
              </p>

              <div className="w-full h-px bg-black/5 my-1" />

              {/* Card Sender footer details with hand-drawn signature placeholder area */}
              <div className="mt-auto pt-1 relative flex items-end justify-between min-h-[36px]">
                <div className="flex flex-col leading-tight pr-14">
                  <span className="text-[8px] uppercase tracking-wider font-bold opacity-55">FROM:</span>
                  <span className="text-[11px] font-black line-clamp-1 italic text-red-600">{card.from || '(匿名麦友)'}</span>
                </div>
                
                {/* Embedded Transparent Hand-written signature visualization */}
                {card.signature ? (
                  <div className="absolute bottom-0 right-0 w-16 h-8 pointer-events-none select-none flex items-center justify-center bg-white/30 backdrop-blur-[0.5px] border border-black/5 shadow-sm rounded-md rotate-[-3deg] p-0.5" title="发信人手迹">
                    <img src={card.signature} alt="written-signature" className="max-w-full max-h-full object-contain filter contrast-125 brightness-95" />
                  </div>
                ) : (
                  <div className="text-[7px] text-zinc-400 font-mono italic absolute bottom-1 right-0 select-none pointer-events-none scale-90">
                    [未书写亲笔签名]
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* Card Inside Sealed Bag (Hidden/completely slides deep down inside behind envelope z-20) */
            <motion.div
              key="closed-card-placeholder"
              className="absolute left-1/2 -translate-x-1/2 w-[165px] h-[90px] rounded-lg bg-black/10 border border-black/15 text-transparent pointer-events-none select-none z-12"
              initial={{ y: -70, opacity: 0.5, scale: 0.9 }}
              animate={{ y: 85, opacity: 0, scale: 0.8 }}
              exit={{ y: -70, opacity: 0.5, scale: 0.9 }}
              transition={{ type: 'spring', damping: 18 }}
            />
          )}
        </AnimatePresence>

        {/* 3. Front Layer: Packaging Paper Bag Outer Body */}
        <div id="front-bag-body" className="absolute bottom-6 w-[240px] h-[285px] pointer-events-none z-20 flex flex-col justify-end">
          
          {/* Top Edge (Jagged paper cut) */}
          <div className="w-full h-6 shrink-0 relative overflow-visible transform translate-y-0.5">
            <svg viewBox="0 0 240 24" className="w-full h-full fill-[#D4AF84] drop-shadow-[0_-2px_1px_rgba(0,0,0,0.06)]">
              {/* Jagged teeth paths across 240 width */}
              <path d="M 0 24 L 0 8 L 10 0 L 20 8 L 30 0 L 40 8 L 50 0 L 60 8 L 70 0 L 80 8 L 90 0 L 100 8 L 110 0 L 120 8 L 130 0 L 140 8 L 150 0 L 160 8 L 170 0 L 180 8 L 190 0 L 200 8 L 210 0 L 220 8 L 230 0 L 240 8 L 240 24 Z" />
            </svg>
            {/* Darker Inner jagged shadow */}
            <svg viewBox="0 0 240 24" className="w-full h-full fill-[#9A7A54] absolute inset-0 opacity-20 pointer-events-none transform translate-y-[2px]" >
              <path d="M 0 24 L 0 10 L 10 2 L 20 10 L 30 2 L 40 10 L 50 2 L 60 10 L 70 2 L 80 10 L 90 2 L 100 10 L 110 2 L 120 10 L 130 2 L 140 10 L 150 2 L 160 10 L 170 2 L 180 10 L 190 2 L 200 10 L 210 2 L 220 10 L 230 2 L 240 10 L 240 24 Z" />
            </svg>
          </div>

          {/* Kraft Bag Outer Body Column */}
          <div className="w-full h-[259px] bg-gradient-to-b from-[#D4AF84] to-[#C09B70] rounded-b-xl border-x-2 border-b-2 border-[#BB9770] shadow-md relative flex flex-col items-center justify-between p-4 pointer-events-auto">
            
            {/* Diagonal Side Folds for 3D packaging look */}
            <div className="absolute left-[8px] top-0 bottom-4 w-1 bg-gradient-to-r from-black/5 to-transparent shadow-sm" />
            <div className="absolute right-[8px] top-0 bottom-4 w-1 bg-gradient-to-l from-black/5 to-transparent shadow-sm" />

            {/* Extra 3D Side Ears from Vibrant Palette mockup */}
            <div className="absolute -left-3.5 top-10 w-3.5 h-44 bg-[#C5A67A] rounded-l-md border-l border-y border-[#B59163] shadow-inner pointer-events-none" />
            <div className="absolute -right-3.5 top-10 w-3.5 h-44 bg-[#C5A67A] rounded-r-md border-r border-y border-[#B59163] shadow-inner pointer-events-none" />
            
            {/* Fold lines from base corner */}
            <div className="absolute left-0 bottom-4 w-[60px] h-[20px] border-b border-black/5 rounded-bl-3xl rotate-12 transform origin-bottom-left" />
            <div className="absolute right-0 bottom-4 w-[60px] h-[20px] border-b border-black/5 rounded-br-3xl -rotate-12 transform origin-bottom-right" />

            {/* The Famous Golden Arches Logo */}
            <div className="flex flex-col items-center mt-1 select-none pointer-events-none">
              {/* Golden Arch SVG */}
              <svg className="w-14 h-11 fill-[#FFC72C] drop-shadow-[1px_2px_2.5px_rgba(0,0,0,0.18)]" viewBox="0 0 100 80">
                <path d="M 12 75 C 12 40, 22 15, 34 15 C 46 15, 48 35, 50 50 C 52 35, 54 15, 66 15 C 78 15, 88 40, 88 75 C 88 75, 96 75, 96 75 C 96 35, 82 5, 66 5 C 56 5, 51 22, 50 30 C 49 22, 44 5, 34 5 C 18 5, 4 35, 4 75 C 4 75, 12 75, 12 75 Z" />
              </svg>
              {/* Slogan */}
              <span className="text-[8px] font-sans font-black tracking-wide text-red-700/80 uppercase mt-0.5">
                i'm lovin' it / 喜欢您来
              </span>
            </div>

            {/* Interactive Package Ticket Printout (小票/打单) stuck to the front */}
            <div className="w-[124px] bg-[#FFFDF9] border border-neutral-300 rounded-sm p-2 shadow-md scale-95 font-sans relative flex flex-col gap-0.5 overflow-hidden">
              <div className="absolute top-[-3px] left-0 right-0 h-[6px] flex justify-between">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 bg-[#D4AF84] rounded-full" style={{ transform: 'translateY(-3px)' }} />
                ))}
              </div>
              
              <span className="text-[7px] font-bold text-neutral-400 font-mono self-center mt-1 border-b border-neutral-200 w-full text-center pb-0.5">
                MCD SERVICE TICKET
              </span>
              
              <div className="flex justify-between items-center text-[7px] font-bold text-neutral-600 mt-1">
                <span>订单: {card.to ? '1 份专属' : '#40C2'}</span>
                <span className={isOpen ? 'text-[#DA291C] animate-pulse font-bold' : 'text-neutral-500 font-bold'}>{isOpen ? '打开中' : '已密封'}</span>
              </div>

              {/* Checklist details streamlined for Card contents */}
              <div className="flex flex-col text-[7px] text-zinc-700 font-medium border-t border-dashed border-zinc-200 mt-1 pt-1 gap-0.5">
                <div className="flex justify-between gap-1">
                  <span className="opacity-70">TO:</span>
                  <span className="font-bold text-[#DA291C] truncate max-w-[70px]">{card.to || '无名麦友'}</span>
                </div>
                <div className="flex justify-between gap-1">
                  <span className="opacity-70">FROM:</span>
                  <span className="font-bold text-[#DA291C] truncate max-w-[70px]">{card.from || '配餐员'}</span>
                </div>
                <div className="flex justify-between gap-1">
                  <span className="opacity-70">手写签名:</span>
                  <span className="text-[#DA291C] font-semibold">{card.signature ? '✓ 已手写' : '✕ 无'}</span>
                </div>
                <div className="flex justify-between gap-1">
                  <span className="opacity-70">贺卡件数:</span>
                  <span className="font-extrabold text-[#DA291C]">1 份悄悄话 💌</span>
                </div>
              </div>

              <div className="border-t border-dashed border-zinc-200 mt-1 pt-1 flex flex-col items-center gap-0.5">
                <span className="text-[4.5px] text-neutral-400 font-mono tracking-tighter text-center">THANK YOU FOR YOUR DELIGHT</span>
              </div>
            </div>

            {/* Bag bottom stamp / seal label */}
            <div className="text-[8px] text-[#8c673d] font-bold self-center border-t border-[#c6a277] w-full text-center pt-1 mt-1 font-mono">
              ★ RECYCLABLE BIODEGRADABLE PAPER ★
            </div>

          </div>
        </div>

        {/* 4. Ambient Shade Overlay when sealed */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#ECDCC6]/10 backdrop-blur-[0.5px] rounded-3xl pointer-events-none z-30"
            />
          )}
        </AnimatePresence>

        {/* Backdrop-blur status pill on bottom */}
        <div className="absolute -bottom-14 left-1/2 transform -translate-x-1/2 z-40 whitespace-nowrap">
          <div className={`bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full text-white text-[10px] font-black tracking-widest flex items-center justify-center gap-1.5 shadow-xl transition-all duration-300
            ${!isOpen ? 'opacity-100 scale-100' : 'opacity-80 scale-95'}
          `}>
            {isOpen ? (
              <>
                <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-ping" />
                <span>OPENED / 点击包装袋密封</span>
              </>
            ) : (
              <>
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                <span>SEALED FOR FRESHNESS / 安心防撬封</span>
              </>
            )}
          </div>
        </div>

        {/* Animated Fold Header Cover (The Fold Lip) */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ y: -8, opacity: 0, scaleY: 0.2 }}
              animate={{ y: 0, opacity: 1, scaleY: 1 }}
              exit={{ y: -8, opacity: 0, scaleY: 0.2 }}
              transition={{ type: 'spring', damping: 14, stiffness: 110 }}
              className="absolute bottom-[281px] left-1/2 transform -translate-x-1/2 w-[240px] z-[32] pointer-events-none"
            >
              {/* Folded paper lip back layer */}
              <div className="w-full h-10 bg-gradient-to-b from-[#C49D72] to-[#B28B5E] shadow-md rounded-b-xl border-x border-b border-[#9D764A] relative flex flex-col items-center justify-center">
                
                {/* Horizontal fold line simulation */}
                <div className="absolute top-0 inset-x-0 h-1 bg-[#ecdcc6] opacity-30" />
                <div className="absolute top-2 inset-x-0 h-0.5 bg-[#8b6336] opacity-20" />

                {/* Cute Die-cut Pikachu Sticker (取代原有 SECUR-SEAL) */}
                <motion.div
                  initial={{ scale: 0.5, opacity: 0, rotate: 12 }}
                  animate={{ scale: 1, opacity: 1, rotate: -2 }}
                  transition={{ delay: 0.15, type: 'spring', damping: 10 }}
                  className="absolute bottom-[-36px] w-[145px] bg-[#FFDE17] text-amber-950 border-3 border-white rounded-2xl px-2.5 py-1.5 flex flex-col items-center gap-1 shadow-[0_6px_14px_rgba(0,0,0,0.25)] select-none pointer-events-auto"
                >
                  {/* Pikachu Ears sticking out on top */}
                  {/* Left Ear */}
                  <div className="absolute top-[-18px] left-[15px] w-[14px] h-[28px] bg-[#FFDE17] border-t-3 border-x-3 border-white rounded-t-full -rotate-[28deg] origin-bottom overflow-hidden">
                    <div className="absolute top-0 right-0 left-0 h-[10px] bg-[#222222] -rotate-12" />
                  </div>
                  {/* Right Ear */}
                  <div className="absolute top-[-18px] right-[15px] w-[14px] h-[28px] bg-[#FFDE17] border-t-3 border-x-3 border-white rounded-t-full rotate-[28deg] origin-bottom overflow-hidden">
                    <div className="absolute top-0 right-0 left-0 h-[10px] bg-[#222222] rotate-12" />
                  </div>

                  {/* Pikachu Cute Face & Cheeks area */}
                  <div className="relative w-full flex flex-col items-center">
                    {/* Eyes and flush cheeks details */}
                    <div className="flex justify-between w-9 mt-1">
                      {/* Left Eye */}
                      <div className="w-2.5 h-2.5 bg-[#222222] rounded-full relative flex items-center justify-center">
                        <div className="w-1 h-1 bg-white rounded-full absolute top-0.5 left-0.5" />
                      </div>
                      {/* Right Eye */}
                      <div className="w-2.5 h-2.5 bg-[#222222] rounded-full relative flex items-center justify-center">
                        <div className="w-1 h-1 bg-white rounded-full absolute top-0.5 left-0.5" />
                      </div>
                    </div>

                    {/* Cute rosy cheeks (red circles) */}
                    <div className="absolute -left-1.5 top-2.5 w-3.5 h-3.5 bg-[#FF3E3E] rounded-full border border-white shadow-sm animate-pulse" />
                    <div className="absolute -right-1.5 top-2.5 w-3.5 h-3.5 bg-[#FF3E3E] rounded-full border border-white shadow-sm animate-pulse" />

                    {/* Cute cat nose and mouth */}
                    <div className="flex flex-col items-center -mt-0.5 z-10">
                      <div className="w-1 h-1 bg-[#222222] rounded-full" />
                      {/* Mouth curve */}
                      <svg className="w-3.5 h-2 text-[#222222]" viewBox="0 0 16 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <path d="M 2,2 C 4,5 7,5 8,3 C 9,5 12,5 14,2" />
                      </svg>
                    </div>
                  </div>

                  <div className="text-center font-sans mt-0.5 flex flex-col items-center">
                    <span className="text-[10px] font-black tracking-wider text-rose-800 drop-shadow-sm">⚡ PIKA FRESH ⚡</span>
                    <span className="text-[8px] font-extrabold text-neutral-800 tracking-tighter leading-none bg-white/50 px-1 py-0.5 rounded mt-0.5">已由皮卡丘安心密封</span>
                  </div>
                </motion.div>

                {/* Staple pin overlay markers */}
                <div className="absolute left-8 top-3 w-4 h-1 bg-zinc-400/80 rounded-sm border border-zinc-500 shadow-sm" />
                <div className="absolute right-8 top-3 w-4 h-1 bg-zinc-400/80 rounded-sm border border-zinc-500 shadow-sm" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Written Tag text on front of Sealed Bag */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0, rotate: -3, scale: 0.95 }}
              animate={{ opacity: 1, rotate: -1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: 0.2 }}
              className="absolute bottom-11 w-44 h-11 bg-white/95 border border-amber-200 shadow-inner rounded px-2 py-1 flex flex-col justify-between text-left select-none text-[#5C3D2E] z-31 font-sans rotate-[-1deg]"
            >
              <div className="flex items-center justify-between text-[7px] text-zinc-400 font-semibold border-b border-zinc-100 pb-0.5 uppercase tracking-wide">
                <span>Personal Note</span>
                <span>★ CUSTOM GIFT</span>
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-[9px] font-bold font-mono truncate">送给: {card.to || '一位麦麦朋友'}</span>
                <span className="text-[7.5px] text-zinc-500 truncate">发送者: {card.from || '麦麦搭子'}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

    </div>
  );
}
