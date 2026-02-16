import React from 'react'

// Very small icon set based on weathercode groups
export default function Icon({ code, size = 40 }) {
  // group codes roughly
  if (code === 0) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="5" fill="#FFD24C" />
      </svg>
    )
  }
  if ([1,2,3].includes(code)) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 15a6 6 0 0 1 6-6h1" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M7 19h10a4 4 0 0 0 0-8H16" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )
  }
  if ([45,48].includes(code)) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 12h18" stroke="#777" strokeWidth="2" strokeLinecap="round" />
        <path d="M3 16h18" stroke="#777" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }
  if ([61,63,65,80,81,82].includes(code)) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 13l-4 6-4-6" stroke="#3aa0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M20 15a4 4 0 0 0-4-6H9a4 4 0 0 0-1 7" stroke="#3aa0ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )
  }
  // fallback
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="8" stroke="#ccc" strokeWidth="2" />
    </svg>
  )
}
