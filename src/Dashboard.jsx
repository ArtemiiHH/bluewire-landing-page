import { useContext, useEffect, useRef, useState } from "react";
import {
  motion,
  useTransform,
  useInView,
  animate,
  AnimatePresence,
} from "framer-motion";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Send,
  Users,
  Repeat2,
  Settings,
} from "lucide-react";
import { rows } from "./data";
import { Site, useScene, Reveal, Action, ease } from "./ui";
const tabs = [
  "Overview",
  "Transactions",
  "Payouts",
  "Customers",
  "Billing",
  "Settings",
];
const icons = [LayoutDashboard, ArrowLeftRight, Send, Users, Repeat2, Settings];
const metrics = ["Processed volume", "Transactions", "Approval rate"];
const totals = {
  7: [129840, 3109, 98.9],
  30: [482650, 12846, 98.6],
  90: [1320790, 35912, 97.8],
};
const changes = {
  7: ["16.4%", "8.2%", "1.1 pp"],
  30: ["24.8%", "12.6%", "2.4 pp"],
  90: ["28.2%", "18.4%", "3.2 pp"],
};
function Metric({ days, i }) {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true });
  const { still } = useContext(Site);
  const value = totals[days][i];
  useEffect(() => {
    const display = (n) =>
      (ref.current.textContent =
        i === 2
          ? n.toFixed(1) + "%"
          : (i ? "" : "$") + Math.round(n).toLocaleString("en-US"));
    if (still) {
      display(value);
      return;
    }
    if (visible) {
      const control = animate(0, value, {
        duration: 0.86,
        ease,
        onUpdate: display,
      });
      return () => control.stop();
    }
  }, [visible, days, i, still, value]);
  return (
    <div>
      <small>{metrics[i]}</small>
      <b ref={ref}>0</b>
      <em>+{changes[days][i]}</em>
    </div>
  );
}
function Chart({ days, choose }) {
  const [point, select] = useState(null);
  const { still } = useContext(Site);
  const series = Array.from(
    { length: days },
    (_, i) =>
      0.64 +
      (i / days) * 0.95 +
      0.21 * Math.sin(i * 1.35) +
      0.14 * Math.cos(i * 3.1) +
      0.14 * Math.cos(i * 0.52),
  );
  const sum = series.reduce((a, b) => a + b);
  const values = series.map((v) => Math.round((v * totals[days][0]) / sum));
  values[days - 1] += totals[days][0] - values.reduce((a, b) => a + b);
  const pos = (i) => (i / (days - 1)) * 100;
  const height = (i) => 100 - (values[i] / Math.max(...values)) * 94;
  const label = (i) =>
    new Date(2026, 5, 31 - days + i).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  const tip = (i) => label(i) + " · $" + values[i].toLocaleString("en-US");
  const path = Array.from({ length: 90 }, (_, j) => {
    const at = (j * (days - 1)) / 89,
      n = Math.floor(at),
      f = at - n;
    return (
      (j ? "L" : "M") +
      j * 10 +
      " " +
      (height(n) * (1 - f) + height(Math.min(days - 1, n + 1)) * f)
    );
  }).join(" ");
  return (
    <div className="chart">
      <div className="toolbar">
        <strong>Payment volume</strong>
        <div>
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              aria-pressed={days === d}
              onClick={() => {
                select(null);
                choose(d);
              }}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>
      <small>● &nbsp;Processed volume</small>
      <div
        className="plot"
        role="slider"
        aria-label="Daily processed volume"
        aria-valuemin={1}
        aria-valuemax={days}
        aria-valuenow={(point ?? days - 1) + 1}
        aria-valuetext={tip(point ?? days - 1)}
        tabIndex={0}
        onFocus={() => select((v) => v ?? days - 1)}
        onBlur={() => select(null)}
        onPointerLeave={(e) => {
          if (!e.currentTarget.matches(":focus-visible")) select(null);
        }}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          select(
            Math.max(
              0,
              Math.min(
                days - 1,
                Math.round(((e.clientX - b.left) / b.width) * (days - 1)),
              ),
            ),
          );
        }}
        onKeyDown={(e) => {
          if (
            [
              "ArrowLeft",
              "ArrowRight",
              "ArrowUp",
              "ArrowDown",
              "Home",
              "End",
            ].includes(e.key)
          ) {
            e.preventDefault();
            select((v) =>
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? days - 1
                  : Math.min(
                      days - 1,
                      Math.max(
                        0,
                        (v ?? days - 1) +
                          (["ArrowLeft", "ArrowDown"].includes(e.key) ? -1 : 1),
                      ),
                    ),
            );
          }
        }}
      >
        <svg viewBox="0 0 890 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="wash" x2="0" y2="1">
              <stop stopColor="#668eff" stopOpacity=".32" />
              <stop offset="1" stopColor="#668eff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            fill="url(#wash)"
            initial={false}
            animate={{ d: path + " L890 100 L0 100 Z" }}
          />
          <motion.path
            fill="none"
            stroke="#3263ef"
            vectorEffect="non-scaling-stroke"
            strokeWidth="2.5"
            initial={still ? false : { pathLength: 0, d: path }}
            animate={{ d: path }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, pathLength: { duration: 1.2 } }}
          />
        </svg>
        {point !== null && (
          <span
            className="dot"
            style={{ left: pos(point) + "%", top: height(point) + "%" }}
          >
            <span style={{ transform: "translateX(-" + pos(point) + "%)" }}>
              {tip(point)}
            </span>
          </span>
        )}
      </div>
      <div className="dates">
        {[0, 1, 2, 3].map((n) => (
          <span key={n}>{label(Math.round(((days - 1) * n) / 3))}</span>
        ))}
      </div>
    </div>
  );
}
function Records({ tab, hidden }) {
  const [filter, set] = useState("All statuses");
  const records = rows.filter((r) =>
    tab === 2
      ? r[0] === "Global payout"
      : tab === 4
        ? r[0] === "Subscription"
        : true,
  );
  return (
    <div className="records">
      <div className="toolbar">
        <strong>{tab ? tabs[tab] : "Recent transactions"}</strong>
        {records.length > 1 && (
          <select
            aria-label="Transaction status"
            value={filter}
            onChange={(e) => set(e.target.value)}
          >
            {["All statuses", "Settled", "Pending"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
      </div>
      <AnimatePresence>
        {records
          .filter((r) => filter === "All statuses" || r[3] === filter)
          .map(([name, id, amount, status]) => (
            <motion.div
              className="row"
              layout
              key={id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <span>{tab === 3 ? "Customer " + id.slice(-3) : name}</span>
              <small>{id}</small>
              <b>{hidden ? "••••" : amount}</b>
              <em className={status}>{status}</em>
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}
export default function Dashboard() {
  const { still } = useContext(Site);
  const [tab, set] = useState(0),
    [days, choose] = useState(30),
    [hidden, hide] = useState(false);
  const { ref, progress } = useScene();
  const scale = useTransform(progress, [0, 0.36], [0.9, 1]);
  const rotateX = useTransform(progress, [0, 0.36], [9, 0]);
  return (
    <section id="dashboard" className="space">
      <div className="wrap">
        <div className="heading">
          <h2>
            <Reveal>Your money. In focus.</Reveal>
          </h2>
          <p>
            Every transaction, every currency and every market. Understand your
            financial performance from a single dashboard.
          </p>
        </div>
        <div ref={ref} id="demo">
          <motion.div className="dash" style={still ? {} : { scale, rotateX }}>
            <aside>
              <div className="brand">
                bluewire<span>.</span>
              </div>
              {tabs.map((t, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={t}
                    aria-pressed={i === tab}
                    onClick={() => set(i)}
                  >
                    <Icon size={17} />
                    {t}
                  </button>
                );
              })}
            </aside>
            <div className="report">
              <div className="toolbar">
                <h3>{tabs[tab]}</h3>
                <span>Demo data</span>
                {!tab && <small>Last {days} days</small>}
              </div>
              <motion.div
                key={tab}
                initial={still ? false : { y: 22, scale: 0.96 }}
                whileInView={{ y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease }}
              >
                {!tab && (
                  <>
                    <div className="metrics">
                      {metrics.map((m, i) => (
                        <Metric key={m} days={days} i={i} />
                      ))}
                    </div>
                    <Chart days={days} choose={choose} />
                  </>
                )}
                {tab === 5 ? (
                  <label>
                    <input
                      type="checkbox"
                      checked={hidden}
                      onChange={(e) => hide(e.target.checked)}
                    />{" "}
                    Hide transaction amounts
                  </label>
                ) : (
                  <Records tab={tab} hidden={hidden} />
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
        <div className="features">
          {[
            "Real-time transaction monitoring",
            "Unified financial reporting",
            "Multi-currency management",
            "Actionable payment insights",
          ].map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
        <Action href="#demo" onClick={() => set(1)}>
          Explore the dashboard
        </Action>
      </div>
    </section>
  );
}
