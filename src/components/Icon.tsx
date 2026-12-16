// Small original line icons, inline so they cost no extra requests.
const paths: Record<string, React.ReactNode> = {
  users: (<><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.4 2.7-6 6-6s6 2.6 6 6" /><circle cx="17.2" cy="9" r="2.4" /><path d="M16.5 14.2c2.9.3 4.5 2.4 4.5 5.8" /></>),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" /></>),
  heart: <path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3z" />,
  spark: <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z" />,
  userplus: (<><circle cx="9.5" cy="8" r="3.4" /><path d="M3 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6" /><path d="M19 8v6M16 11h6" /></>),
  calendar: (<><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>),
  pin: (<><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  phone: <path d="M5 4h4l1.6 4.2-2.2 1.4a11 11 0 0 0 6 6l1.4-2.2L20 15v4a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" />,
  mail: (<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3.5 7.5l8.5 6 8.5-6" /></>),
  edit: <path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19zM14 7l3 3" />,
  quote: <path d="M10 6H5.5A1.5 1.5 0 0 0 4 7.5V12a1.5 1.5 0 0 0 1.5 1.5H8c0 2-1 3.2-3 3.8M20 6h-4.5A1.5 1.5 0 0 0 14 7.5V12a1.5 1.5 0 0 0 1.5 1.5H18c0 2-1 3.2-3 3.8" />,
  camera: (<><path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13" r="3.6" /></>),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  whatsapp: (<><path d="M4 20l1.2-4.1A8 8 0 1 1 8.2 19z" /><path d="M9.2 8.8c.2 2.6 2.4 4.9 5.2 5.5l1.2-1.4-2-1-.9.8a4 4 0 0 1-1.9-1.9l.8-.9-1-2z" /></>),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

export default function Icon({ name, className = "h-6 w-6" }: { name: keyof typeof paths | string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths[name] ?? paths.spark}
    </svg>
  );
}
