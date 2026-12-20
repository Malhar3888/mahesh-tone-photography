"use client";

import type { SyntheticEvent } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

interface ProtectedImageProps extends ImageProps {
  wrapperClassName?: string;
}

function preventMediaAction(e: SyntheticEvent) {
  e.preventDefault();
}

/**
 * Next.js Image wrapper that blocks context-menu saving, drag-and-drop,
 * and mobile long-press image callouts.
 */
export function ProtectedImage({
  wrapperClassName,
  className,
  alt,
  fill,
  ...props
}: ProtectedImageProps) {
  return (
    <div
      onContextMenu={preventMediaAction}
      onDragStart={preventMediaAction}
      className={cn(
        "protected-media relative select-none overflow-hidden",
        fill ? "h-full w-full" : "inline-block w-full",
        wrapperClassName
      )}
    >
      <Image
        {...props}
        alt={alt}
        fill={fill}
        draggable={false}
        onContextMenu={preventMediaAction}
        onDragStart={preventMediaAction}
        className={cn("pointer-events-none select-none", className)}
      />

      {/* Transparent hit-shield intercepts right-click and long-press without blocking clicks */}
      <div
        aria-hidden="true"
        onContextMenu={preventMediaAction}
        onDragStart={preventMediaAction}
        className="absolute inset-0 z-[1] select-none bg-transparent"
      />
    </div>
  );
}
