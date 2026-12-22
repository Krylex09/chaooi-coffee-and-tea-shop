import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mascot } from 'wobnimo/react';

const MASCOT_TIPS = [
  'Bạn không biết uống gì ư?',
  'Hôm nay thử vị mới nhé?',
  'Bấm mình quay chọn món nè!',
  'Thèm trà, cà phê hay bánh ngọt?',
];

const TIER_META = {
  common: { label: 'THƯỜNG', tone: 'common' },
  rare: { label: 'HIẾM', tone: 'rare' },
  signature: { label: 'SIGNATURE', tone: 'signature' },
};

const REEL_LENGTH = 40;
const WINNER_INDEX = 35;
const SPIN_DURATION_MS = 3800;

function normalizeItems(rawItems = []) {
  return rawItems.map((item, idx) => {
    const category = item.category || '';
    const isDessert =
      item.isDrink === false ||
      category === 'Bánh ngọt' ||
      /bánh|dessert|cake|mousse|tiramisu|croissant|cheesecake/i.test(category);

    const price = Number(item.price ?? item.priceM ?? item.priceL ?? 35000);
    const rarity = item.isBestSeller
      ? 'signature'
      : price >= 42000
        ? 'rare'
        : 'common';

    return {
      id: item.id ?? `item-${idx}`,
      name: item.name || 'Món ngon chao oi.',
      enName: item.enName || '',
      category,
      price,
      kind: isDessert ? 'dessert' : 'drink',
      image: item.image || item.img || '/images/products/cf-01.png',
      rarity,
      raw: item,
    };
  });
}

function buildReelStrip(list, count = 5) {
  if (!list.length) return [];
  const start = Math.floor(Math.random() * list.length);
  return Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
}

function buildLongStrip(list, winnerItem) {
  const strip = Array.from({ length: REEL_LENGTH }, () => {
    return list[Math.floor(Math.random() * list.length)];
  });
  strip[WINNER_INDEX] = winnerItem;
  return strip;
}

