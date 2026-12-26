export function Icon({ children, className = "", viewBox = "0 0 24 24" }) {
  return (
    <svg
      aria-hidden="true"
      className={["site-icon", className].filter(Boolean).join(" ")}
      viewBox={viewBox}
    >
      {children}
    </svg>
  );
}

export function IconWriting() {
  return (
    <Icon viewBox="0 0 20 20">
      <rect x="4" y="3" width="12" height="14" rx="1.5" />
      <path d="M7 7h6M7 10h6M7 13h3.5" />
    </Icon>
  );
}

export function IconProjects() {
  return (
    <Icon viewBox="0 0 20 20">
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h3l1.75 2h6.25A1.5 1.5 0 0 1 17 8.5v5A1.5 1.5 0 0 1 15.5 15h-11A1.5 1.5 0 0 1 3 13.5Z" />
    </Icon>
  );
}

export function IconAssistant() {
  return (
    <Icon>
      <path d="M10 5c.7 3.5 2 4.8 5.5 5.5C12 11.2 10.7 12.5 10 16c-.7-3.5-2-4.8-5.5-5.5C8 9.8 9.3 8.5 10 5Z" />
      <path d="M17.5 14c.35 1.75 1 2.4 2.75 2.75-1.75.35-2.4 1-2.75 2.75-.35-1.75-1-2.4-2.75-2.75 1.75-.35 2.4-1 2.75-2.75Z" />
    </Icon>
  );
}

export function IconArrow() {
  return (
    <Icon viewBox="0 0 16 16">
      <path d="M4 12 12 4M6 4h6v6" />
    </Icon>
  );
}

export function IconClose() {
  return (
    <Icon viewBox="0 0 20 20">
      <path d="m5 5 10 10M15 5 5 15" />
    </Icon>
  );
}

export function IconLight() {
  return (
    <Icon viewBox="0 0 18 18">
      <circle cx="9" cy="9" r="3" />
      <path d="M9 1.75v1.5M9 14.75v1.5M16.25 9h-1.5M3.25 9h-1.5M14.13 3.87l-1.06 1.06M4.93 13.07l-1.06 1.06M14.13 14.13l-1.06-1.06M4.93 4.93 3.87 3.87" />
    </Icon>
  );
}

export function IconDark() {
  return (
    <Icon viewBox="0 0 18 18">
      <path d="M15 10.64A6.25 6.25 0 1 1 7.36 3a5 5 0 0 0 7.64 7.64Z" />
    </Icon>
  );
}

export function IconSystem() {
  return (
    <Icon viewBox="0 0 18 18">
      <rect x="2.5" y="3.5" width="13" height="8.5" rx="1.25" />
      <path d="M6.5 15h5M9 12v3" />
    </Icon>
  );
}

export function IconSend() {
  return (
    <Icon>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Icon>
  );
}

export function IconStop({ className }) {
  return (
    <Icon className={className}>
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </Icon>
  );
}

export function IconVoice() {
  return (
    <Icon>
      <path d="M4 10.5v3M8 7.5v9M12 4.5v15M16 7.5v9M20 10.5v3" />
    </Icon>
  );
}

export function IconMicrophone({ className }) {
  return (
    <Icon className={className}>
      <rect x="8.5" y="3" width="7" height="11.5" rx="3.5" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </Icon>
  );
}

export function IconCopy() {
  return (
    <Icon>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </Icon>
  );
}

export function IconCheck() {
  return (
    <Icon viewBox="0 0 20 20">
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </Icon>
  );
}

export function IconRetry() {
  return (
    <Icon>
      <path d="M19 12a7 7 0 1 1-2.05-4.95L19 9" />
      <path d="M19 4.5V9h-4.5" />
    </Icon>
  );
}
