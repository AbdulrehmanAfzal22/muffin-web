import {useId} from 'react';
export default function FooterWaves(){
 const gradientId=`mellow-footer-rainbow-${useId().replace(/[^a-zA-Z0-9_-]/g,'')}`;
 return <div className="bella-footer-waves" aria-hidden="true"><svg viewBox="0 0 1440 100" preserveAspectRatio="none" focusable="false"><defs><linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#fce0ed"/><stop offset="20%" stopColor="#ffe4cf"/><stop offset="40%" stopColor="#fff1bc"/><stop offset="60%" stopColor="#daf4e9"/><stop offset="80%" stopColor="#e0f1ff"/><stop offset="100%" stopColor="#e9ddfb"/></linearGradient></defs><path className="bella-footer-waves__back" fill="#e9ddfb" d="M0 30C240 0 480 8 720 28S1200 62 1440 24V100H0Z"/><path className="bella-footer-waves__middle" fill="#daf4e9" d="M0 42C240 18 480 70 720 44S1200 8 1440 40V100H0Z"/><path className="bella-footer-waves__front" fill={`url(#${gradientId})`} d="M0 54C240 84 480 86 720 58S1200 12 1440 30V100H0Z"/></svg></div>;
}