export default function LatteCravingWidget({
  items = [],
  onAddToCart,
  onSelectProduct,
  onModalToggle,
}) {
  const catalog = useMemo(() => normalizeItems(items), [items]);

  const [isOpen, setIsOpen] = useState(false);
  const [mascotState, setMascotState] = useState('idle');
  const [tipIndex, setTipIndex] = useState(0);
  const [kindFilter, setKindFilter] = useState('all'); // all | drink | dessert
  const [isRolling, setIsRolling] = useState(false);
  const [reelStrip, setReelStrip] = useState([]);
  const [winner, setWinner] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [spinStyle, setSpinStyle] = useState({
    transform: 'translate3d(0px, 0, 0)',
    transition: 'none',
  });

  const idleTimerRef = useRef(null);
  const spinEndTimerRef = useRef(null);
  const reelViewportRef = useRef(null);
  const reelTrackRef = useRef(null);

  useEffect(() => {
    onModalToggle?.(isOpen);
  }, [isOpen, onModalToggle]);

  useEffect(() => {
    if (isOpen) return;
    const tipTimer = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % MASCOT_TIPS.length);
    }, 4500);
    return () => clearInterval(tipTimer);
  }, [isOpen]);

  useEffect(() => {
    if (isRolling) return;
    clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setMascotState(isOpen ? 'idle' : 'sleeping');
    }, 18000);
    return () => clearTimeout(idleTimerRef.current);
  }, [isOpen, isRolling, mascotState]);

  useEffect(() => () => clearTimeout(spinEndTimerRef.current), []);

  const pool = useMemo(() => {
    return catalog.filter((item) => kindFilter === 'all' || item.kind === kindFilter);
  }, [catalog, kindFilter]);

  const resetReelPosition = () => {
    setSpinStyle({
      transform: 'translate3d(0px, 0, 0)',
      transition: 'none',
    });
  };

  const openVault = () => {
    setIsOpen(true);
    setErrorMsg('');
    setWinner(null);
    setMascotState('listening');
    resetReelPosition();
    setReelStrip(buildReelStrip(pool, 5));
  };

  const closeVault = () => {
    if (isRolling) return;
    clearTimeout(spinEndTimerRef.current);
    setIsOpen(false);
    setMascotState('idle');
  };

  const handleFilterChange = (nextFilter) => {
    if (isRolling || nextFilter === kindFilter) return;
    const nextPool = catalog.filter(
      (item) => nextFilter === 'all' || item.kind === nextFilter
    );
    setKindFilter(nextFilter);
    setWinner(null);
    setErrorMsg('');
    resetReelPosition();
    setReelStrip(buildReelStrip(nextPool, 5));
  };

  const spinVault = () => {
    if (isRolling) return;
    if (!pool.length) {
      setErrorMsg('Chưa có món nào trong mục này.');
      setMascotState('sad');
      return;
    }

    clearTimeout(spinEndTimerRef.current);
    setErrorMsg('');
    setWinner(null);
    setIsRolling(true);
    setMascotState('thinking');

    const picked = pool[Math.floor(Math.random() * pool.length)];
    const strip = buildLongStrip(pool, picked);
    setReelStrip(strip);
    resetReelPosition();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const viewport = reelViewportRef.current;
        const track = reelTrackRef.current;
        const firstCard = track?.children?.[0];
        if (!viewport || !firstCard) {
          setIsRolling(false);
          return;
        }

        const cardRect = firstCard.getBoundingClientRect();
        const gap = parseFloat(getComputedStyle(track).gap) || 10;
        const step = cardRect.width + gap;

        const jitter = (Math.random() - 0.5) * cardRect.width * 0.44;
        const centerOffset = viewport.clientWidth / 2 - cardRect.width / 2;
        const targetX = -(WINNER_INDEX * step - centerOffset + jitter);

        setMascotState('working');
        setSpinStyle({
          transform: `translate3d(${targetX}px, 0, 0)`,
          transition: `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.12, 0.85, 0.2, 1)`,
        });

        spinEndTimerRef.current = setTimeout(() => {
          setWinner(picked);
          setIsRolling(false);
          setMascotState('celebrating');
        }, SPIN_DURATION_MS + 60);
      });
    });
  };

  const handleChooseWinner = () => {
    if (!winner) return;
    if (onSelectProduct) {
      setIsOpen(false);
      setMascotState('idle');
      onSelectProduct(winner.raw);
    } else if (onAddToCart) {
      onAddToCart(winner.raw);
    }
  };

  const displayedStrip = reelStrip.length ? reelStrip : pool.slice(0, 5);

  return (
    <>
      <div className="latte-widget-anchor">
        {!isOpen && (
          <button
            type="button"
            key={tipIndex}
            className="latte-speech-bubble"
            onClick={openVault}
            aria-label="Mở vòng quay gợi ý món"
          >
            {MASCOT_TIPS[tipIndex]}
          </button>
        )}

        <button
          type="button"
          className="latte-fab"
          onClick={openVault}
          aria-label="Mở vòng quay gợi ý món"
        >
          <Mascot
            character="latte"
            state={mascotState}
            className="latte-mascot-el"
          />
        </button>
      </div>

      {isOpen && (
        <div
          className="overlay-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={closeVault}
        >
          <div className="craving-vault-modal" onClick={(e) => e.stopPropagation()}>
            <div className="craving-vault-header">
              <h3 className="craving-vault-title">Hôm nay uống gì?</h3>
              <button
                type="button"
                className="craving-close-btn"
                onClick={closeVault}
                aria-label="Đóng"
              >
                ×
              </button>
            </div>

            <div className="craving-reel-frame" ref={reelViewportRef}>
              <div className="craving-reel-pointer" aria-hidden="true" />
              <div
                className="craving-reel-track is-sliding"
                ref={reelTrackRef}
                style={spinStyle}
              >
                {displayedStrip.map((item, idx) => {
                  const meta = TIER_META[item.rarity] || TIER_META.common;
                  const isLandedWinner = !isRolling && winner && idx === WINNER_INDEX;
                  return (
                    <div
                      key={`slot-${idx}`}
                      className={`craving-slot ${isLandedWinner ? 'is-center' : ''}`}
                    >
                      <span className={`craving-tag tone-${meta.tone}`}>{meta.label}</span>
                      <img src={item.image} alt={item.name} loading="eager" decoding="async" />
                      <span className="craving-slot-name">{item.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="craving-filters">
              <div className="craving-filter-group">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'drink', label: 'Đồ uống' },
                  { id: 'dessert', label: 'Bánh ngọt' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    disabled={isRolling}
                    className={`btn-outline ${kindFilter === f.id ? 'active' : ''}`}
                    onClick={() => handleFilterChange(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && <p className="craving-error">{errorMsg}</p>}

            <div className="craving-vault-actions">
              {winner && (onSelectProduct || onAddToCart) && (
                <button
                  type="button"
                  className="btn-outline craving-add-btn"
                  onClick={handleChooseWinner}
                >
                  Thêm {winner.name} ({winner.price.toLocaleString('vi-VN')}đ)
                </button>
              )}

              <button
                type="button"
                className="btn-primary craving-spin-btn"
                disabled={isRolling}
                onClick={spinVault}
              >
                {isRolling ? 'Đang chọn món...' : 'Quay chọn món'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}