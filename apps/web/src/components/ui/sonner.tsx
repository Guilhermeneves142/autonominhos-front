"use client"

import { CircleCheck, Info, Loader2, OctagonX, TriangleAlert } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

/**
 * Avisos rápidos no padrão "Caderno": cartão com contorno em tinta e sombra
 * carimbada. As cores vêm dos tokens, então seguem o tema e o alto contraste
 * aplicados no <html> (sem next-themes).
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
