import { useContext, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useScramble } from "use-scramble";
import { Menu, X } from "lucide-react";
import { Site, Reveal, Action, ease } from "./ui";

const phrase = "in motion.";

function ScrambledPhrase() {
  const { ref, replay } = useScramble({
    text: phrase,
    playOnMount: false,
    range: [97, 122],
    ignore: [" ", "."],
    speed: 0.4,
    scramble: 4,
    seed: 2,
    overdrive: false,
    onAnimationFrame(value) {
      const node = ref.current;
      if (!node) return;
      const scale =
        value === phrase
          ? 1
          : node.parentElement.offsetWidth / node.offsetWidth;
      node.style.transform = "scaleX(" + scale + ")";
    },
  });

  useEffect(() => {
    const timer = setInterval(replay, 4000);
    return () => clearInterval(timer);
  }, [replay]);

  return (
    <span className="scramble">
      <span className="scramble-original">{phrase}</span>
      <span ref={ref} className="scramble-letters" aria-hidden="true">
        {phrase}
      </span>
    </span>
  );
}

export default function Hero() {
  const { still } = useContext(Site);
  const [menu, setMenu] = useState(false);
  const trigger = useRef(null);
  const links = useRef(null);
  useEffect(() => {
    if (menu) links.current.querySelector("a").focus({ preventScroll: true });
  }, [menu]);
  const ref = useRef(null);
  const visible = useInView(ref);
  const active = visible && !still;
  const enter = (delay) => ({
    initial: still ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.66, delay, ease },
  });
  return (
    <section id="home" ref={ref} className={active ? "active" : ""}>
      <motion.div
        className="hero"
        initial={still ? false : { scale: 0.975 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.85, ease }}
      >
        <motion.header
          {...enter(0.05)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setMenu(false);
              trigger.current.focus();
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
          }}
        >
          <a href="#home" className="brand">
            bluewire<span>.</span>
          </a>
          <nav ref={links} id="links" className={menu ? "open" : ""}>
            {["Products", "Dashboard", "Developers"].map((n) => (
              <a
                key={n}
                href={"#" + n.toLowerCase()}
                onClick={() => setMenu(false)}
              >
                {n}
              </a>
            ))}
          </nav>
          <Action kind="outline" />
          <button
            ref={trigger}
            className="menu"
            aria-label="Toggle navigation"
            aria-controls="links"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </motion.header>
        <div className="intro">
          <div className="pitch">
            <h1>
              <Reveal>Money is always</Reveal>{" "}
              <Reveal delay={0.09}>
                <mark className="motion-highlight">
                  {active ? <ScrambledPhrase /> : phrase}
                </mark>
              </Reveal>
            </h1>
            <motion.p {...enter(0.22)}>
              Modern payment infrastructure to accept, manage and move money
              globally. One platform. Endless possibilities.
            </motion.p>
            <motion.div className="actions" {...enter(0.32)}>
              <Action />
              <a className="explore" href="#products">
                Explore products
              </a>
            </motion.div>
          </div>
          <div className="stage">
            <motion.div
              className="art"
              initial={still ? false : { opacity: 0, filter: "blur(16px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.15, ease }}
            >
              <img
                src="/images/handoff.jpg"
                width="1024"
                height="1024"
                fetchpriority="high"
                alt="Two hands exchanging a green payment card"
              />
              <div className="bloom" />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
