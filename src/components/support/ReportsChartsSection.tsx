'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ReportsChartsSectionProps {
  isLightMode?: boolean;
}

export const ReportsChartsSection: React.FC<ReportsChartsSectionProps> = ({
  isLightMode = false,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const textColor = isLightMode ? '#111827' : '#FFFFFF';
  const subtextColor = isLightMode ? '#6B7280' : '#8E8E93';
  const borderColor = isLightMode ? '#E5E7EB' : 'rgba(255, 255, 255, 0.08)';
  const yellowColor = '#F5C842';
  const cardBg = isLightMode ? '#FFFFFF' : 'transparent'; // Rule 6 Natural page dark background
  const trackBg = isLightMode ? '#E5E7EB' : '#27272A';

  const cardWidth = '236px';
  const cardHeight = '210px';

  // Drag-to-scroll implementation (Rule 7 Standard matching TransactionStatsCards)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMouseLeaveOrUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <div
      ref={scrollRef}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeaveOrUp}
      onMouseUp={handleMouseLeaveOrUp}
      onMouseMove={handleMouseMove}
      style={{
        display: 'flex',
        gap: '14px',
        overflowX: 'auto',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        paddingBottom: '6px',
        margin: '0 -24px',
        paddingLeft: '24px',
        paddingRight: '24px',
        scrollbarWidth: 'none',
      }}
      className="no-scrollbar"
    >
      {/* ========================================== */}
      {/* CARD 1: Reports Category (4-Segment Gauge Arc) */}
      {/* ========================================== */}
      <div
        style={{
          width: cardWidth,
          minWidth: cardWidth,
          height: cardHeight,
          flexShrink: 0,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Header & Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
              Reports Category
            </span>
            <span style={{ fontSize: '10.5px', color: subtextColor, fontWeight: 500 }}>
              200,000,000
            </span>
          </div>
          

          {/* Legend: 4 sync colors - Financial underneath Box */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#06545B' }} />
                <span style={{ color: subtextColor }}>Box</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#A855F7' }} />
                <span style={{ color: subtextColor }}>Security</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: yellowColor }} />
                <span style={{ color: subtextColor }}>Delivery</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#B37300' }} />
              <span style={{ color: subtextColor }}>Financial</span>
            </div>
          </div>
        </div>

        {/* Half Circle Gauge: 4 Segments smoothly balanced on top of each other */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: '110px', paddingBottom: '2px' }}>
          <svg viewBox="0 0 200 110" style={{ width: '180px', height: '100px' }}>
            {/* Segment 1: Box (#0EA5E9) 15% -> 33 of 220 */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke="#06545b"
              strokeWidth="24"
              strokeDasharray="33 440"
              strokeDashoffset="0"
              transform="rotate(180 100 100)"
            />
            {/* Segment 2: Security (#A855F7) 25% -> 55 of 220 */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke="#A855F7"
              strokeWidth="24"
              strokeDasharray="55 440"
              strokeDashoffset="-33"
              transform="rotate(180 100 100)"
            />
            {/* Segment 3: Delivery (#F5C842) 35% -> 77 of 220 */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke={yellowColor}
              strokeWidth="24"
              strokeDasharray="77 440"
              strokeDashoffset="-88"
              transform="rotate(180 100 100)"
            />
            {/* Segment 4: Financial (#06B6D4) 25% -> 55 of 220 */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke="#B37300"
              strokeWidth="24"
              strokeDasharray="55 440"
              strokeDashoffset="-165"
              transform="rotate(180 100 100)"
            />

            {/* Labels on arcs */}
            <text x="35" y="85" fill="#000000" fontSize="9" fontWeight="700" textAnchor="middle">
              15%
            </text>
            <text x="65" y="45" fill="#000000" fontSize="9" fontWeight="700" textAnchor="middle">
              25%
            </text>
            <text x="135" y="45" fill="#000000" fontSize="9" fontWeight="800" textAnchor="middle">
              35%
            </text>
            <text x="160" y="75" fill="#000000" fontSize="9" fontWeight="800" textAnchor="middle">
              25%
            </text>
          </svg>
        </div>
      </div>

      {/* ========================================== */}
      {/* CARD 2: Resolution Rate (80%) */}
      {/* ========================================== */}
      <div
        style={{
          width: cardWidth,
          minWidth: cardWidth,
          height: cardHeight,
          flexShrink: 0,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Header & Subtitle */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
              Resolution Rate
            </span>
            <span style={{ fontSize: '10.5px', color: subtextColor, fontWeight: 500 }}>
              15,000,000
            </span>
          </div>
          <div style={{ fontSize: '10.5px', color: subtextColor }}>
            Percentage of reports resolved
          </div>
        </div>

        {/* Semicircle Gauge with Inner Text - Yellow arc strictly on track curve */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: '110px', paddingBottom: '2px' }}>
          <svg viewBox="0 0 200 110" style={{ width: '210px', height: '115px' }}>
            {/* Background Track (Semicircle = 220) */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke={trackBg}
              strokeWidth="18"
              strokeDasharray="220 440"
              strokeDashoffset="0"
              transform="rotate(180 100 100)"
            />
            {/* Active Yellow Arc (80% of 220 = 176) following exact same curve */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke={yellowColor}
              strokeWidth="18"
              strokeDasharray="176 440"
              strokeDashoffset="0"
              transform="rotate(180 100 100)"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '10px', color: subtextColor }}>Report resolved</span>
            <span style={{ fontSize: '20px', fontWeight: 800, color: textColor, lineHeight: 1.1 }}>
              80%
            </span>
          </div>
        </div>
      </div>

      {/* ========================================== */}
      {/* CARD 3: Report Status (FULL SOLID PIE CHART) */}
      {/* ========================================== */}
      <div
        style={{
          width: cardWidth,
          minWidth: cardWidth,
          height: cardHeight,
          flexShrink: 0,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          padding: '6px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Header & Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
              Report Status
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#A855F7' }} />
              <span style={{ color: subtextColor }}>Pending</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: yellowColor }} />
              <span style={{ color: subtextColor }}>In progress</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#22C55E' }} />
              <span style={{ color: subtextColor }}>Resolved</span>
            </div>
          </div>
        </div>

        {/* FULL SOLID CIRCULAR PIE CHART - Slices meeting at center */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: '110px', paddingBottom: '6px' }}>
          <svg width="121" height="121" viewBox="0 0 100 100">
            {/* Slice 1: Pending (Purple #A855F7, ~35%) */}
            <path
              d="M 50 50 L 50 8 A 42 42 0 0 0 12 65 Z"
              fill="#A855F7"
            />
            {/* Slice 2: Resolved (Green #22C55E, ~20%) */}
            <path
              d="M 50 50 L 12 65 A 42 42 0 0 0 76 84 Z"
              fill="#22C55E"
            />
            {/* Slice 3: In progress (Yellow #F5C842, ~45%) */}
            <path
              d="M 50 50 L 76 84 A 42 42 0 0 0 50 8 Z"
              fill={yellowColor}
            />

            {/* Labels on slices */}
            <text x="32" y="38" fill="#000000" fontSize="8" fontWeight="700">70%</text>
            <text x="68" y="50" fill="#000000" fontSize="8" fontWeight="800">42%</text>
            <text x="40" y="74" fill="#000000" fontSize="8" fontWeight="700">20%</text>
          </svg>
        </div>
      </div>

      {/* ========================================== */}
      {/* CARD 4: Resolution Speed (4hrs) */}
      {/* ========================================== */}
      <div
        style={{
          width: cardWidth,
          minWidth: cardWidth,
          height: cardHeight,
          flexShrink: 0,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Header & Subtitle */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
              Resolution Speed
            </span>
          </div>
          <div style={{ fontSize: '10.5px', color: subtextColor }}>
            Avg time taken to resolve reports
          </div>
        </div>

        {/* Semicircle Gauge with Inner Text */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: '110px', paddingBottom: '2px' }}>
          <svg viewBox="0 0 200 110" style={{ width: '210px', height: '115px' }}>
            {/* Background Track */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke={trackBg}
              strokeWidth="18"
              strokeDasharray="220 440"
              strokeDashoffset="0"
              transform="rotate(180 100 100)"
            />
            {/* Active Yellow Arc (85% of 220 = 187) following exact same curve */}
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke={yellowColor}
              strokeWidth="18"
              strokeDasharray="187 440"
              strokeDashoffset="0"
              transform="rotate(180 100 100)"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '10px', color: subtextColor }}>Avg. resolution time</span>
            <span style={{ fontSize: '20px', fontWeight: 800, color: textColor, lineHeight: 1.1 }}>
              4hrs
            </span>
          </div>
        </div>
      </div>

      {/* ========================================== */}
      {/* CARD 5: Reports by Location (8 BARS + Tooltip) */}
      {/* ========================================== */}
      <div
        style={{
          width: cardWidth,
          minWidth: cardWidth,
          height: cardHeight,
          flexShrink: 0,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        {/* Header with arrows */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
            Reports by Location
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: subtextColor,
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
              }}
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: subtextColor,
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
              }}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        {/* 8-Bar Chart with Y-axis scale, horizontal dotted lines & Tooltip sitting ABOVE bar */}
        <div style={{ position: 'relative', height: '110px', width: '100%', display: 'flex', alignItems: 'flex-end', paddingBottom: '2px' }}>
          {/* Tooltip positioned neatly above PHC bar inside the dotted grid boundary */}
          <div
            style={{
              position: 'absolute',
              top: '4px',
              left: '86px',
              backgroundColor: isLightMode ? '#1F2937' : '#0D0D0E',
              border: `1px solid ${borderColor}`,
              borderRadius: '6px',
              padding: '3px 8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
              zIndex: 10,
            }}
          >
            <span style={{ fontSize: '8px', color: '#D1D5DB', fontWeight: 600 }}>Owerri</span>
            <span style={{ fontSize: '9px', color: '#FFFFFF', fontWeight: 800 }}>20000</span>
            <div
              style={{
                position: 'absolute',
                bottom: '-4px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 0,
                height: 0,
                borderLeft: '4px solid transparent',
                borderRight: '4px solid transparent',
                borderTop: `4px solid ${isLightMode ? '#1F2937' : '#0D0D0E'}`,
              }}
            />
          </div>

          {/* Left Y-axis scale */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100px',
              paddingRight: '6px',
              fontSize: '7.5px',
              color: subtextColor,
              textAlign: 'right',
              width: '22px',
              flexShrink: 0,
            }}
          >
            <span>1000</span>
            <span>800</span>
            <span>600</span>
            <span>400</span>
            <span>200</span>
            <span>0</span>
          </div>

          {/* 8 Bars Area with Dotted Grid */}
          <div style={{ flex: 1, position: 'relative', height: '100px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', paddingLeft: '4px' }}>
            {/* Horizontal dotted gridlines */}
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
            </div>

            {/* Exactly 8 bars matching Figma */}
            {[
              { loc: 'LAG', h: '48px' },
              { loc: 'IBD', h: '36px' },
              { loc: 'ABJ', h: '62px' },
              { loc: 'PHC', h: '54px' },
              { loc: 'KAN', h: '68px' },
              { loc: 'ENU', h: '50px' },
              { loc: 'BEN', h: '38px' },
              { loc: 'KAD', h: '44px' },
            ].map((bar) => (
              <div key={bar.loc} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', zIndex: 1 }}>
                <div
                  style={{
                    width: '8px',
                    height: bar.h,
                    backgroundColor: yellowColor,
                    borderRadius: '12px 12px 0 0',
                  }}
                />
                <span style={{ fontSize: '7px', color: subtextColor }}>{bar.loc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================== */}
      {/* CARD 6: Peeking Edge (Line/Sliver Only - Revealed on drag) */}
      {/* ========================================== */}
      <div
        style={{
          width: cardWidth,
          minWidth: cardWidth,
          height: cardHeight,
          flexShrink: 0,
          borderRadius: '16px',
          border: `1px solid ${borderColor}`,
          backgroundColor: cardBg,
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          opacity: 0.9,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '13px', fontWeight: 700, color: textColor }}>
            Reports by Location
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: subtextColor,
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
              }}
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: subtextColor,
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
              }}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', height: '110px', width: '100%', display: 'flex', alignItems: 'flex-end', paddingBottom: '2px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '80px',
              paddingRight: '6px',
              fontSize: '7.5px',
              color: subtextColor,
              textAlign: 'right',
              width: '22px',
              flexShrink: 0,
            }}
          >
            <span>1000</span>
            <span>800</span>
            <span>600</span>
            <span>400</span>
            <span>200</span>
            <span>0</span>
          </div>

          <div style={{ flex: 1, position: 'relative', height: '80px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', paddingLeft: '4px' }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none' }}>
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
              <div style={{ borderBottom: `1px dotted ${isLightMode ? '#E5E7EB' : 'rgba(255,255,255,0.08)'}` }} />
            </div>

            {[
              { loc: 'LAG', h: '48px' },
              { loc: 'IBD', h: '36px' },
              { loc: 'ABJ', h: '62px' },
              { loc: 'PHC', h: '54px' },
              { loc: 'KAN', h: '68px' },
              { loc: 'ENU', h: '50px' },
              { loc: 'BEN', h: '38px' },
              { loc: 'KAD', h: '44px' },
            ].map((bar) => (
              <div key={bar.loc} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', zIndex: 1 }}>
                <div
                  style={{
                    width: '8px',
                    height: bar.h,
                    backgroundColor: yellowColor,
                    borderRadius: '12px 12px 0 0',
                  }}
                />
                <span style={{ fontSize: '7px', color: subtextColor }}>{bar.loc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
