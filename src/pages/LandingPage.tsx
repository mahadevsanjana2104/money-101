import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  BookOpen,
  Calculator,
  Wallet,
  Target,
  Moon,
  Sun,
  Menu,
  X,
} from "lucide-react";

function LandingPage() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try { return localStorage.getItem("money101-theme") === "dark"; }
    catch { return false; }
  });
  const [menuOpen, setMenuOpen] = useState(false);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    try { localStorage.setItem("money101-theme", next ? "dark" : "light"); }
    catch { /* The current page still switches themes. */ }
  }

  useEffect(() => {
    const syncTheme = (event: StorageEvent) => {
      if (event.key === "money101-theme") setIsDarkMode(event.newValue === "dark");
    };
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  return (
    <div className="m101-landing" data-theme={isDarkMode ? "dark" : "light"}>
      <style>{`
        .m101-landing {
          --page: #faf7ef; --paper: #fffefa; --ink: #263528;
          --muted: #626e60; --line: #dedcd0; --accent: #315c43;
          --soft: #eaf3e9; --heavy: #263528; --button: #263528;
          --button-text: #fffefa; --hover: #3b5941;
          min-height: 100vh; background: var(--page); color: var(--ink);
          color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, sans-serif;
        }
        .m101-landing[data-theme="dark"] {
          --page: #17261f; --paper: #24382d; --ink: #f4f3e9;
          --muted: #c3cdbf; --line: #4b5f50; --accent: #add9b4;
          --soft: #324d3b; --heavy: #0e1c14; --button: #c6e9d5;
          --button-text: #20392d; --hover: #a8d9b9; color-scheme: dark;
        }
        .m101-landing *, .m101-landing *::before, .m101-landing *::after { box-sizing: border-box; }
        .m101-landing :is(a,button):focus-visible { outline: 3px solid #d99450; outline-offset: 4px; }
        .m101-landing a { text-decoration: none; }
        .m101-landing button { cursor: pointer; }
        .m101-shell { max-width: 1240px; padding: 0 30px; margin: 0 auto; }
        .m101-nav { border-bottom: 1px solid var(--line); background: var(--paper); }
        .m101-nav .m101-shell { min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
        .m101-brand { font-weight: 950; font-size: 26px; line-height: 1; letter-spacing: -1.8px; color: var(--accent); white-space: nowrap; }
        .m101-brand span { color: #de9256; }
        .m101-links { display: flex; align-items: center; gap: 27px; }
        .m101-links a { color: var(--muted); font-size: 14px; font-weight: 700; }
        .m101-links a:hover { color: var(--accent); text-decoration: underline; text-underline-offset: 5px; }
        .m101-nav-actions { display: flex; align-items: center; gap: 9px; }
        .m101-theme,.m101-menu { display: grid; place-items: center; width: 42px; height: 42px; border: 1px solid var(--line); background: var(--page); color: var(--ink); border-radius: 50%; }
        .m101-theme:hover,.m101-menu:hover { background: var(--soft); }
        .m101-menu { display: none; }
        .m101-primary,.m101-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-height: 48px; padding: 12px 18px; border-radius: 12px; font-size: 14px; font-weight: 850; transition: transform .18s, background .18s; }
        .m101-primary { background: var(--button); color: var(--button-text); border: 1.5px solid var(--button); box-shadow: 0 3px 0 var(--heavy); }
        .m101-primary:hover { background: var(--hover); transform: translateY(-2px); }
        .m101-secondary { background: var(--paper); color: var(--accent); border: 1px solid var(--line); }
        .m101-secondary:hover { border-color: var(--accent); background: var(--soft); }
        .m101-hero { display: grid; grid-template-columns: minmax(0,1.12fr) minmax(0,1fr); gap: 46px; align-items: center; padding: 65px 0 55px; }
        .m101-hero-copy h1 { font-size: clamp(47px, 6.4vw, 84px); letter-spacing: -.075em; line-height: .99; font-weight: 950; margin: 0; }
        .m101-hero-copy h1 em { display: block; font-family: Georgia, "Times New Roman", serif; font-weight: 700; letter-spacing: -.055em; color: var(--accent); }
        .m101-hero-copy p { font-size: 17px; line-height: 1.7; color: var(--muted); margin: 24px 0 26px; max-width: 470px; }
        .m101-hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .m101-hero-copy .m101-private { font-size: 12px; color: var(--muted); margin: 19px 0 0; line-height: 1.5; }
        .m101-hero-board { background: #e3f17e; border: 2px solid #263528; border-radius: 25px; min-height: 465px; position: relative; padding: 32px 27px 32px; color: #263528; overflow: hidden; box-shadow: 0 5px 0 #263528; display: flex; flex-direction: column; justify-content: flex-start; }
        .m101-notebook { position: relative; z-index: 2; width: 82%; max-width: 330px; background: #fffefa; border: 1.5px solid #263528; border-radius: 16px; padding: 23px 20px; box-shadow: 7px 7px 0 #263528; transform: rotate(-4deg); }
        .m101-notebook-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 850; color: #526456; }
        .m101-notebook-top span:last-child { border: 1px solid #d9d8cc; padding: 4px 6px; border-radius: 5px; }
        .m101-notebook h2 { margin: 13px 0 2px; font-size: 13px; font-weight: 750; }
        .m101-receipt-balance { font-size: 43px; line-height: 1.12; font-weight: 950; letter-spacing: -.065em; }
        .m101-receipt-bars { display: flex; gap: 4px; margin: 14px 0 12px; height: 10px; border-radius: 10px; overflow: hidden; }
        .m101-receipt-bars span:first-child { width: 83.75%; background: #91caa5; }
        .m101-receipt-bars span:last-child { flex: 1; background: #ffc19d; }
        .m101-receipt-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px dashed #dedcd0; padding: 11px 0 0; margin-top: 9px; font-size: 13px; font-weight: 750; }
        .m101-receipt-row span { display: flex; align-items: center; gap: 7px; color: #526456; font-size: 12px; }
        .m101-receipt-icon { width: 27px; height: 27px; padding: 4px; border-radius: 7px; color: #263528; }
        .m101-coin { position: absolute; z-index: 1; right: 18px; top: 21px; width: 112px; height: 112px; border-radius: 50%; background: #ffbd72; border: 3px solid #263528; box-shadow: 5px 5px 0 #263528, inset 0 0 0 7px #ffe3a3; display: grid; place-items: center; font: 800 79px/1 Georgia,serif; transform: rotate(14deg); }
        .m101-board-orbit { width: 220px; height: 220px; border: 2px dashed #879749; border-radius: 50%; position: absolute; top: -18px; right: -22px; opacity: .75; }
        .m101-goal-sticker { position: absolute; z-index: 3; right: 17px; bottom: 34px; width: 45%; max-width: 177px; background: #ded3fa; border: 2px solid #263528; border-radius: 13px; box-shadow: 4px 4px 0 #263528; padding: 15px 13px; transform: rotate(8deg); }
        .m101-goal-sticker span { display: flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 850; }
        .m101-goal-sticker strong { display: block; font-size: 26px; font-weight: 950; letter-spacing: -.04em; margin-top: 5px; line-height: 1.2; }
        .m101-goal-sticker p { font-size: 11px; line-height: 1.45; margin-top: 5px; }
        .m101-goal-track { height: 7px; border-radius: 10px; background: #f5effe; border: 1px solid #263528; overflow: hidden; margin-top: 9px; }
        .m101-goal-track i { display: block; width: 25%; height: 100%; background: #527952; border-right: 1px solid #263528; }
        .m101-board-caption { position: absolute; left: 22px; bottom: 9px; font-size: 10px; font-weight: 700; color: #455438; }
        .m101-board-star { position: absolute; right: 27px; top: 151px; font-size: 36px; }
        .m101-value-strip { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 19px 0; margin-bottom: 46px; color: var(--muted); font-size: 13px; font-weight: 650; }
        .m101-value-strip strong { font-weight: 850; color: var(--ink); }
        .m101-value-strip span { display: flex; align-items: center; gap: 8px; }
        .m101-value-strip i { font-style: normal; color: var(--accent); }
        .m101-section-heading { display: flex; align-items: end; justify-content: space-between; gap: 20px; margin-bottom: 21px; }
        .m101-section-heading h2 { font-size: clamp(29px, 4vw, 43px); font-weight: 950; line-height: 1.1; letter-spacing: -.055em; }
        .m101-section-heading p { font-size: 14px; line-height: 1.65; max-width: 300px; color: var(--muted); }
        .m101-features { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 13px; }
        .m101-feature { min-height: 246px; display: flex; flex-direction: column; align-items: flex-start; border: 1.5px solid #263528; color: #263528; border-radius: 19px; padding: 23px; box-shadow: 0 3px 0 #263528; }
        .m101-feature:nth-child(1) { background: #c6e9d5; }
        .m101-feature:nth-child(2) { background: #ffd4bc; }
        .m101-feature:nth-child(3) { background: #ded3fa; }
        .m101-feature-icon { width: 48px; height: 48px; border: 1px solid #263528; background: #fffefa; display: grid; place-items: center; border-radius: 12px; transform: rotate(-5deg); }
        .m101-feature h3 { font-size: 23px; line-height: 1.1; font-weight: 950; letter-spacing: -.04em; margin: 17px 0 10px; }
        .m101-feature p { font-size: 14px; color: #455447; line-height: 1.6; padding-bottom: 20px; }
        .m101-feature a,.m101-feature-status { margin-top: auto; font-size: 13px; font-weight: 850; display: flex; gap: 7px; align-items: center; color: #263528; }
        .m101-feature a:hover { text-decoration: underline; text-underline-offset: 4px; }
        .m101-feature-status { color: #594975; }
        .m101-how { margin: 69px 0 40px; }
        .m101-steps { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px; background: var(--paper); border: 1px solid var(--line); border-radius: 20px; padding: 24px; }
        .m101-step { padding: 6px 17px; }
        .m101-step+.m101-step { border-left: 1px dashed var(--line); }
        .m101-step span { color: var(--accent); font: 700 30px/1 Georgia,serif; }
        .m101-step h3 { font-size: 18px; line-height: 1.2; font-weight: 900; letter-spacing: -.025em; margin: 11px 0 7px; }
        .m101-step p { font-size: 14px; line-height: 1.65; color: var(--muted); }
        .m101-bottom { margin: 41px 0 54px; padding: 30px; display: flex; justify-content: space-between; align-items: center; gap: 24px; border: 2px solid #263528; border-radius: 20px; background: #f8e59a; color: #263528; box-shadow: 0 4px 0 #263528; }
        .m101-bottom h2 { font-size: clamp(24px,3.4vw,37px); font-weight: 950; line-height: 1.12; letter-spacing: -.045em; }
        .m101-bottom p { font-size: 14px; margin-top: 7px; color: #455447; }
        .m101-bottom .m101-primary { background: #263528; color: #fffefa; border-color: #263528; flex: 0 0 auto; }
        .m101-footer { border-top: 1px solid var(--line); padding: 26px 0 30px; color: var(--muted); display: flex; align-items: center; justify-content: space-between; gap: 18px; flex-wrap: wrap; font-size: 12px; }
        @media (max-width: 900px) {
          .m101-hero { gap: 28px; }
          .m101-hero-board { min-height: 430px; padding: 24px 20px; }
          .m101-notebook { width: 86%; padding: 18px 14px; }
          .m101-receipt-balance { font-size: 36px; }
          .m101-coin { width: 86px; height: 86px; font-size: 57px; right: 12px; top: 15px; }
          .m101-goal-sticker { right: 13px; bottom: 23px; }
          .m101-feature { padding: 18px; }
          .m101-feature h3 { font-size: 20px; }
        }
        @media (max-width: 720px) {
          .m101-shell { padding: 0 20px; }
          .m101-nav .m101-shell { min-height: 68px; gap: 12px; }
          .m101-links { display: none; }
          .m101-menu { display: grid; }
          .m101-mobile-links { display: flex; flex-direction: column; gap: 2px; padding: 0 20px 13px; background: var(--paper); }
          .m101-mobile-links a { padding: 11px; border-radius: 8px; color: var(--accent); font-weight: 750; font-size: 14px; }
          .m101-mobile-links a:hover { background: var(--soft); }
          .m101-hero { grid-template-columns: 1fr; padding: 36px 0; gap: 25px; }
          .m101-hero-copy h1 { font-size: clamp(43px,10vw,66px); }
          .m101-hero-copy p { font-size: 15px; margin: 17px 0 21px; }
          .m101-hero-board { min-height: 420px; max-width: 520px; width: 100%; margin: 0 auto; }
          .m101-value-strip { margin-bottom: 35px; }
          .m101-section-heading { flex-direction: column; align-items: start; gap: 7px; }
          .m101-features { grid-template-columns: 1fr; }
          .m101-feature { min-height: 0; padding: 20px; }
          .m101-how { margin: 46px 0 30px; }
          .m101-steps { grid-template-columns: 1fr; padding: 15px; gap: 10px; }
          .m101-step { padding: 13px 10px; }
          .m101-step+.m101-step { border-left: 0; border-top: 1px dashed var(--line); }
          .m101-bottom { flex-direction: column; align-items: flex-start; margin: 27px 0 35px; padding: 22px; }
        }
        @media (min-width: 721px) { .m101-mobile-links { display:none; } }
        @media (max-width: 390px) {
          .m101-shell { padding: 0 15px; }
          .m101-nav .m101-primary { padding: 9px 11px; min-height: 40px; gap: 5px; font-size: 12px; }
          .m101-theme,.m101-menu { width: 36px; height: 36px; }
          .m101-nav-actions { gap: 5px; }
          .m101-brand { font-size: 23px; }
          .m101-hero-board { min-height: 395px; padding: 24px 16px; }
          .m101-goal-sticker { padding: 9px; width: 43%; right: 12px; bottom: 29px; }
          .m101-goal-sticker strong { font-size: 20px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .m101-landing *,.m101-landing *::before,.m101-landing *::after { transition: none !important; scroll-behavior: auto !important; }
        }
      `}</style>

      <header className="m101-nav">
        <div className="m101-shell">
          <Link to="/" aria-label="Money 101 home" className="m101-brand">money<span>101.</span></Link>
          <nav className="m101-links" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <Link to="/learn">Learn</Link>
            <Link to="/money-lab">Money Lab</Link>
          </nav>
          <div className="m101-nav-actions">
            <button type="button" className="m101-theme" onClick={toggleTheme} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
              {isDarkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <Link to="/dashboard" className="m101-primary">My money <ArrowRight size={17} /></Link>
            <button className="m101-menu" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="m101-mobile-nav" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {menuOpen && <nav id="m101-mobile-nav" aria-label="Mobile navigation" className="m101-mobile-links">
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <Link to="/learn">Learn</Link>
          <Link to="/money-lab">Money Lab</Link>
        </nav>}
      </header>

      <main className="m101-shell">
        <section className="m101-hero">
          <div className="m101-hero-copy">
            <h1>Money is a life skill. <em>Not a mystery.</em></h1>
            <p>Keep track of your rupees, give your savings a purpose, and learn the money stuff nobody teaches you. All in one place, at your own pace.</p>
            <div className="m101-hero-actions">
              <Link to="/dashboard" className="m101-primary">Open my dashboard <ArrowRight size={19} /></Link>
              <Link to="/learn" className="m101-secondary"><BookOpen size={18} /> Explore Learn</Link>
            </div>
            <p className="m101-private">Your tracker and goals are saved in this browser.</p>
          </div>
          {/* A clearly labelled, static example of the real tracker — no fake live metrics. */}
          <div className="m101-hero-board" aria-label="Example of a monthly money tracker and savings goal">
            <div className="m101-board-orbit" aria-hidden="true" />
            <div className="m101-coin" aria-hidden="true">₹</div>
            <span className="m101-board-star" aria-hidden="true">✳</span>
            <div className="m101-notebook">
              <div className="m101-notebook-top"><span>✦ Money daybook</span><span>Example month</span></div>
              <h2>Left this month</h2>
              <div className="m101-receipt-balance">₹6,700</div>
              <div className="m101-receipt-bars" aria-hidden="true"><span/><span/></div>
              <div className="m101-receipt-row"><span><ArrowDownRight className="m101-receipt-icon" style={{background: "#c6e9d5"}}/> Money in</span><strong>₹8,000</strong></div>
              <div className="m101-receipt-row"><span><ArrowUpRight className="m101-receipt-icon" style={{background: "#ffd4bc"}}/> Money out</span><strong>₹1,300</strong></div>
            </div>
            <div className="m101-goal-sticker">
              <span><Target size={15} /> My savings goal</span>
              <strong>25%</strong>
              <div className="m101-goal-track"><i/></div>
              <p>₹5,000 of ₹20,000 saved</p>
            </div>
            <span className="m101-board-caption">Illustrative amounts, not your account.</span>
          </div>
        </section>

        <div className="m101-value-strip">
          <span><i aria-hidden="true">✿</i> <strong>Track spending</strong> without guessing.</span>
          <span><i aria-hidden="true">✦</i> <strong>Save with a goal.</strong></span>
          <span><i aria-hidden="true">◈</i> <strong>Learn at your pace.</strong></span>
        </div>

        <section id="features" aria-labelledby="m101-features-heading" className="scroll-mt-6">
          <div className="m101-section-heading"><h2 id="m101-features-heading">Make money make sense.</h2><p>Everything starts with understanding what's happening to your own money.</p></div>
          <div className="m101-features">
            <article className="m101-feature"><div className="m101-feature-icon"><Wallet size={26}/></div><h3>Know where it goes.</h3><p>Record income and expenses, set category budgets, and see your spending patterns.</p><Link to="/dashboard">Open tracker <ArrowRight size={18}/></Link></article>
            <article className="m101-feature"><div className="m101-feature-icon"><BookOpen size={26}/></div><h3>Money school, your way.</h3><p>Explore bite-sized concepts on budgeting, savings, interest, inflation and investing.</p><Link to="/learn">Explore learning paths <ArrowRight size={18}/></Link></article>
            <article className="m101-feature"><div className="m101-feature-icon"><Calculator size={26}/></div><h3>Try before you decide.</h3><p>Explore simple and compound interest with interactive, hypothetical numbers.</p><Link to="/money-lab">Explore Money Lab <ArrowRight size={18}/></Link></article>
          </div>
        </section>

        <section id="how-it-works" className="m101-how scroll-mt-6" aria-labelledby="m101-how-heading">
          <div className="m101-section-heading"><h2 id="m101-how-heading">Three small steps.</h2></div>
          <div className="m101-steps">
            <div className="m101-step"><span>01</span><h3>Write it down.</h3><p>Start with the money you receive and the things you spend it on.</p></div>
            <div className="m101-step"><span>02</span><h3>Give it a plan.</h3><p>Set your category budgets and choose a savings goal that matters to you.</p></div>
            <div className="m101-step"><span>03</span><h3>Get curious.</h3><p>Read a money concept, then connect it to your everyday choices.</p></div>
          </div>
        </section>

        <section id="get-started" className="m101-bottom">
          <div><h2>Your money. Your pace.</h2><p>Start with one transaction, one goal, or one money concept.</p></div>
          <Link to="/dashboard" className="m101-primary">Let's get started <ArrowRight size={19}/></Link>
        </section>
        <footer id="about" className="m101-footer">
          <Link to="/" className="m101-brand">money<span>101.</span></Link>
          <span>Financial education and personal money tracking.</span>
          <span>© {new Date().getFullYear()} Money 101</span>
        </footer>
      </main>
    </div>
  );
}

export default LandingPage;
