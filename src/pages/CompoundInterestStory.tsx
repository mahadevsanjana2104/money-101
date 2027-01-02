import { useState, type CSSProperties } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";

// A small, self-contained story prototype: no remote assets or animation packages.
// Every value is hypothetical and uses a fixed 10% annual rate, before fees/taxes.
const SEED = 1000;
const RATE = 0.1;
const rupees = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2,
  minimumFractionDigits: 0,
}).format(value);
const compound = (years: number, periods = 1) =>
  SEED * Math.pow(1 + RATE / periods, periods * years);

type StoryProps = { scene: number };
type PlantProps = { growth: number; coins: number };

function Nimbus({ children }: { children: React.ReactNode }) {
  return (
    <div className="ci-nimbus-note">
      <span className="ci-nimbus" aria-hidden="true">
        <span className="ci-nimbus-body" />
        <span className="ci-nimbus-eyes" />
        <span className="ci-nimbus-smile" />
        <span className="ci-nimbus-cheeks" />
      </span>
      <p><strong>Nimbus</strong><span>{children}</span></p>
    </div>
  );
}

function Plant({ growth, coins }: PlantProps) {
  return (
    <div className="ci-garden" aria-hidden="true">
      <span className="ci-sun" />
      <span className="ci-sky-puff ci-sky-puff-a" />
      <span className="ci-sky-puff ci-sky-puff-b" />
      <span className="ci-hill ci-hill-a" />
      <span className="ci-hill ci-hill-b" />
      <span className="ci-pot-shadow" />
      <div className="ci-tree" style={{ "--ci-growth": growth } as CSSProperties}>
        <span className="ci-trunk" />
        <span className="ci-branch ci-branch-left" />
        <span className="ci-branch ci-branch-right" />
        <span className="ci-leaves ci-leaves-one" />
        <span className="ci-leaves ci-leaves-two" />
        <span className="ci-leaves ci-leaves-three" />
        <span className="ci-leaves ci-leaves-four" />
        <span className="ci-leaves ci-leaves-five" />
        <span className="ci-leaf-stitch ci-stitch-one" />
        <span className="ci-leaf-stitch ci-stitch-two" />
        {Array.from({ length: Math.min(7, coins) }, (_, i) => (
          <span key={i} className={`ci-coin ci-coin-${i}`} style={{ "--ci-delay": `${i * 55}ms` } as CSSProperties}>₹</span>
        ))}
      </div>
      <div className="ci-pot"><span>₹</span></div>
      <span className="ci-ground-detail ci-detail-a" />
      <span className="ci-ground-detail ci-detail-b" />
      <span className="ci-ground-detail ci-detail-c" />
    </div>
  );
}

