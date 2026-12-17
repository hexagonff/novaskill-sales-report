const paths = {
  chevron: <path d="m6 9 6 6 6-6"/>,
  plus: <path d="M5 12h14M12 5v14"/>,
  minus: <path d="M5 12h14"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18"/></>,
  growth: <path d="m2 17 7-7 4.5 4.5L22 6m-7 0h7v7"/>,
  time: <><circle cx="12" cy="12" r="9.25"/><path d="M12 6.5V12l3.75 2.25"/></>,
  team: <><circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1m0-15.5a3.5 3.5 0 0 1 0 7m2 3a5 5 0 0 1 4 5.5"/></>,
  launch: <path d="M14 2 4.5 13.5h6L10 22l9.5-12h-6L14 2Z"/>,
  evening: <path d="M20.9 14.2A9.2 9.2 0 0 1 9.8 3.1a9.2 9.2 0 1 0 11.1 11.1Z"/>,
  message: <><path d="M20.5 11.3a8.6 8.6 0 0 1-8.8 8.6c-1.6 0-3-.3-4.3-1L3 20.5l1.5-4.4a8.5 8.5 0 0 1-1.4-4.8 8.7 8.7 0 0 1 17.4 0Z"/><path d="M8 11.5h.2m3.6 0h.2m3.6 0h.2"/></>,
}

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}
