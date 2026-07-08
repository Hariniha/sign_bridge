import './icon-button.css'

export function IconButton({ children, variant = 'primary', type = 'button', ...props }) {
  const { className, ...restProps } = props

  return (
    <button className={`icon-button icon-button--${variant} ${className ?? ''}`.trim()} type={type} {...restProps}>
      {children}
    </button>
  )
}