import React from 'react';

interface IconProps {
  className?: string;
}

const ACCENT = 'var(--es-icon-accent, #785B32)';

export function ResidentialSolarIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 26V47H54V26" stroke="currentColor" strokeWidth="2.2" />
      <path d="M4 28L32 7L60 28" stroke="currentColor" strokeWidth="2.2" />
      <path d="M27 47V36H37V47" stroke="currentColor" strokeWidth="2" />
      <rect x="15" y="32" width="7" height="7" stroke="currentColor" strokeWidth="1.8" />
      <rect x="42" y="32" width="7" height="7" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M17 19L32 9L47 19L42 25H22L17 19Z"
        fill={ACCENT}
        fillOpacity="0.16"
        stroke={ACCENT}
        strokeWidth="2"
      />
      <path d="M32 9V25M22 16H42M20 20.5H44" stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}

export function CommercialSolarIcon({ className = 'w-14 h-12' }: IconProps) {
  return (
    <svg
      viewBox="0 0 72 52"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 22V47H64V22" stroke="currentColor" strokeWidth="2.2" />
      <path d="M4 23L36 6L68 23" stroke="currentColor" strokeWidth="2.2" />
      <rect x="15" y="33" width="12" height="14" stroke="currentColor" strokeWidth="1.8" />
      <path d="M15 38H27M15 42.5H27" stroke="currentColor" strokeWidth="1.4" />
      <rect x="33" y="30" width="9" height="8" stroke="currentColor" strokeWidth="1.8" />
      <rect x="46" y="30" width="9" height="8" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M16 17L36 8L56 17L53 23H19L16 17Z"
        fill={ACCENT}
        fillOpacity="0.16"
        stroke={ACCENT}
        strokeWidth="1.9"
      />
      <path d="M36 8V23M26 13V23M46 13V23M18 18H54" stroke={ACCENT} strokeWidth="1.5" />
    </svg>
  );
}

export function BatteryBoltIcon({ className = 'w-14 h-12' }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="6" y="13" width="46" height="28" rx="4" stroke="currentColor" strokeWidth="2.3" />
      <path d="M52 21H57C58.1 21 59 21.9 59 23V31C59 32.1 58.1 33 57 33H52" stroke="currentColor" strokeWidth="2.3" />
      <path
        d="M31 19L23.5 28H29.5L27.5 36L35.5 26H29.5L31 19Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function FinancingCoinIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="2" />
      <path
        d="M20 11V29M24 15.5C24 13.8 22.2 12.8 20 12.8C17.8 12.8 16 13.8 16 15.5C16 17.4 18 18.2 20 18.8C22 19.4 24 20.3 24 22.3C24 24.2 22.2 25.3 20 25.3C17.6 25.3 15.8 24.1 15.8 22.3"
        stroke={ACCENT}
        strokeWidth="2"
      />
    </svg>
  );
}

export function InsuranceShieldIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M20 5L32 9.5V19.2C32 26.8 26.8 32.8 20 35C13.2 32.8 8 26.8 8 19.2V9.5L20 5Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M14.5 20.5L18.2 24.2L26 16.2" stroke={ACCENT} strokeWidth="2.2" />
    </svg>
  );
}

export function MonitoringPulseIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="5" y="7" width="30" height="21" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M14 33H26M20 28V33" stroke="currentColor" strokeWidth="2" />
      <path d="M9 18H14L17 13L21 23L24 18H31" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function ServiceToolsIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M29.5 7.5C27 7 24.3 7.8 22.5 9.6C21 11.1 20.3 13.3 20.7 15.4L9.2 26.9C8 28.1 8 30 9.2 31.2C10.4 32.4 12.3 32.4 13.5 31.2L25 19.7C27.1 20.1 29.3 19.4 30.8 17.9C32.6 16.1 33.4 13.4 32.9 10.9L28.8 15L25.4 11.6L29.5 7.5Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M10.5 10.5L17 17M23.5 23.5L30.5 30.5" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function ConsultationBubbleIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M20 7C12.3 7 6 12.4 6 19C6 22.1 7.4 25 9.8 27.1L8.5 33L14.8 30.4C16.4 30.8 18.2 31 20 31C27.7 31 34 25.6 34 19C34 12.4 27.7 7 20 7Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="14.5" cy="19" r="1.5" fill={ACCENT} />
      <circle cx="20" cy="19" r="1.5" fill={ACCENT} />
      <circle cx="25.5" cy="19" r="1.5" fill={ACCENT} />
    </svg>
  );
}

