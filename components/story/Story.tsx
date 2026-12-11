"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Icon } from "../Icons";
import { chapters, clamp, phase, type Motion } from "./motion";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
class SafeScene extends Component<
  { onFailure: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const frames = ["بسته", "اجزای داخلی", "مونتاژ نهایی"];
const descriptions = [
  "کانکتور طلایی، برد M.2 را به سوکت سازگار متصل می‌کند.",
  "تراشه‌های NAND داده را نگه می‌دارند. کنترلر درخواست‌ها را هدایت می‌کند و پد حرارتی گرما را به هیت‌سینک می‌رساند.",
  "بعد از مونتاژ، رابط دستگاه و نوع کار تعیین می‌کنند کدام حافظه برای شما مناسب است.",
];
function Still({
  kind,
  priority = false,
}: {
  kind: string;
  priority?: boolean;
}) {
  return (
    <picture className="stillpicture">
      <source
        media="(max-width:650px) and (orientation:portrait)"
        srcSet={"/story/mobile-" + kind + ".webp"}
      />
      <Image
        src={"/story/" + kind + ".webp"}
        width={1200}
        height={520}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className="still"
        alt={
          "نمای آموزشی SSD " +
          (kind === "open" ? "با هیت‌سینک و پد جداشده" : "مونتاژشده")
        }
        unoptimized
      />
    </picture>
  );
}
export default function Story() {
  const section = useRef<HTMLElement>(null),
    stage = useRef<HTMLDivElement>(null),
    pins = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion>({
    p: 0,
    mode: "scroll-story",
    yaw: 0,
    pitch: 0,
    zoom: 1,
    returnAt: 0,
    visible: true,
  });
  const [policy, setPolicy] = useState<"pending" | "live" | "static">(
      "pending",
    ),
    [ready, setReady] = useState(false),
    [chapter, setChapter] = useState(0),
    [manual, setManual] = useState(false),
    [mode, setMode] = useState("scroll-story");
  const chapterNow = useRef(0),
    modeNow = useRef("scroll-story"),
    manualNow = useRef(false);
  const drag = useRef<{
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null>(null);
  const fail = useCallback(() => setPolicy("static"), []),
    show = useCallback(() => setReady(true), []);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function check() {
      if (media.matches) {
        setPolicy("static");
        return;
      }
      try {
        const test = document.createElement("canvas");
        const gl = test.getContext("webgl2");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        setPolicy(gl ? "live" : "static");
      } catch {
        setPolicy("static");
      }
    }
    check();
    media.addEventListener("change", check);
    return () => media.removeEventListener("change", check);
  }, []);
  useEffect(() => {
    if (policy === "static" || !section.current || !stage.current) return;
    const el = section.current,
      sticky = stage.current,
      s = motion.current;
    function update() {
      const rect = el.getBoundingClientRect();
      const offset = parseFloat(getComputedStyle(sticky).top) || 0;
      const p = clamp(
        (offset - rect.top) /
          Math.max(1, el.offsetHeight - sticky.offsetHeight),
      );
      const prev = s.mode;
      s.p = p;
      if (rect.bottom <= offset + 1) s.mode = "released";
      else if (
        p >= 0.89 ||
        ((prev === "assembled-interactive" || prev === "released") && p > 0.872)
      )
        s.mode = "assembled-interactive";
      else s.mode = "scroll-story";
      if (s.mode === "scroll-story" && prev !== "scroll-story")
        s.returnAt = 0.872;
      if (s.mode === "scroll-story" && s.returnAt && p <= s.returnAt - 0.14) {
        s.yaw = 0;
        s.pitch = 0;
        s.zoom = 1;
        s.returnAt = 0;
      }
      el.style.setProperty("--progress", String(p));
      el.style.setProperty("--sweep", p * 100 + "%");
      const nextChapter = phase(p),
        nextManual = s.mode === "assembled-interactive";
      if (chapterNow.current !== nextChapter) {
        chapterNow.current = nextChapter;
        setChapter(nextChapter);
      }
      if (modeNow.current !== s.mode) {
        modeNow.current = s.mode;
        setMode(s.mode);
      }
      if (manualNow.current !== nextManual) {
        manualNow.current = nextManual;
        setManual(nextManual);
      }
      s.visible = rect.bottom > offset && rect.top < innerHeight;
      s.draw?.();
    }
    const observer = new ResizeObserver(update);
    observer.observe(sticky);
    observer.observe(el);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("pageshow", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("pageshow", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [policy]);
  function reset() {
    Object.assign(motion.current, { yaw: 0, pitch: 0, zoom: 1 });
    motion.current.draw?.();
  }
  function zoom(delta: number) {
    motion.current.zoom = clamp(motion.current.zoom + delta, 0.85, 1.45);
    motion.current.draw?.();
  }
  if (policy === "static")
    return (
      <section className="staticstory">
        <a className="skip" href="#selection">
          عبور از معرفی
        </a>
        <div className="statichead">
          <p className="kicker">کالبدشکافی حافظه</p>
          <h1>
            {chapters[0][0]} <em>{chapters[0][1]}</em>
          </h1>
          <p>{chapters[0][2].replace("با اسکرول،", "اینجا")}</p>
        </div>
        <div className="stillgrid">
          {frames.map((t, i) => (
            <figure key={t}>
              <Still kind={["closed", "open", "final"][i]} priority={i === 0} />
              <figcaption>
                <h2>{t}</h2>
                {descriptions[i]}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    );
  return (
    <section
      ref={section}
      className="story"
      data-mode={mode}
      aria-label="کالبدشکافی تعاملی حافظه"
    >
      <a className="skip" href="#selection">
        عبور از معرفی
      </a>
      <div ref={stage} className="stage">
        <div className="blueprint" aria-hidden="true" />
        <div className="storycopy">
          <div className="kicker">
            <i />
            کالبدشکافی حافظه
            <i />
          </div>
          <div className="copydeck">
            {chapters.map((copy, index) => (
              <div
                key={copy[0]}
                className={"copyline" + (index === chapter ? " on" : "")}
              >
                <h1 aria-hidden={index !== chapter}>
                  {copy[0]} <em>{copy[1]}</em>
                </h1>
                <p aria-hidden={index !== chapter}>{copy[2]}</p>
              </div>
            ))}
          </div>
        </div>
        <div
          className={"modelspace" + (manual ? " manual" : "")}
          role={manual ? "group" : undefined}
          aria-label={
            manual
              ? "چرخش SSD با کلیدهای جهت، زوم و بازنشانی با Home"
              : undefined
          }
          tabIndex={manual ? 0 : undefined}
          onPointerDown={(e) => {
            if (!manual) return;
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              yaw: motion.current.yaw,
              pitch: motion.current.pitch,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag.current || !manual) return;
            const d = drag.current;
            motion.current.yaw = d.yaw - (e.clientX - d.x) * 0.012;
            if (e.pointerType !== "touch")
              motion.current.pitch = clamp(
                d.pitch + (e.clientY - d.y) * 0.007,
                -1.5,
                0.75,
              );
            motion.current.draw?.();
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onLostPointerCapture={() => (drag.current = null)}
          onKeyDown={(e) => {
            if (!manual) return;
            const s = motion.current;
            switch (e.key) {
              case "ArrowLeft":
                s.yaw -= 0.22;
                break;
              case "ArrowRight":
                s.yaw += 0.22;
                break;
              case "ArrowUp":
                s.pitch = clamp(s.pitch + 0.15, -1.5, 0.75);
                break;
              case "ArrowDown":
                s.pitch = clamp(s.pitch - 0.15, -1.5, 0.75);
                break;
              case "Home":
                reset();
                break;
              case "+":
                zoom(-0.1);
                break;
              case "-":
                zoom(0.1);
                break;
              default:
                return;
            }
            e.preventDefault();
            s.draw?.();
          }}
        >
          <div className={"poster" + (ready ? " hidden" : "")}>
            <Still kind="closed" priority />
          </div>
          {policy === "live" && (
            <div className={"webgl" + (ready ? " loaded" : "")}>
              <SafeScene onFailure={fail}>
                <Scene
                  motion={motion}
                  anchors={pins}
                  onReady={show}
                  onFailure={fail}
                />
              </SafeScene>
            </div>
          )}
          <div
            className={"pins" + (chapter === 1 || chapter === 2 ? " show" : "")}
            ref={pins}
            aria-hidden="true"
          >
            <span
              hidden={chapter !== 1}
              data-part="lid"
              data-x="-1.35"
              data-z="-.4"
              data-y=".74"
            >
              هیت‌سینک
            </span>
            <span
              hidden={chapter !== 1}
              data-part="pad"
              data-x="1.95"
              data-z=".5"
              data-y=".34"
            >
              پد حرارتی
            </span>
            <span
              hidden={chapter !== 2}
              data-x="-2.02"
              data-z=".15"
              data-y=".235"
            >
              کنترلر
            </span>
            <span
              hidden={chapter !== 2}
              data-x="1.43"
              data-z=".2"
              data-y=".235"
            >
              NAND
            </span>
            <span
              hidden={chapter !== 2}
              data-part="fins"
              data-x="-1.5"
              data-z="-.45"
              data-y="1"
            >
              فین‌های هیت‌سینک
            </span>
            <span
              hidden={chapter !== 2}
              data-part="screws"
              data-x="-3.08"
              data-z="-.7"
              data-y=".8"
            >
              پیچ‌ها
            </span>
            <span hidden={chapter !== 2} data-x="3.4" data-z=".8" data-y=".037">
              برد
            </span>
            <span
              hidden={chapter !== 2}
              data-x="-3.82"
              data-z="-.11"
              data-y=".05"
            >
              کانکتور
            </span>
          </div>
        </div>
        <div className="rail" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={i === chapter ? "active" : ""} />
          ))}
        </div>
        <div className="storyfoot">
          <div className="scrollhint">
            <Icon name="scroll" size={23} />
            <span>{manual ? "اسکرول برای مقایسه" : "اسکرول برای کشف"}</span>
          </div>
          {manual && (
            <div className="modeltools" aria-label="کنترل‌های مدل">
              <button onClick={() => zoom(-0.1)} aria-label="بزرگ‌نمایی">
                <Icon name="plus" />
              </button>
              <button onClick={() => zoom(0.1)} aria-label="کوچک‌نمایی">
                <Icon name="minus" />
              </button>
              <button onClick={reset} aria-label="بازنشانی نما">
                <Icon name="reset" />
              </button>
            </div>
          )}
          <div className="modelname" dir="ltr">
            <i /> M.2 2280 <span>/</span> NVMe SSD
          </div>
        </div>
        <div className="progressline" />
      </div>
    </section>
  );
}