function SeedScene() {
  const [year, setYear] = useState(0);
  const [furthestYear, setFurthestYear] = useState(0);
  function visitYear(next: number) { setYear(next); setFurthestYear(previous => Math.max(previous, next)); }
  function reset() { setYear(0); setFurthestYear(0); }
  const previous = year === 0 ? SEED : compound(year - 1);
  const earned = year === 0 ? 0 : previous * RATE;
  const balance = year === 0 ? SEED : previous + earned;
  const captions = [
    "You plant ₹1,000 in an imaginary account. What happens when you leave the interest in?",
    "Your first ₹100 of interest joins the original ₹1,000. Next year, both can earn interest.",
    "Look! Year two earns ₹110, not ₹100. Even last year’s interest earned interest.",
  ];
  return (
    <div className="ci-story">
      <div className="ci-scene-top">
        <span className="ci-chapter">01 / Plant a money seed</span>
        <span className="ci-rate">10% per year · annual</span>
      </div>
      <Nimbus>{captions[year]}</Nimbus>
      <div className="ci-stage">
        <Plant growth={[0.35, 0.73, 1][year]} coins={[1, 3, 5][year]} />
        <div className="ci-stage-caption">
          <span className="ci-stage-year">{year === 0 ? "The starting seed" : `After year ${year}`}</span>
          <span className="ci-big-money" key={year} data-testid="seed-balance">{rupees(balance)}</span>
          {year > 0 && <span className="ci-new-money" key={`earned-${year}`}>+ {rupees(earned)} this year</span>}
          {year === 0 && <span className="ci-new-money">Original amount</span>}
        </div>
      </div>
      <div className="ci-timeline" aria-label="Story years">
        {[0, 1, 2].map(n => (
          <button key={n} type="button" onClick={() => visitYear(n)} aria-pressed={year === n} className={year === n ? "ci-year-active" : ""}>
            <span>{n === 0 ? "Start" : `Year ${n}`}</span><strong>{n <= furthestYear ? rupees(compound(n)) : "Explore"}</strong>
          </button>
        ))}
      </div>
      <div className="ci-equation" aria-live="polite" aria-atomic="true">
        {year === 0 ? <p>Start with <strong>₹1,000</strong>. Move forward one year to see what grows.</p> :
          <><span><small>Balance at start of year</small><strong>{rupees(previous)}</strong></span><span className="ci-operator">+</span><span><small>This year's interest</small><strong>{rupees(earned)}</strong></span><span className="ci-operator">=</span><span><small>New balance</small><strong>{rupees(balance)}</strong></span></>}
      </div>
      <div className="ci-actions">
        <button className="ci-reset" type="button" onClick={reset} disabled={year === 0 && furthestYear === 0}><RotateCcw size={16} /> Reset</button>
        <button className="ci-primary" type="button" onClick={() => year === 2 ? reset() : visitYear(year + 1)}>
          {year === 2 ? "Replay growth" : "Grow one year"} {year === 2 ? <RotateCcw size={16} /> : <ArrowRight size={17} />}
        </button>
      </div>
      <p className="ci-footnote">Imaginary fixed rate; no deposits, withdrawals, tax or fees. The tree is an illustration, not a prediction.</p>
    </div>
  );
}

function TimeScene() {
  const [years, setYears] = useState(2);
  const [periods, setPeriods] = useState<1 | 12>(1);
  const simpleTotal = SEED * (1 + RATE * years);
  const compoundTotal = compound(years, periods);
  const difference = compoundTotal - simpleTotal;
  const barPieces = (total: number) => ({
    principal: SEED / compoundTotal * 100,
    earnings: Math.max(0, total - SEED) / compoundTotal * 100,
  });
  return (
    <div className="ci-story">
      <div className="ci-scene-top">
        <span className="ci-chapter">02 / Give it time</span>
        <span className="ci-rate">₹1,000 · 10% annual rate</span>
      </div>
      <Nimbus>Simple interest sticks to the seed amount. Compound interest lets the interest join in. Try changing the time or how often interest is added.</Nimbus>
      <div className="ci-stage ci-time-stage">
        <Plant growth={0.42 + years / 10 * 0.58} coins={Math.min(7, 1 + Math.ceil(years / 1.5))} />
        <div className="ci-stage-caption">
          <span className="ci-stage-year">After {years} {years === 1 ? "year" : "years"}</span>
          <span className="ci-big-money" data-testid="compound-balance">{rupees(compoundTotal)}</span>
          <span className="ci-new-money">+ {rupees(compoundTotal - SEED)} interest</span>
        </div>
      </div>
      <div className="ci-controls">
        <label className="ci-slider-label" htmlFor="ci-years">Time <output htmlFor="ci-years">{years} {years === 1 ? "year" : "years"}</output></label>
        <input id="ci-years" type="range" min={1} max={10} step={1} value={years} onChange={e => setYears(Number(e.target.value))} style={{ "--ci-slider-fill": `${(years - 1) / 9 * 100}%` } as CSSProperties} />
        <div className="ci-range-labels"><span>1 year</span><span>10 years</span></div>
        <fieldset className="ci-frequency">
          <legend>How often is interest added?</legend>
          <div className="ci-frequency-options">
            <label className={periods === 1 ? "ci-current-frequency" : ""}><input type="radio" name="ci-frequency" value={1} checked={periods === 1} onChange={() => setPeriods(1)} /> Once a year</label>
            <label className={periods === 12 ? "ci-current-frequency" : ""}><input type="radio" name="ci-frequency" value={12} checked={periods === 12} onChange={() => setPeriods(12)} /> Every month</label>
          </div>
        </fieldset>
      </div>
      <div className="ci-comparison" aria-live="polite" aria-atomic="true">
        <div className="ci-compare-legend"><span><i /> Original money</span><span><i /> Interest earned</span></div>
        {[
          { name: "Simple interest", total: simpleTotal },
          { name: "Compound interest", total: compoundTotal },
        ].map(item => {
          const pieces = barPieces(item.total);
          return <div className="ci-compare-row" key={item.name}>
            <div><span>{item.name}</span><strong>{rupees(item.total)}</strong></div>
            <div className="ci-bar-track" aria-hidden="true"><i style={{ width: `${pieces.principal}%` }} /><i style={{ width: `${pieces.earnings}%` }} /></div>
          </div>;
        })}
        <p className="ci-difference"><strong>{rupees(difference)} extra</strong> from compounding compared with simple interest at the same assumed rate and time.</p>
      </div>
      <p className="ci-footnote">Fixed nominal annual rate of 10%, split equally across the selected periods. The example excludes fees, tax and market risk; actual returns are not guaranteed.</p>
    </div>
  );
}

type DebtChoice = "unpaid" | "paid";
function DebtScene() {
  const [choice, setChoice] = useState<DebtChoice | null>(null);
  const debt = choice === "unpaid" ? compound(2) : SEED;
  return (
    <div className="ci-story">
      <div className="ci-scene-top">
        <span className="ci-chapter">03 / Flip the story</span>
        <span className="ci-rate">Imagine a ₹1,000 debt</span>
      </div>
      <Nimbus>What if the money is owed instead of saved? Imagine a debt with interest charged at 10% once a year. Pick what happens at the end of each year.</Nimbus>
      <div className="ci-debt-choices" role="group" aria-label="Choose what happens to each year's interest">
        <button type="button" aria-pressed={choice === "unpaid"} onClick={() => setChoice("unpaid")}><strong>Leave interest unpaid</strong><span>It joins the balance</span></button>
        <button type="button" aria-pressed={choice === "paid"} onClick={() => setChoice("paid")}><strong>Pay the annual interest</strong><span>The original debt stays</span></button>
      </div>
      <div className="ci-debt-stage">
        <div className="ci-debt-art" aria-hidden="true">
          <span className="ci-debt-halo" />
          <div className="ci-debt-paper">
            <span>AMOUNT OWED</span>
            <strong>₹1,000</strong>
            <i /><i /><i />
          </div>
          {choice === "unpaid" && <><span className="ci-debt-sticker ci-debt-sticker-one">+₹100</span><span className="ci-debt-sticker ci-debt-sticker-two">+₹110</span></>}
          {choice === "paid" && <span className="ci-debt-sticker ci-debt-sticker-paid">₹200<br />paid</span>}
        </div>
        <div className="ci-stage-caption">
          <span className="ci-stage-year">{choice ? "Owed after two years" : "Starting debt"}</span>
          <span className="ci-big-money" key={choice ?? "initial"} data-testid="debt-balance">{rupees(debt)}</span>
          <span className="ci-debt-tiny">{choice === "unpaid" ? "₹210 of interest added" : choice === "paid" ? "₹200 paid separately" : "Choose an option to see"}</span>
        </div>
      </div>
      <div className="ci-debt-results" aria-live="polite" aria-atomic="true">
        {choice === "unpaid" ? <><strong>₹1,000 → ₹1,100 → ₹1,210</strong><p>Year two adds ₹110 because interest is charged on the larger unpaid balance.</p></> :
          choice === "paid" ? <><strong>₹1,000 → ₹1,000 → ₹1,000</strong><p>You paid ₹100 of interest each year, ₹200 in total. The original ₹1,000 is still owed.</p></> :
            <p>Make a choice above to see a different outcome.</p>}
      </div>
      {choice && <button type="button" className="ci-reset ci-debt-reset" onClick={() => setChoice(null)}><RotateCcw size={16} /> Try again</button>}
      <p className="ci-footnote">A simplified hypothetical debt model with no fees or other payments. Real loans and credit cards follow their own terms; this is not a repayment recommendation.</p>
    </div>
  );
}

export default function CompoundInterestStory({ scene }: StoryProps) {
  return (
    <div className="ci-module">
      <style>{`
        .ci-module { margin-top:15px; --ci-ink:#263528; --ci-deep:#244d39; --ci-gold:#f6c85b; --ci-leaf:#91c482; }
        .ci-story { border:1px solid var(--learn-border); border-radius:20px; padding:16px; background:var(--learn-bg); }
        .ci-scene-top { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:13px; flex-wrap:wrap; }
        .ci-chapter { font-size:12px; font-weight:850; text-transform:uppercase; letter-spacing:.07em; color:var(--learn-accent); }
        .ci-rate { font-size:11px; font-weight:750; border:1px solid var(--learn-border); border-radius:40px; padding:5px 9px; color:var(--learn-muted); }
        .ci-nimbus-note { display:flex; align-items:center; gap:11px; margin-bottom:14px; }
        .ci-nimbus-note p { min-width:0; color:var(--learn-ink); font-size:13px; line-height:1.5; flex:1; }
        .ci-nimbus-note p strong { display:block; color:var(--learn-accent); font-size:11px; margin-bottom:2px; letter-spacing:.04em; text-transform:uppercase; font-weight:850; }
        .ci-nimbus-note p span { display:block; }
        .ci-nimbus { position:relative; flex:0 0 58px; height:47px; display:block; }
        .ci-nimbus-body { position:absolute; bottom:3px; left:0; width:57px; height:30px; border:1.5px solid #263528; border-radius:32px; background:#fff9e7; box-shadow:2px 3px 0 #263528; isolation:isolate; }
        .ci-nimbus-body:before,.ci-nimbus-body:after { content:""; position:absolute; border:1.5px solid #263528; border-bottom:0; background:#fff9e7; top:-13px; width:27px; height:24px; border-radius:100% 100% 0 0; }
        .ci-nimbus-body:before { left:7px; transform:rotate(-7deg); }
        .ci-nimbus-body:after { left:23px; top:-9px; width:23px; height:19px; transform:rotate(9deg); }
        .ci-nimbus-eyes { position:absolute; width:4px; height:6px; left:19px; top:26px; background:#263528; border-radius:5px; box-shadow:14px 0 #263528; z-index:2; }
        .ci-nimbus-smile { position:absolute; width:8px; height:4px; left:24px; top:33px; border-radius:0 0 10px 10px; border:1.5px solid #263528; border-top:0; z-index:2; }
        .ci-nimbus-cheeks { position:absolute; width:6px; height:3px; left:11px; top:33px; border-radius:100%; background:#f0a98c; box-shadow:28px 0 #f0a98c; z-index:2; }
        .ci-stage,.ci-debt-stage { display:grid; grid-template-columns:1fr 1fr; align-items:center; overflow:hidden; position:relative; border:1.5px solid #263528; background:#d9eac0; color:var(--ci-ink); border-radius:16px; min-height:184px; isolation:isolate; }
        .ci-stage-caption { position:relative; z-index:2; display:flex; flex-direction:column; align-items:flex-start; gap:6px; padding:18px 14px 18px 5px; min-width:0; }
        .ci-stage-year { color:#3f5a42; font-size:12px; font-weight:750; }
        .ci-big-money { white-space:nowrap; font-weight:900; font-size:clamp(25px,5vw,37px); line-height:1.15; letter-spacing:-.055em; font-variant-numeric:tabular-nums; animation:ci-result-in .4s ease-out both; }
        .ci-new-money,.ci-debt-tiny { font-size:12px; line-height:1.4; font-weight:750; background:#fff9e7; border:1px solid #263528; padding:5px 9px; border-radius:7px; max-width:100%; }
        .ci-garden { height:180px; position:relative; overflow:hidden; z-index:1; display:flex; justify-content:center; align-items:flex-end; }
        .ci-sun { position:absolute; top:14px; left:12%; width:48px; height:48px; border:1.5px solid #263528; border-radius:50%; background:#f6c85b; box-shadow:0 0 0 7px #f6c85b55; }
        .ci-sky-puff { width:36px; height:11px; background:#fff9e7; border:1px solid #263528; border-radius:18px; position:absolute; opacity:.8; }
        .ci-sky-puff:before { content:""; width:18px; height:14px; border:1px solid #263528; border-bottom:0; position:absolute; top:-8px; left:8px; border-radius:18px 18px 0 0; background:inherit; }
        .ci-sky-puff-a { top:28px; right:18%; transform:scale(.8); }
        .ci-sky-puff-b { top:61px; left:5%; opacity:.55; transform:scale(.65); }
        .ci-hill { position:absolute; border:1.5px solid #35523d; border-radius:50%; }
        .ci-hill-a { height:75px; width:180px; bottom:-39px; right:-12px; background:#a8ce8b; transform:rotate(-9deg); }
        .ci-hill-b { height:65px; width:160px; bottom:-34px; left:-25px; background:#b7d99b; transform:rotate(11deg); }
        .ci-tree { position:absolute; z-index:2; bottom:40px; left:calc(50% - 63px); width:126px; height:132px; transform-origin:63px 129px; transform:scale(var(--ci-growth)); transition:transform .75s cubic-bezier(.2,.65,.25,1.06); }
        .ci-trunk { position:absolute; height:82px; width:13px; bottom:0; left:57px; background:#b77c43; border:1.5px solid #263528; border-radius:8px; transform:rotate(-4deg); z-index:1; }
        .ci-branch { height:54px; width:8px; background:#b77c43; border:1.5px solid #263528; border-radius:6px; position:absolute; bottom:31px; left:58px; transform-origin:bottom center; z-index:1; }
        .ci-branch-left { transform:rotate(-48deg); }
        .ci-branch-right { transform:rotate(49deg); }
        .ci-leaves { position:absolute; border:1.5px solid #263528; border-radius:46% 54% 51% 49%; background:#8fc47b; z-index:2; }
        .ci-leaves-one { top:15px; left:3px; width:64px; height:65px; transform:rotate(-21deg); background:#9bcf87; }
        .ci-leaves-two { top:0; left:31px; width:65px; height:70px; background:#78b86c; transform:rotate(8deg); }
        .ci-leaves-three { top:24px; left:66px; width:59px; height:59px; background:#aed68d; transform:rotate(24deg); }
        .ci-leaves-four { top:40px; left:17px; width:58px; height:49px; background:#a0cf82; transform:rotate(-16deg); }
        .ci-leaves-five { top:32px; left:43px; width:62px; height:60px; background:#8bc27c; transform:rotate(12deg); }
        .ci-leaf-stitch { position:absolute; z-index:3; width:18px; height:12px; border:1px solid #538345; border-radius:70% 30% 70% 30%; transform:rotate(-22deg); }
        .ci-stitch-one { left:22px; top:29px; }.ci-stitch-two { left:83px; top:48px; transform:rotate(20deg); }
        .ci-coin { display:grid; place-items:center; position:absolute; z-index:4; color:#263528; background:#f7cc61; box-shadow:inset 0 0 0 3px #f9e398,1.5px 2px 0 #263528; border:1.5px solid #263528; border-radius:50%; width:24px; height:24px; font-size:13px; font-weight:850; animation:ci-coin-pop .48s cubic-bezier(.18,.7,.25,1.3) both; animation-delay:var(--ci-delay); }
        .ci-coin-0 { top:13px;left:51px; }.ci-coin-1 { top:36px;left:14px; }.ci-coin-2 { top:34px;left:92px; }.ci-coin-3 { top:62px;left:41px; }.ci-coin-4 { top:64px;left:76px; }.ci-coin-5 { top:9px;left:86px; }.ci-coin-6 { top:12px;left:21px; }
        .ci-pot-shadow { position:absolute; z-index:1; bottom:11px; width:87px; height:15px; border-radius:50%; background:#26352830; }
        .ci-pot { position:absolute; z-index:3; bottom:13px; width:66px; height:43px; background:#e89f80; border:1.5px solid #263528; border-radius:5px 5px 18px 18px; box-shadow:2px 2px 0 #263528; display:grid; place-items:center; font-weight:850; }
        .ci-pot:before { content:""; position:absolute; top:-4px; left:-3px; right:-3px; height:9px; border:1.5px solid #263528; border-radius:4px; background:#ffc3a9; }
        .ci-pot>span { margin-top:4px; background:#fff0c7; border:1px solid #263528; width:23px; height:23px; border-radius:50%; display:grid; place-items:center; font-size:14px; }
        .ci-ground-detail { position:absolute; width:17px; height:8px; border-top:1.5px solid #507652; border-radius:50%; bottom:16px; z-index:1; }
        .ci-detail-a { left:14%; }.ci-detail-b { right:12%; bottom:26px; }.ci-detail-c { right:4%; bottom:6px; }
        .ci-timeline { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; margin-top:10px; }
        .ci-timeline button { border:1px solid var(--learn-border); background:var(--learn-surface); border-radius:10px; display:grid; gap:3px; text-align:left; padding:8px 10px; min-width:0; }
        .ci-timeline button span { font-size:11px; color:var(--learn-muted); font-weight:750; }
        .ci-timeline button strong { font-size:14px; font-variant-numeric:tabular-nums; color:var(--learn-ink); white-space:nowrap; }
        .ci-timeline button.ci-year-active { border:1.5px solid var(--learn-accent); background:var(--learn-soft); }
        .ci-equation { display:flex; align-items:center; gap:6px; justify-content:space-between; margin-top:12px; background:var(--learn-surface); border-radius:10px; padding:11px; border:1px solid var(--learn-border); font-size:12px; }
        .ci-equation p { color:var(--learn-muted); line-height:1.5; }
        .ci-equation p strong { color:var(--learn-ink); }
        .ci-equation>span:not(.ci-operator) { display:grid; gap:3px; min-width:0; }
        .ci-equation small { font-size:10px; color:var(--learn-muted); line-height:1.3; }
        .ci-equation strong { font-size:14px; white-space:nowrap; font-variant-numeric:tabular-nums; }
        .ci-equation .ci-operator { font-size:14px; font-weight:850; color:var(--learn-accent); }
        .ci-actions { display:flex; align-items:center; gap:8px; justify-content:space-between; margin-top:12px; }
        .ci-primary,.ci-reset { display:flex; align-items:center; justify-content:center; gap:7px; min-height:42px; border-radius:11px; padding:9px 12px; font-weight:850; font-size:13px; }
        .ci-primary { background:var(--learn-button); color:var(--learn-button-ink); border:1px solid var(--learn-button); }
        .ci-primary:hover { background:var(--learn-button-hover); }
        .ci-reset { color:var(--learn-accent); border:1px solid var(--learn-border); }
        .ci-reset:disabled { opacity:.42; cursor:not-allowed; }
        .ci-footnote { color:var(--learn-muted); font-size:11px; line-height:1.5; margin:12px 0 0; }
        .ci-controls { margin-top:13px; border:1px solid var(--learn-border); background:var(--learn-surface); padding:12px; border-radius:12px; }
        .ci-slider-label { display:flex; align-items:center; justify-content:space-between; gap:10px; color:var(--learn-ink); font-size:13px; font-weight:850; }
        .ci-slider-label output { color:var(--learn-accent); font-size:14px; }
        .ci-controls input[type=range] { display:block; width:100%; height:26px; margin:5px 0 0; accent-color:var(--learn-accent); cursor:pointer; }
        .ci-range-labels { display:flex; justify-content:space-between; font-size:10px; color:var(--learn-muted); }
        .ci-frequency { border:0; padding:0; margin:14px 0 0; min-width:0; }
        .ci-frequency legend { font-size:12px; font-weight:850; margin-bottom:6px; }
        .ci-frequency-options { display:grid; grid-template-columns:1fr 1fr; gap:7px; }
        .ci-frequency-options label { position:relative; display:flex; align-items:center; justify-content:center; gap:5px; padding:9px 6px; min-height:42px; border-radius:9px; border:1px solid var(--learn-border); color:var(--learn-muted); font-size:12px; cursor:pointer; text-align:center; font-weight:750; }
        .ci-frequency-options input[type=radio] { accent-color:var(--learn-accent); width:15px; height:15px; flex-shrink:0; }
        .ci-frequency-options label.ci-current-frequency { background:var(--learn-soft); color:var(--learn-ink); border-color:var(--learn-accent); }
        .ci-comparison { margin-top:12px; padding:11px 12px; border:1px solid var(--learn-border); background:var(--learn-surface); border-radius:12px; }
        .ci-compare-legend { display:flex; flex-wrap:wrap; gap:12px; font-size:11px; color:var(--learn-muted); margin-bottom:10px; }
        .ci-compare-legend>span { display:flex; gap:5px; align-items:center; }
        .ci-compare-legend i { border:1px solid #263528; width:11px; height:11px; border-radius:3px; background:#8cbf7a; }
        .ci-compare-legend>span:last-child i { background:#f4c858; }
        .ci-compare-row+ .ci-compare-row { margin-top:10px; }
        .ci-compare-row>div:first-child { display:flex; justify-content:space-between; gap:8px; align-items:baseline; font-weight:750; font-size:12px; color:var(--learn-ink); margin-bottom:5px; }
        .ci-compare-row strong { font-size:14px; font-variant-numeric:tabular-nums; white-space:nowrap; }
        .ci-bar-track { width:100%; height:13px; border-radius:30px; background:var(--learn-subtle); border:1px solid var(--learn-border); overflow:hidden; display:flex; }
        .ci-bar-track i { display:block; flex-shrink:0; height:100%; background:#8cbf7a; transition:width .55s cubic-bezier(.2,.75,.3,1); }
        .ci-bar-track i:nth-child(2) { background:#f4c858; border-left:1px solid #26352850; }
        .ci-difference { margin-top:11px; color:var(--learn-muted); font-size:12px; line-height:1.5; }
        .ci-difference strong { color:var(--learn-accent); }
        .ci-debt-choices { display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:12px; }
        .ci-debt-choices button { display:flex; flex-direction:column; justify-content:center; min-height:66px; padding:9px; gap:4px; border:1px solid var(--learn-border); border-radius:11px; background:var(--learn-surface); text-align:left; color:var(--learn-ink); }
        .ci-debt-choices button strong { font-size:12px; font-weight:850; line-height:1.3; }
        .ci-debt-choices button span { color:var(--learn-muted); font-size:11px; line-height:1.3; }
        .ci-debt-choices button[aria-pressed=true] { background:var(--learn-soft); border-color:var(--learn-accent); }
        .ci-debt-stage { background:#f8d8c8; }
        .ci-debt-stage .ci-stage-year { color:#724c3f; }
        .ci-debt-art { height:180px; position:relative; overflow:hidden; display:grid; place-items:center; }
        .ci-debt-halo { width:120px; height:120px; border:1px dashed #a67056; border-radius:50%; position:absolute; }
        .ci-debt-paper { background:#fff9e7; width:104px; height:126px; border:1.5px solid #263528; border-radius:11px; box-shadow:4px 4px 0 #263528; transform:rotate(-9deg); padding:12px 10px; display:flex; flex-direction:column; gap:8px; }
        .ci-debt-paper>span { font-weight:850; font-size:8px; letter-spacing:.035em; }
        .ci-debt-paper>strong { font-size:19px; line-height:1; letter-spacing:-.04em; }
        .ci-debt-paper>i { height:3px; width:80%; border-radius:10px; background:#26352840; }
        .ci-debt-paper>i:last-child { width:60%; }
        .ci-debt-sticker { z-index:2; position:absolute; left:54%; background:#f4c858; border:1px solid #263528; border-radius:7px; box-shadow:2px 2px 0 #263528; padding:7px 8px; font-size:12px; font-weight:850; animation:ci-debt-in .4s ease-out both; }
        .ci-debt-sticker-one { top:34%; transform:rotate(9deg); }.ci-debt-sticker-two { top:58%; transform:rotate(-7deg); animation-delay:.15s; background:#f2a48f; }
        .ci-debt-sticker-paid { top:49%; background:#bce1a5; transform:rotate(8deg); text-align:center; line-height:1.2; }
        .ci-debt-results { margin-top:12px; background:var(--learn-surface); border:1px solid var(--learn-border); padding:12px; border-radius:11px; font-size:13px; line-height:1.5; min-height:64px; }
        .ci-debt-results strong { color:var(--learn-accent); font-size:14px; font-variant-numeric:tabular-nums; }
        .ci-debt-results p { color:var(--learn-muted); margin-top:2px; }
        .ci-debt-reset { margin-top:9px; }
        .ci-module button:focus-visible,.ci-module input:focus-visible { outline:2px solid var(--learn-accent); outline-offset:3px; }
        @keyframes ci-coin-pop { from { opacity:0; scale:.2; translate:0 14px; } to { opacity:1; scale:1; translate:0 0; } }
        @keyframes ci-result-in { from { opacity:.3; translate:0 8px; } to { opacity:1; translate:0 0; } }
        @keyframes ci-debt-in { from { opacity:0; scale:.65; translate:0 15px; } to { opacity:1; scale:1; translate:0 0; } }
        @media (max-width:520px) {
          .ci-story { padding:10px; border-radius:15px; }.ci-stage,.ci-debt-stage { grid-template-columns: minmax(0, .85fr) minmax(0, 1fr); min-height:156px; }.ci-garden,.ci-debt-art { height:154px; }.ci-tree { bottom:38px; transform:scale(calc(var(--ci-growth) * .82)); }.ci-sun { width:36px;height:36px; }.ci-stage-caption { padding:12px 5px 12px 0; gap:5px; }.ci-big-money { font-size:clamp(20px,6.5vw,30px); }.ci-stage-year,.ci-new-money,.ci-debt-tiny { font-size:10px; }.ci-new-money,.ci-debt-tiny { padding:4px 5px; }.ci-equation { padding:8px; gap:4px; }.ci-equation strong { font-size:12px; }.ci-equation small { font-size:9px; }.ci-timeline button { padding:8px 6px; }.ci-timeline button strong { font-size:12px; }.ci-nimbus-note { gap:8px; }.ci-nimbus-note p { font-size:12px; }.ci-nimbus { flex-basis:58px; }.ci-debt-sticker { font-size:10px; padding:5px; left:52%; }.ci-debt-paper { width:87px;height:110px; padding:12px 8px; }.ci-debt-paper>strong { font-size:16px; }
        }
        @media (max-width:350px) {
          .ci-stage,.ci-debt-stage { grid-template-columns: minmax(0, .78fr) minmax(0, 1fr); }.ci-big-money { font-size:22px; }.ci-scene-top { gap:6px; }.ci-timeline button strong { font-size:11px; }.ci-equation strong { font-size:11px; }.ci-compare-row strong { font-size:12px; }.ci-frequency-options label { font-size:11px; }.ci-debt-choices button strong { font-size:11px; }
        }
        @media (prefers-reduced-motion:reduce) { .ci-module *, .ci-module *::before, .ci-module *::after { animation:none !important; transition:none !important; } }
      `}</style>
      {scene === 0 ? <SeedScene /> : scene === 1 ? <TimeScene /> : <DebtScene />}
    </div>
  );
}