export function SystemDesignIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 9H25V31H8V9Z" stroke="currentColor" strokeWidth="2" />
      <path d="M12 15H21M12 20H18M12 25H17" stroke="currentColor" strokeWidth="1.9" />
      <path d="M23 27L32 14L35 16L26 29L22 30L23 27Z" stroke={ACCENT} strokeWidth="2" fill="#F7F4ED" />
    </svg>
  );
}

export function ExpertHardHatIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 25C8 17.8 13.4 12 20 12C26.6 12 32 17.8 32 25" stroke="currentColor" strokeWidth="2" />
      <path d="M5 25H35C35.8 25 36.5 25.7 36.5 26.5C36.5 27.3 35.8 28 35 28H5C4.2 28 3.5 27.3 3.5 26.5C3.5 25.7 4.2 25 5 25Z" stroke="currentColor" strokeWidth="2" />
      <path d="M17.5 12.2V20M22.5 12.2V20" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function ActivationPowerIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13.5 11.2C9.6 13.6 7 17.9 7 22.8C7 30 12.8 35.5 20 35.5C27.2 35.5 33 30 33 22.8C33 17.9 30.4 13.6 26.5 11.2" stroke="currentColor" strokeWidth="2" />
      <path d="M20 7V21" stroke={ACCENT} strokeWidth="2.3" />
    </svg>
  );
}

export function BillBoltIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 6H27V34L23.5 31.5L20 34L16.5 31.5L13 34L9 31.5V6Z" stroke="currentColor" strokeWidth="2" />
      <path d="M13 13H22M13 18H20M13 23H18" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M30 15L25 22H29.5L27.5 29L34 20.5H29.5L30 15Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function GridTowerBoltIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 5L12 35M20 5L28 35" stroke="currentColor" strokeWidth="2" />
      <path d="M9 13H31M11 21H29M13.5 29H26.5" stroke="currentColor" strokeWidth="1.9" />
      <path d="M15 21L25 13M25 21L15 13" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M30.5 20L26 26.5H30L28.5 33L34.5 25H30.5V20Z"
        fill={ACCENT}
        stroke={ACCENT}
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function PropertyChartIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 19L20 7L34 19" stroke="currentColor" strokeWidth="2" />
      <path d="M10 16V33H30V16" stroke="currentColor" strokeWidth="2" />
      <path d="M14.5 28V24M20 28V21M25.5 28V17.5" stroke={ACCENT} strokeWidth="2.4" />
    </svg>
  );
}

export function SustainabilityLeafIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M10 31C10 31 9 13 29 9C31 24 22 33 10 31Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M9 33C13 27 19 21 26 15" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function FactorySolarIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 34V18L16 23V18L26 23V12H34V34H6Z" stroke="currentColor" strokeWidth="2" />
      <path d="M11 28H15M19 28H23M28 20H31" stroke="currentColor" strokeWidth="1.9" />
      <path d="M27 7H33V12H27V7Z" stroke={ACCENT} fill={ACCENT} fillOpacity="0.18" strokeWidth="1.8" />
    </svg>
  );
}

export function RetailSolarIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16L10 9H30L33 16" stroke="currentColor" strokeWidth="2" />
      <path d="M8 16V33H32V16" stroke="currentColor" strokeWidth="2" />
      <path d="M16 33V23H24V33" stroke="currentColor" strokeWidth="1.9" />
      <path d="M7 16C7 18.2 8.8 20 11 20C13.2 20 15 18.2 15 16C15 18.2 17.2 20 20 20C22.8 20 25 18.2 25 16C25 18.2 26.8 20 29 20C31.2 20 33 18.2 33 16" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function OfficeBuildingIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="8" width="22" height="26" rx="1.5" stroke="currentColor" strokeWidth="2" />
      <path d="M14 14H17M23 14H26M14 20H17M23 20H26M17 34V27H23V34" stroke="currentColor" strokeWidth="1.9" />
      <path d="M13 8L16 4H24L27 8" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function HospitalityVillaIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 33H35M8 33V19L20 11L32 19V33" stroke="currentColor" strokeWidth="2" />
      <path d="M16 33V24H24V33" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="30" cy="10" r="3" stroke={ACCENT} fill={ACCENT} fillOpacity="0.2" strokeWidth="1.8" />
    </svg>
  );
}

export function RoiTrendIcon({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 33H33M7 7V33" stroke="currentColor" strokeWidth="2" />
      <path d="M11 26L18 19L23 23L31 12" stroke={ACCENT} strokeWidth="2.2" />
      <path d="M26 12H31V17" stroke={ACCENT} strokeWidth="2.2" />
    </svg>
  );
}

