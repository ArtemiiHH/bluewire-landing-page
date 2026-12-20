import { createContext, useContext, useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
export const Site = createContext(null);
export const ease = [0.22, 1, 0.36, 1];
export function useScene() {
  const { still } = useContext(Site);
  const ref = useRef(null);
  const active = useInView(ref);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return {
    ref,
    active: active && !still,
    y: still ? 0 : y,
    progress: scrollYProgress,
  };
}
export function Photo({ name, alt = "", ...props }) {
  const width = name === "cta" ? 1800 : 1024;
  return (
    <img
      alt={alt}
      src={"/images/" + name + ".webp"}
      srcSet={
        "/images/" +
        name +
        "-sm.webp 640w, /images/" +
        name +
        ".webp " +
        width +
        "w"
      }
      sizes={name === "cta" ? "100vw" : "(max-width:760px) 100vw, 55vw"}
      loading="lazy"
      {...props}
    />
  );
}
export function Reveal({ children, delay = 0 }) {
  const { still } = useContext(Site);
  const mask = useRef(null);
  const entered = useInView(mask, { once: true });
  return (
    <span ref={mask} className="mask">
      <motion.span
        initial={still ? false : { y: "108%" }}
        animate={{ y: still || entered ? "0%" : "108%" }}
        transition={{ duration: 0.72, ease, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}
export function ActionArrow() {
  return (
    <span className="action-arrow" aria-hidden="true">
      <ArrowUpRight />
    </span>
  );
}
export function Action({
  kind = "primary",
  children = "Get started",
  href,
  onClick,
  ...props
}) {
  const { open } = useContext(Site);
  const Tag = href ? "a" : "button";
  return (
    <Tag
      className={"action " + kind}
      href={href}
      onClick={onClick || (href ? undefined : () => open(children))}
      {...props}
    >
      {children}
      <ActionArrow />
    </Tag>
  );
}
