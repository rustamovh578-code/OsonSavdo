import './Button.css';

export default function Button({
    children, variant = 'primary', size = 'md', icon: Icon,
    loading = false, disabled = false, fullWidth = false,
    className = '', type = 'button', ...props
}) {
    return (
        <button
            type={type}
            className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full' : ''} ${className}`}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? (
                <span className="btn-spinner" />
            ) : Icon ? (
                <Icon size={size === 'sm' ? 16 : size === 'lg' ? 22 : 18} />
            ) : null}
            {children && <span>{children}</span>}
        </button>
    );
}