export function BankPartnerIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 15L20 7L34 15H6Z" stroke="currentColor" strokeWidth="2" />
      <path d="M10 15V29M16.7 15V29M23.3 15V29M30 15V29" stroke="currentColor" strokeWidth="2" />
      <path d="M5 33H35M7 29H33" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function ZeroDownIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="10" width="28" height="20" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M6 16H34" stroke="currentColor" strokeWidth="2" />
      <circle cx="26" cy="23.5" r="3" stroke={ACCENT} strokeWidth="2" />
      <path d="M11 23.5H17" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function SolarSunRayIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="20" cy="20" r="7" stroke={ACCENT} fill={ACCENT} fillOpacity="0.16" strokeWidth="2" />
      <path d="M20 5V9M20 31V35M5 20H9M31 20H35M9.4 9.4L12.2 12.2M27.8 27.8L30.6 30.6M30.6 9.4L27.8 12.2M12.2 27.8L9.4 30.6" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function CoinsStackIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="15.5" cy="13" rx="8.5" ry="3.5" stroke={ACCENT} fill={ACCENT} fillOpacity="0.16" strokeWidth="2" />
      <path d="M7 13V19C7 20.9 10.8 22.5 15.5 22.5C20.2 22.5 24 20.9 24 19V13" stroke="currentColor" strokeWidth="2" />
      <path d="M7 19V25C7 26.9 10.8 28.5 15.5 28.5C17.4 28.5 19.2 28.2 20.6 27.8" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="25.5" cy="22" rx="7.5" ry="3" stroke={ACCENT} fill={ACCENT} fillOpacity="0.16" strokeWidth="2" />
      <path d="M18 22V27.5C18 29.2 21.4 30.5 25.5 30.5C29.6 30.5 33 29.2 33 27.5V22" stroke="currentColor" strokeWidth="2" />
      <path d="M18 27.5V32.5C18 34.2 21.4 35.5 25.5 35.5C29.6 35.5 33 34.2 33 32.5V27.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function SwitchoverBoltIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M31.5 16.5C30 11 25 7 19.2 7C12.2 7 6.5 12.7 6.5 19.7C6.5 21.6 6.9 23.4 7.7 25" stroke="currentColor" strokeWidth="2" />
      <path d="M33.5 11.5L32 17L26.5 15.8" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 23.5C10 29 15 33 20.8 33C27.8 33 33.5 27.3 33.5 20.3C33.5 18.4 33.1 16.6 32.3 15" stroke="currentColor" strokeWidth="2" />
      <path d="M6.5 28.5L8 23L13.5 24.2" stroke="currentColor" strokeWidth="2" />
      <path d="M21 12.5L15.5 20.5H20L18.5 27.5L24.8 19H20.2L21 12.5Z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.5" />
    </svg>
  );
}

export function QuietSpeakerIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 16H12L21 9V31L12 24H6V16Z" stroke="currentColor" strokeWidth="2" />
      <path d="M26 15.5C27.6 17 28.5 18.4 28.5 20C28.5 21.6 27.6 23 26 24.5" stroke={ACCENT} strokeWidth="2.1" />
      <path d="M29.8 12.2C32.3 14.5 33.8 17.1 33.8 20C33.8 22.9 32.3 25.5 29.8 27.8" stroke={ACCENT} strokeWidth="2.1" />
    </svg>
  );
}

export function SmartMonitorLaptopIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="9" width="26" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M4 31H36L33.5 27H6.5L4 31Z" stroke="currentColor" strokeWidth="2" />
      <path d="M14 23V19M20 23V15M26 23V17" stroke={ACCENT} strokeWidth="2.5" />
    </svg>
  );
}

export function FuelGeneratorIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 56 56" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="16" width="40" height="26" rx="4" stroke="currentColor" strokeWidth="2.2" />
      <path d="M18 16V12C18 10.9 18.9 10 20 10H36C37.1 10 38 10.9 38 12V16" stroke="currentColor" strokeWidth="2.2" />
      <path d="M15 24H25M15 29H25M15 34H22" stroke="currentColor" strokeWidth="2" />
      <path d="M36 21L31 29H35.5L34 36L40.5 27.5H36V21Z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.6" />
      <circle cx="15" cy="45" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="41" cy="45" r="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function BatteryVerticalBoltIcon({ className = 'w-14 h-14' }: IconProps) {
  return (
    <svg viewBox="0 0 56 56" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="13" y="12" width="30" height="38" rx="4" stroke="currentColor" strokeWidth="2.2" />
      <path d="M22 12V8.5C22 7.7 22.7 7 23.5 7H32.5C33.3 7 34 7.7 34 8.5V12" stroke="currentColor" strokeWidth="2.2" />
      <path d="M29.5 19L22 31H28L26.5 42L35 29H29L29.5 19Z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}

export function GelBatteryIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="12" width="28" height="20" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M12 12V9H16V12M24 12V9H28V12" stroke="currentColor" strokeWidth="2" />
      <path d="M20 16.5C20 16.5 15.5 21.5 15.5 24.3C15.5 26.8 17.5 28.5 20 28.5C22.5 28.5 24.5 26.8 24.5 24.3C24.5 21.5 20 16.5 20 16.5Z" fill={ACCENT} fillOpacity="0.2" stroke={ACCENT} strokeWidth="2" />
    </svg>
  );
}

