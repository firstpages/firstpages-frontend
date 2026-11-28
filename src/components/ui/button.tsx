import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { LoadingSpinner } from './loading-spinner'
import './button.css'

const buttonVariants = cva(
  "ui-button",
  {
    variants: {
      variant: {
        default: "primary",
        outline: "outline",
        secondary: "secondary",
        ghost: "ghost",
        destructive: "danger",
        link: "link",
      },
      size: {
        default: "button",
        xs: "button",
        sm: "button",
        lg: "button large",
        icon: "icon-button",
        "icon-xs": "icon-button",
        "icon-sm": "icon-button",
        "icon-lg": "icon-button",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  children,
  disabled,
  loadingLabel,
  'aria-busy': ariaBusy,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants> & { loadingLabel?: string }) {
  const loading = loadingLabel !== undefined
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
      data-loading={loading ? '' : undefined}
      disabled={loading || disabled}
      aria-busy={loading || ariaBusy}
    >
      {loading ? <><LoadingSpinner /><span>{loadingLabel} …</span></> : children}
    </ButtonPrimitive>
  )
}

export { Button }
