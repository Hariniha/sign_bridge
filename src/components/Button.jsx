import './button.css'

export function Button({ children, variant = 'primary', type = 'button', ...props }) {
  const { className, ...restProps } = props

  return (
    <button className={`button button--${variant} ${className ?? ''}`.trim()} type={type} {...restProps}>
      {children}
    </button>
  )
}