export function LithiumBatteryIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="12" width="28" height="20" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M12 12V9H16V12M24 12V9H28V12" stroke="currentColor" strokeWidth="2" />
      <path d="M21 15.5L16 22.5H20L18.8 28.5L24.5 21H20.4L21 15.5Z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}

export function ChecklistApproveIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="8" width="22" height="26" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M15 8V6.5C15 5.7 15.7 5 16.5 5H23.5C24.3 5 25 5.7 25 6.5V8" stroke="currentColor" strokeWidth="2" />
      <path d="M14 15H24M14 20H21M14 25H18" stroke="currentColor" strokeWidth="1.9" />
      <path d="M21.5 25.5L24.5 28.5L30.5 22" stroke={ACCENT} strokeWidth="2.3" />
    </svg>
  );
}

export function HomeSolarPanelIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 19L20 7L35 19" stroke="currentColor" strokeWidth="2" />
      <path d="M9 17V33H31V17" stroke="currentColor" strokeWidth="2" />
      <path d="M20.5 18L16.5 24.5H20L19 29.5L24 23H20.5V18Z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.5" />
    </svg>
  );
}

export function QualityRibbonIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="20" cy="16" r="9.5" stroke="currentColor" strokeWidth="2" />
      <path d="M14.5 24L12 35L20 31L28 35L25.5 24" stroke="currentColor" strokeWidth="2" />
      <path d="M20 11L21.5 14.2L25 14.7L22.5 17.1L23.1 20.5L20 18.8L16.9 20.5L17.5 17.1L15 14.7L18.5 14.2L20 11Z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.5" />
    </svg>
  );
}

export function LocalMapPinIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 31L12 22H28L34 31L25 33L15 30L6 31Z" stroke="currentColor" strokeWidth="2" />
      <path d="M20 26C20 26 26.5 19.4 26.5 14.5C26.5 10.9 23.6 8 20 8C16.4 8 13.5 10.9 13.5 14.5C13.5 19.4 20 26 20 26Z" stroke={ACCENT} fill={ACCENT} fillOpacity="0.14" strokeWidth="2" />
      <circle cx="20" cy="14.5" r="2.3" fill={ACCENT} />
    </svg>
  );
}

export function RapidHeadsetIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 22V19C9 12.9 13.9 8 20 8C26.1 8 31 12.9 31 19V22" stroke="currentColor" strokeWidth="2" />
      <rect x="6" y="19" width="4.5" height="9" rx="2" stroke={ACCENT} fill={ACCENT} fillOpacity="0.16" strokeWidth="2" />
      <rect x="29.5" y="19" width="4.5" height="9" rx="2" stroke={ACCENT} fill={ACCENT} fillOpacity="0.16" strokeWidth="2" />
      <path d="M31 28C31 31 28 33 23 33H20" stroke={ACCENT} strokeWidth="2" />
      <circle cx="19" cy="33" r="1.8" fill={ACCENT} />
    </svg>
  );
}

export function CertificateAwardIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 31H8V9H30V21" stroke="currentColor" strokeWidth="2" />
      <path d="M13 15H25M13 20H21M13 25H18" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="28" cy="25.5" r="4.5" stroke={ACCENT} fill={ACCENT} fillOpacity="0.16" strokeWidth="2" />
      <path d="M25.5 29.5L24.5 35L28 33.2L31.5 35L30.5 29.5" stroke={ACCENT} strokeWidth="1.9" />
    </svg>
  );
}

export function EndToEndCycleIcon({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M31 16C29.4 10.8 24.7 7 19 7C12.4 7 7 12.4 7 19C7 20.9 7.5 22.8 8.3 24.4" stroke="currentColor" strokeWidth="2" />
      <path d="M33 11L31.4 16.4L26 15.1" stroke="currentColor" strokeWidth="2" />
      <path d="M9 24C10.6 29.2 15.3 33 21 33C27.6 33 33 27.6 33 21C33 19.1 32.5 17.2 31.7 15.6" stroke="currentColor" strokeWidth="2" />
      <path d="M7 29L8.6 23.6L14 24.9" stroke="currentColor" strokeWidth="2" />
      <path d="M21 13L16 20.5H20L18.8 27L24.5 19H20.5L21 13Z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.5" />
    </svg>
  );
}

