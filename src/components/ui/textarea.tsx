import * as React from "react"
import { cn } from "cn"
import './text-field.css'

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "text-area",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
