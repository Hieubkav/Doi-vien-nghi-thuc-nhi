'use client';

import React from 'react';

interface SemaphoreCharacterProps {
  leftAngle: number; // Góc xoay của tay trái nhân vật (bên phải màn hình) - tính bằng độ (0-360)
  rightAngle: number; // Góc xoay của tay phải nhân vật (bên trái màn hình) - tính bằng độ (0-360)
  className?: string;
  size?: number; // Kích thước chiều rộng hiển thị (mặc định 200)
}

export const SemaphoreCharacter: React.FC<SemaphoreCharacterProps> = ({
  leftAngle,
  rightAngle,
  className = '',
  size = 200
}) => {
  // Tỷ lệ khung hình gốc là 200x250
  const height = (size * 250) / 200;

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 200 250"
      className={`select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* BACKGROUND SHADOW EFFECT */}
      <ellipse cx="100" cy="225" rx="45" ry="8" fill="rgba(0, 0, 0, 0.08)" />

      {/* CHÂN ĐỘI VIÊN */}
      <g stroke="#334155" strokeWidth="4" strokeLinecap="round">
        {/* Chân trái */}
        <line x1="92" y1="150" x2="92" y2="215" />
        {/* Chân phải */}
        <line x1="108" y1="150" x2="108" y2="215" />
      </g>
      
      {/* GIÀY */}
      <g fill="#1e293b">
        <path d="M 82 215 C 82 210, 95 210, 95 220 L 80 220 Z" />
        <path d="M 118 215 C 118 210, 105 210, 105 220 L 120 220 Z" />
      </g>

      {/* THÂN NGƯỜI (ÁO TRẮNG ĐỒNG PHỤC) */}
      <rect x="82" y="80" width="36" height="70" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="3" />
      {/* Thắt lưng / Quần màu xanh tối */}
      <path d="M 82 135 L 118 135 L 118 150 L 82 150 Z" fill="#1e3a8a" stroke="#334155" strokeWidth="3" />

      {/* CỔ ÁO & KHĂN QUÀNG ĐỎ */}
      <g stroke="#334155" strokeWidth="2.5" strokeLinejoin="round">
        {/* Cổ áo */}
        <polygon points="86,80 94,88 100,80 106,88 114,80" fill="#ffffff" />
        {/* Khăn quàng đỏ vòng quanh cổ */}
        <polygon points="90,80 110,80 100,88" fill="#ef4444" />
        {/* Hai vạt khăn quàng đỏ rủ xuống */}
        <polygon points="100,88 95,115 100,105" fill="#ef4444" />
        <polygon points="100,88 105,112 100,105" fill="#ef4444" />
        {/* Nút thắt khăn */}
        <circle cx="100" cy="89" r="2.5" fill="#f59e0b" />
      </g>

      {/* ĐẦU */}
      <circle cx="100" cy="55" r="20" fill="#fed7aa" stroke="#334155" strokeWidth="3" />

      {/* KHUÔN MẶT CƯỜI VUI VẺ */}
      <g fill="#334155">
        {/* Mắt trái */}
        <circle cx="93" cy="52" r="2" />
        {/* Mắt phải */}
        <circle cx="107" cy="52" r="2" />
        {/* Má hồng */}
        <ellipse cx="88" cy="58" rx="3" ry="1.5" fill="#fca5a5" opacity="0.7" />
        <ellipse cx="112" cy="58" rx="3" ry="1.5" fill="#fca5a5" opacity="0.7" />
        {/* Miệng cười */}
        <path d="M 95 60 Q 100 66, 105 60" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* MŨ CA-LÔ ĐỘI LỆCH */}
      <g stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" transform="rotate(-10, 100, 35)">
        {/* Thân mũ */}
        <polygon points="82,38 118,36 108,22 88,24" fill="#ffffff" />
        {/* Viền đỏ của mũ ca-lô */}
        <polyline points="82,38 118,36" stroke="#ef4444" strokeWidth="3" />
        <polygon points="88,24 108,22 98,28" fill="#ef4444" opacity="0.8" />
      </g>

      {/* CÁNH TAY PHẢI NHÂN VẬT (BÊN TRÁI MÀN HÌNH - SO VỚI NGƯỜI XEM) */}
      {/* Khớp vai phải ở (82, 90). Mặc định 0° là thẳng đứng lên trời */}
      <g transform={`rotate(${rightAngle}, 82, 90)`}>
        {/* Tay áo */}
        <rect x="74" y="76" width="8" height="15" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
        {/* Cánh tay */}
        <line x1="82" y1="90" x2="82" y2="40" stroke="#fed7aa" strokeWidth="6" strokeLinecap="round" />
        {/* Gậy cờ */}
        <line x1="82" y1="40" x2="82" y2="15" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
        {/* Lá cờ Semaphore vuông chia chéo Đỏ / Vàng */}
        {/* Khi tay chỉ thẳng đứng lên (0°), cờ nằm phía trên gậy */}
        <g transform="translate(82, 15)">
          {/* Cờ hình vuông cạnh 24px */}
          {/* Chia chéo: Nửa đỏ chéo trong, nửa vàng chéo ngoài */}
          <polygon points="0,0 -20,0 -20,-20" fill="#ef4444" /> {/* Đỏ */}
          <polygon points="0,0 0,-20 -20,-20" fill="#fbbf24" /> {/* Vàng */}
          {/* Viền cờ */}
          <polygon points="0,0 -20,0 -20,-20 0,-20" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </g>

      {/* CÁNH TAY TRÁI NHÂN VẬT (BÊN PHẢI MÀN HÌNH - SO VỚI NGƯỜI XEM) */}
      {/* Khớp vai trái ở (118, 90). Mặc định 0° là thẳng đứng lên trời */}
      <g transform={`rotate(${leftAngle}, 118, 90)`}>
        {/* Tay áo */}
        <rect x="118" y="76" width="8" height="15" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
        {/* Cánh tay */}
        <line x1="118" y1="90" x2="118" y2="40" stroke="#fed7aa" strokeWidth="6" strokeLinecap="round" />
        {/* Gậy cờ */}
        <line x1="118" y1="40" x2="118" y2="15" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
        {/* Lá cờ Semaphore */}
        <g transform="translate(118, 15)">
          {/* Đối xứng với cờ bên kia */}
          <polygon points="0,0 20,0 20,-20" fill="#ef4444" /> {/* Đỏ */}
          <polygon points="0,0 0,-20 20,-20" fill="#fbbf24" /> {/* Vàng */}
          {/* Viền cờ */}
          <polygon points="0,0 20,0 20,-20 0,-20" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
};
