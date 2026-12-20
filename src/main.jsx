import { createRoot } from "react-dom/client";
import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { X, Copy, Check, Play, ArrowUpRight } from "lucide-react";
import { products, request, response, docs } from "./data";
import { Site, Photo, Reveal, Action, useScene, ease } from "./ui";
import Hero from "./Hero";
import Dashboard from "./Dashboard";
import "./styles.css";

function Products() {
  const { still, open } = useContext(Site);
  return (
    <section className="wrap space" id="products">
      <div className="heading">
        <h2>
          <Reveal>Everything you need to move money.</Reveal>
        </h2>
        <p>
          A unified payment infrastructure built for businesses without
          boundaries.
        </p>
      </div>
      <div className="tiles">
        {products.map(([id, title, desc], i) => (
          <button
            id={id}
            className="tile"
            key={id}
            onFocus={({ currentTarget }) => {
              if (currentTarget.matches(":focus-visible")) {
                currentTarget.scrollIntoView({
                  block: "nearest",
                  inline: "start",
                  behavior: "instant",
                });
              }
            }}
            onClick={() => open(id)}
          >
            <motion.div
              className="shot"
              initial={still ? false : { clipPath: "inset(0 0 100% 0)" }}
              whileInView={{ clipPath: "inset(0 0 0% 0)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.88, ease, delay: i * 0.08 }}
            >
              <Photo name={id} />
            </motion.div>
            <h3>{title}</h3>
            <p>{desc}</p>
            <span className="action">
              Explore {id}
              <ArrowUpRight size={18} />
            </span>
          </button>
        ))}
      </div>
      <Action kind="outline" onClick={() => open("Products")}>
        Explore our products
      </Action>
    </section>
  );
}

function Developers() {
  const { still, open } = useContext(Site);
  const { ref, active } = useScene();
  const [tab, setTab] = useState(0),
    [running, run] = useState(false),
    [copied, copy] = useState("");
  const code = tab ? response : request;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      run(false);
      setTab(1);
      copy("");
    }, 750);
    return () => clearTimeout(timer);
  }, [running]);
  useEffect(() => {
    const timer = setTimeout(() => copy(""), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  async function clipboard() {
    try {
      await navigator.clipboard.writeText(code);
      copy("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(ref.current.querySelector("pre"));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copy("Selected");
    }
  }
  return (
    <section
      ref={ref}
      id="developers"
      className={"space wrap " + (active ? "active" : "")}
    >
      <div className="heading">
        <h2>
          <Reveal>Built for those who build.</Reveal>
        </h2>
        <p>
          Powerful APIs, flexible SDKs and straightforward documentation.
          Integrate payments on your terms, without compromising your product.
        </p>
      </div>
      <div className="console">
        <div className="terminal">
          <Photo
            name="developers"
            alt="A vintage terminal in a dark blue room"
          />
        </div>
        <div className="editor">
          <div className="bar">
            {["JavaScript", "Response"].map((t, i) => (
              <button
                key={t}
                aria-pressed={i === tab}
                disabled={running}
                onClick={() => {
                  setTab(i);
                  copy("");
                }}
              >
                {t}
              </button>
            ))}
            <button aria-label="Copy code" onClick={clipboard}>
              {copied === "Copied" ? <Check size={16} /> : <Copy size={16} />}{" "}
              <span aria-live="polite">{copied || "Copy code"}</span>
            </button>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.pre
              key={tab}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
            >
              {code.split("\n").map((line, i) => (
                <motion.div
                  key={i}
                  initial={still ? false : { opacity: 0, x: 8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.055 }}
                >
                  {line
                    .split(/(".*?"|const|await|24900|create)/g)
                    .map((token, j) => (
                      <span
                        key={j}
                        className={
                          j % 2 ? (token.startsWith('"') ? "str" : "kw") : ""
                        }
                      >
                        {token}
                      </span>
                    ))}
                </motion.div>
              ))}
            </motion.pre>
          </AnimatePresence>
          <div className="run">
            <small role="status">
              {running
                ? "Running…"
                : tab
                  ? "Payment created"
                  : "Sandbox environment"}
            </small>
            <button
              className="action primary"
              disabled={running}
              onClick={() => {
                setTab(0);
                run(true);
                copy("");
              }}
            >
              <Play size={15} />
              Run example
            </button>
          </div>
        </div>
      </div>
      <div className="features">
        <span>Developer-first APIs</span>
        <span>Real-time webhooks</span>
        <span>Flexible integrations</span>
      </div>
      <div className="actions">
        <Action>Read documentation</Action>
        <button className="explore" onClick={() => open("View API reference")}>
          View API reference
        </button>
      </div>
    </section>
  );
}
function FinalCTA() {
  const { ref, y, active } = useScene();
  return (
    <section ref={ref} className="cta-frame">
      <div className={"end " + (active ? "active" : "")}>
        <motion.div style={{ y }}>
          <Photo name="cta" />
        </motion.div>
        <h2>
          <Reveal>Let's move money.</Reveal>
        </h2>
        <p>Wherever your business is going, we'll help you get there.</p>
        <Action />
      </div>
    </section>
  );
}
function useFooterLift(still) {
  const y = useSpring(0, { stiffness: 340, damping: 27 });
  useEffect(() => {
    if (still) {
      y.jump(0);
      return;
    }
    let distance = 0;
    let timer;
    let touchY;
    function release() {
      clearTimeout(timer);
      distance = 0;
      y.set(0);
    }
    function pull(delta) {
      const remaining =
        document.documentElement.scrollHeight -
        window.innerHeight -
        window.scrollY;
      if (
        remaining > 1 ||
        delta <= 0 ||
        document.querySelector("dialog[open]")
      ) {
        if (distance) release();
        return;
      }
      const limit = window.innerWidth <= 760 ? 46 : 76;
      distance = Math.min(distance + delta, 500);
      y.set(-limit * (1 - Math.exp(-distance / 115)));
      clearTimeout(timer);
      timer = setTimeout(release, 125);
    }
    function wheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY))
        return;
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? window.innerHeight
            : 1;
      pull(event.deltaY * unit);
    }
    function touch(event) {
      const next =
        event.touches.length === 1 ? event.touches[0].clientY : undefined;
      if (event.type === "touchmove" && touchY != null && next != null) {
        pull((touchY - next) * 1.8);
      }
      touchY = next;
    }
    const handlers = {
      wheel,
      touchstart: touch,
      touchmove: touch,
      touchend: release,
      touchcancel: release,
    };
    for (const [type, handler] of Object.entries(handlers)) {
      window.addEventListener(type, handler, { passive: true });
    }
    return () => {
      clearTimeout(timer);
      for (const [type, handler] of Object.entries(handlers)) {
        window.removeEventListener(type, handler);
      }
    };
  }, [still, y]);
  return y;
}

