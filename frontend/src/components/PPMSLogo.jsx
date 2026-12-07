/**
 * Custom geometric PPMS (Petrol Pump Management System) brand logo.
 * Supports `full` (emblem + PPMS wordmark) and `compact` (emblem-only) variants.
 */
const PPMSLogo = ({
  variant = 'full',
  size = 'md',
  surface = 'auto',
  showSubtitle = true,
  className = '',
}) => {
  const iconDim = size === 'lg' ? 48 : size === 'sm' ? 32 : 36;
  const wordmarkSize = size === 'lg' ? 22 : size === 'sm' ? 14 : 15;
  const subSize = size === 'lg' ? 11 : 9.5;

  const isDarkSurface = surface === 'dark';
  const titleColor = isDarkSurface ? '#F1F2EF' : 'var(--text-primary)';
  const subColor = isDarkSurface ? '#B8C0C2' : 'var(--text-muted)';
  const goldColor = isDarkSurface ? '#D6B442' : 'var(--accent-primary)';

  const emblem = (
    <svg
      width={iconDim}
      height={iconDim}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={variant === 'full' ? true : undefined}
      role={variant === 'compact' ? 'img' : undefined}
      aria-label={variant === 'compact' ? 'PPMS — Petrol Pump Management System' : undefined}
      style={{ flexShrink: 0, display: 'block' }}
    >
      {/* Graphite badge container */}
      <rect x="1" y="1" width="38" height="38" rx="9" fill="#252A2E" stroke="#3D4549" strokeWidth="1.5" />
      {/* Base plinth */}
      <rect x="8.5" y="29.5" width="16" height="2.5" rx="1.25" fill="#D6B442" />
      {/* Geometric pump body */}
      <path
        d="M10.5 29.5V12C10.5 10.62 11.62 9.5 13 9.5H20C21.38 9.5 22.5 10.62 22.5 12V29.5"
        stroke="#F1F2EF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Signal Gold meter display */}
      <rect x="13" y="12.5" width="7" height="5.5" rx="1.2" fill="#D6B442" />
      {/* Hose and nozzle */}
      <path
        d="M22.5 16H24.75C25.99 16 27 17.01 27 18.25V24.5C27 25.6 27.9 26.5 29 26.5C30.1 26.5 31 25.6 31 24.5V15.5L28 11.5"
        stroke="#D6B442"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Nozzle tip */}
      <circle cx="28" cy="11.5" r="1.5" fill="#E9C653" />
    </svg>
  );

  if (variant === 'compact') {
    return emblem;
  }

  return (
    <div
      className={className}
      role="img"
      aria-label="PPMS — Petrol Pump Management System"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'lg' ? 12 : 10,
        minWidth: 0,
      }}
    >
      {emblem}
      <div style={{ textAlign: 'left', minWidth: 0, lineHeight: 1.15 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            color: titleColor,
            fontSize: wordmarkSize,
            fontWeight: 800,
            letterSpacing: '0.07em',
          }}
        >
          <span>PPMS</span>
          <span
            aria-hidden="true"
            style={{
              width: size === 'lg' ? 6 : 5,
              height: size === 'lg' ? 6 : 5,
              borderRadius: '50%',
              backgroundColor: goldColor,
              display: 'inline-block',
            }}
          />
        </div>
        {showSubtitle && (
          <div
            style={{
              color: subColor,
              fontSize: subSize,
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginTop: 2,
              whiteSpace: 'nowrap',
            }}
          >
            Petrol Pump
          </div>
        )}
      </div>
    </div>
  );
};

export default PPMSLogo;
