import { buttonClass } from './buttonClass'

export function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />
}