function Footer() {
  const { open, still } = useContext(Site);
  const y = useFooterLift(still);
  const cols = {
    Products: products.map(([id, title]) => [title, id]),
    Developers: [
      ["Documentation", "Read documentation"],
      ["API reference", "View API reference"],
      ["Changelog"],
      ["System status"],
    ],
    Company: [["About"], ["Contact", "Get started"]],
  };
  return (
    <footer>
      <motion.div className="footer-surface" style={{ y }}>
        <div className="wrap">
          <div className="columns">
            <h3>The current beneath commerce.</h3>
            {Object.entries(cols).map(([title, links]) => (
              <div key={title}>
                <strong>{title}</strong>
                {links.map(([label, key]) => (
                  <button key={label} onClick={() => open(key || label)}>
                    {label}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="legal">
            <span>© 2026 Bluewire</span>
            <span>Concept by DesignMaxxing Studio</span>
          </div>
          <a
            className="giant"
            href="#home"
            aria-label="Bluewire home"
            onPointerMove={(e) => {
              if (!still)
                e.currentTarget.style.setProperty(
                  "--x",
                  e.clientX -
                    e.currentTarget.getBoundingClientRect().left +
                    "px",
                );
            }}
          >
            <Reveal>bluewire.</Reveal>
          </a>
        </div>
      </motion.div>
    </footer>
  );
}

function Dialog({ name }) {
  const ref = useRef(null);
  const { open } = useContext(Site);
  const destination = useRef(null);
  const close = (e) => {
    if (e?.currentTarget?.hash) {
      e.preventDefault();
      destination.current = e.currentTarget.hash;
    }
    open("");
  };
  useLayoutEffect(() => {
    const el = ref.current;
    const trigger = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      if (destination.current) {
        const hash = destination.current;
        requestAnimationFrame(() => {
          history.pushState(null, "", hash);
          const target = document.querySelector(hash);
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
          target.scrollIntoView();
        });
      } else trigger?.focus({ preventScroll: true });
    };
  }, []);
  const product = products.find(([id]) => name === id);
  const [title, desc] = product ? product.slice(1) : docs[name] || [name];
  return (
    <motion.dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.22 }}
    >
      <div className="dialogBody">
        <button className="close" aria-label="Close dialog" onClick={close}>
          <X />
        </button>
        <h3 id="modal-title">{title}</h3>
        {desc && <p>{desc}</p>}
        {product && (
          <ul>
            {product[4].map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
        {name === "Products" ? (
          products.map(([id, title]) => (
            <Action key={id} onClick={() => open(id)}>
              {title}
            </Action>
          ))
        ) : (
          <>
            {!["Read documentation", "View API reference"].includes(name) && (
              <Action href="#dashboard" onClick={close}>
                Explore the dashboard
              </Action>
            )}
            <Action href="#developers" onClick={close}>
              Try the API sandbox
            </Action>
          </>
        )}
      </div>
    </motion.dialog>
  );
}
function App() {
  const reduced = useReducedMotion();
  const [paused, pause] = useState(false),
    [modal, open] = useState("");
  const still = paused || reduced;
  return (
    <Site.Provider
      value={{ still, reduced, toggle: () => pause(!paused), open }}
    >
      <MotionConfig
        reducedMotion={still ? "always" : "never"}
        transition={still ? { duration: 0 } : undefined}
      >
        <main className={still ? "still" : ""}>
          <Hero />
          <Products />
          <Dashboard />
          <Developers />
          <FinalCTA />
        </main>
        <Footer />
        <AnimatePresence mode="wait">
          {modal && <Dialog name={modal} key={modal} />}
        </AnimatePresence>
      </MotionConfig>
    </Site.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
