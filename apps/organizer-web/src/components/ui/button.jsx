import { Slot } from 'radix-ui';
import { cva } from 'class-variance-authority';
const buttonVariants = cva('button', {
  variants: {
    variant: {
      default: 'button-primary',
      outline: 'button-outline',
      ghost: 'button-ghost',
      destructive: 'button-danger',
    },
    size: { default: '', icon: 'button-icon', small: 'button-small' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});
export function Button({
  className = '',
  variant,
  size,
  asChild = false,
  ...props
}) {
  const Component = asChild ? Slot.Root : 'button';
  return (
    <Component
      className={`${buttonVariants({ variant, size })} ${className}`}
      {...props}
    />
  );
}
