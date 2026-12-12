"use client"

import { CircleCheck, Info, Loader2, OctagonX, TriangleAlert } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

/**
 * Quick notices in the "Caderno" style: a card with an ink outline and a stamped
 * shadow. Colors come from the tokens, so they follow the theme and the high contrast
 * applied on <html> (no next-themes).
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-5 text-leaf" />,
        info: <Info className="size-5 text-pool" />,
        warning: <TriangleAlert className="size-5 text-orange" />,
        error: <OctagonX className="size-5 text-destructive" />,
        loading: <Loader2 className="size-5 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--card)",
          "--normal-text": "var(--card-foreground)",
          "--normal-border": "var(--ink)",
          "--border-radius": "var(--radius-xl)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast !border-2 !shadow-[4px_4px_0_0_var(--ink-shadow)] !font-sans",
          title: "!font-bold",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
