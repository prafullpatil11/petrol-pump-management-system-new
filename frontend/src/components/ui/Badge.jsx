const VARIANT_CLASSES = {
  primary: 'ui-badge-primary',
  success: 'ui-badge-success',
  warning: 'ui-badge-warning',
  danger: 'ui-badge-danger',
  neutral: 'ui-badge-neutral',
};

/**
 * Semantic status/category badge supporting light and dark themes.
 */
const Badge = ({ variant = 'neutral', className = '', children }) => {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;
  return (
    <span className={`ui-badge ${variantClass} ${className}`.trim()}>
      {children}
    </span>
  );
};

export default Badge;
