import { useContext, useEffect, useRef, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { ArrowDown, Menu, X, Pause, Play } from "lucide-react";
import { Site, Photo, Reveal, Action, useScene, ease } from "./ui";
import { products } from "./data";
export default function Hero() {
  const { still, toggle, reduced } = useContext(Site);
  const [menu, setMenu] = useState(false);
  const trigger = useRef(null);
  const links = useRef(null);
  useEffect(() => {
    if (menu) links.current.querySelector("a").focus({ preventScroll: true });
  }, [menu]);
  const { ref, active, progress } = useScene();
  const scale = useTransform(progress, [0.5, 1], [1, 0.83]);
  const x = useSpring(0, { stiffness: 65, damping: 20 });
  const y = useSpring(0, { stiffness: 65, damping: 20 });
  const rotateY = useTransform(x, [-22, 22], [-5, 5]);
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
                in motion<span>.</span>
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
          <div
            className="stage"
            onPointerMove={(e) => {
              if (!active || e.pointerType !== "mouse") return;
              const b = e.currentTarget.getBoundingClientRect();
              x.set(((e.clientX - b.left) / b.width - 0.5) * 44);
              y.set(((e.clientY - b.top) / b.height - 0.5) * 36);
            }}
            onPointerLeave={() => {
              x.set(0);
              y.set(0);
            }}
          >
            <motion.div
              className="art"
              style={still ? {} : { x, y, rotateY, scale }}
              initial={still ? false : { opacity: 0, filter: "blur(16px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.15, ease }}
            >
              <Photo
                name="hero"
                alt="Two suspended payment forms illuminated in cobalt blue"
              />
              <div className="bloom" />
            </motion.div>
          </div>
        </div>
        <motion.div className="base" {...enter(0.42)}>
          <div className="capabilities">
            {products.slice(0, 3).map(([id, title, , Icon]) => (
              <a key={id} href={"#" + id}>
                <Icon size={20} />
                {title}
              </a>
            ))}
          </div>
          <div className="controls">
            {!reduced && (
              <button
                title={still ? "Resume motion" : "Pause motion"}
                aria-label={still ? "Resume motion" : "Pause motion"}
                onClick={toggle}
              >
                {still ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <a
              className="down"
              href="#products"
              aria-label="Scroll to products"
            >
              <ArrowDown size={22} />
            </a>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
