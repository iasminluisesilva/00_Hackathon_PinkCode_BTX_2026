"use client";

import { MotionConfig } from "motion/react";

// Animações do Motion: quem pede menos movimento no sistema vê só o estado final, sem a viagem.
// (As animações em CSS já respeitam isso no globals.css; o AutoAnimate respeita sozinho.)
export function Movimento({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
