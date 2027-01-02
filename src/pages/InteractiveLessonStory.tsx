import { useState, type ReactNode, type CSSProperties } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";

// Shared scene components for Money 101's interactive stories.
// All values are fictional educational examples, never user financial records.
const money = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0,
}).format(value);
type Props = { lessonId: number; scene: number };
type Slice = { title: string; value: number; tone: "peach" | "purple" | "green" | "gold" };
type Tone = "green" | "peach" | "purple" | "gold";

function Nimbus({ children }: { children: ReactNode }) {
  return <div className="mis-nimbus-note">
    <span className="mis-nimbus" aria-hidden="true"><i className="mis-nimbus-body"/><i className="mis-eyes"/><i className="mis-smile"/><i className="mis-cheeks"/></span>
    <p><strong>Nimbus</strong>{children}</p>
  </div>;
}
function Scene({ label, context, speech, children, note }: { label: string; context: string; speech: ReactNode; children: ReactNode; note: string }) {
  return <div className="mis-story">
    <div className="mis-scene-top"><span>{label}</span><span>{context}</span></div>
    <Nimbus>{speech}</Nimbus>
    {children}
    <p className="mis-footnote">{note}</p>
  </div>;
}
function Stage({ art, label, value, caption, tone = "green", changeKey }: { art: ReactNode; label: string; value: string; caption?: string; tone?: Tone; changeKey?: string | number }) {
  return <div className={`mis-stage mis-tone-${tone}`}>
    <div className="mis-stage-art" aria-hidden="true">{art}</div>
    <div className="mis-stage-copy">
      <span>{label}</span><strong key={changeKey} className="mis-stage-money" data-testid="story-amount">{value}</strong>
      {caption && <small>{caption}</small>}
    </div>
  </div>;
}
function Controls({ onReset, resetDisabled, children }: { onReset: () => void; resetDisabled?: boolean; children: ReactNode }) {
  return <div className="mis-actions">
    <button type="button" className="mis-reset" onClick={onReset} disabled={resetDisabled}><RotateCcw size={16}/> Reset</button>
    {children}
  </div>;
}
function Action({ children, onClick, replay }: { children: ReactNode; onClick: () => void; replay?: boolean }) {
  return <button type="button" className="mis-primary" onClick={onClick}>{children}{replay ? <RotateCcw size={16}/> : <ArrowRight size={17}/>}</button>;
}
function Slider({ id, label, value, min, max, step, change, format = money }: { id: string; label: string; value: number; min: number; max: number; step: number; change: (v: number) => void; format?: (v: number) => string }) {
  return <div className="mis-control">
    <label htmlFor={id}>{label}<output htmlFor={id}>{format(value)}</output></label>
    <input id={id} type="range" value={value} min={min} max={max} step={step} onChange={e=>change(Number(e.target.value))} aria-valuetext={format(value)}/>
    <div className="mis-range-ends"><span>{format(min)}</span><span>{format(max)}</span></div>
  </div>;
}
function Breakdown({ segments, total, compact = false }: { segments: Slice[]; total: number; compact?: boolean }) {
  return <div className="mis-breakdown">
    <div className="mis-stacked-bar" aria-hidden="true">
      {segments.map(s=><i key={s.title} className={`mis-fill-${s.tone}`} style={{width:`${Math.max(0,s.value/total*100)}%`}}/>)}
    </div>
    {!compact && <div className="mis-breakdown-labels">
      {segments.map(s=><div key={s.title}><i className={`mis-fill-${s.tone}`}/><span>{s.title}</span><strong>{money(s.value)}</strong></div>)}
    </div>}
  </div>;
}
function Outcome({ children }: { children: ReactNode }) {
  return <div className="mis-outcome" role="status" aria-live="polite" aria-atomic="true">{children}</div>;
}
function WalletArt({ phase = 0 }: { phase?: number }) {
  return <div className="mis-wallet-art">
    <i className="mis-orbit"/><i className="mis-spark mis-spark-a">✦</i><i className="mis-spark mis-spark-b">✦</i>
    <span className="mis-wallet">
      <i className="mis-note mis-note-one"/><i className="mis-note mis-note-two"/>
      <i className="mis-wallet-body"/><i className="mis-wallet-clasp"/>
      {phase === 0 ? <i className="mis-rupee mis-wallet-coin">₹</i> : <i key={phase} className="mis-rupee mis-wallet-coin mis-coin-flight">₹</i>}
    </span>
    <span className="mis-wallet-stamp">PAY DAY</span>
  </div>;
}
function Envelopes({ values }: { values: Slice[] }) {
  return <div className="mis-envelopes">
    {values.map((s,i)=><div key={s.title} className={`mis-envelope-card mis-envelope-${s.tone}`}>
      <div className="mis-envelope-art" aria-hidden="true">
        <span className="mis-envelope-paper" style={{"--mis-rise":`${s.value ? 4 + Math.min(18,s.value/350) : 0}px`} as CSSProperties}>₹</span>
        <span className="mis-envelope-front"/>
      </div>
      <span>{s.title}</span><strong>{money(s.value)}</strong><span className="sr-only">{i === 2 ? "remaining, not yet spent" : "planned"}</span>
    </div>)}
  </div>;
}
const budgetSegments = (essentials: number, other: number): Slice[] => [
  {title:"Essentials",value:essentials,tone:"peach"},
  {title:"Other spending",value:other,tone:"purple"},
  {title:"Money left",value:12000-essentials-other,tone:"green"},
];
const budgetNote = "Asha's fictional monthly plan. Amounts aren't suggested spending targets or limits for your own money.";

function BudgetPayday() {
  const [phase,setPhase] = useState(0);
  const essentials = phase >= 1 ? 6000 : 0;
  const other = phase >= 2 ? 3000 : 0;
  const remaining = 12000-essentials-other;
  return <Scene label="01 / Pay day" context="₹12,000 income" note={budgetNote}
    speech={["Asha gets ₹12,000. Rent, groceries and a weekend out are coming up. Let's make room for them before spending.","Asha plans ₹6,000 for rent, food and other important costs. The money isn't spent yet; it's assigned a job.","She sets ₹3,000 aside for other spending. ₹3,000 is still available for savings or other goals."][phase]}>
    <Stage art={<WalletArt phase={phase}/>} label="Not yet allocated" value={money(remaining)} caption={phase === 2 ? "Money left for other goals" : "Give your money a job"} tone="peach" changeKey={phase}/>
    <Envelopes values={budgetSegments(essentials,other)}/>
    <Outcome><strong>{phase===0?"Start with income.":phase===1?"Essentials planned.":"Every planned rupee has a place."}</strong><p>{phase===0?"Choose what needs to be covered first.":phase===1?"₹12,000 − ₹6,000 = ₹6,000 remaining.":"₹12,000 − ₹6,000 − ₹3,000 = ₹3,000 remaining."}</p></Outcome>
    <Controls onReset={()=>setPhase(0)} resetDisabled={phase===0}><Action onClick={()=>setPhase(phase===2?0:phase+1)} replay={phase===2}>{phase===0?"Plan essentials":phase===1?"Plan other spending":"Replay pay day"}</Action></Controls>
  </Scene>;
}
function BudgetChoices() {
  const [other,setOther] = useState(3000);
  const remaining = 12000-6000-other;
  const segments=budgetSegments(6000,other);
  return <Scene label="02 / Give rupees a job" context="₹12,000 to plan" note={budgetNote}
    speech="Essentials are fixed at ₹6,000 in this example. Move the slider for other spending. See how that changes the money still available.">
    <Envelopes values={segments}/>
    <Slider id="mis-other-spending" label="Plan for other spending" value={other} min={0} max={6000} step={500} change={setOther}/>
    <Breakdown total={12000} segments={segments} compact/>
    <Outcome><strong>{money(remaining)} remains</strong><p>{remaining===0?"The whole amount is allocated. Nothing is left for additional goals unless the plan changes.":`₹12,000 − ₹6,000 − ${money(other)} = ${money(remaining)} for savings or other priorities.`}</p></Outcome>
    <Controls onReset={()=>setOther(3000)} resetDisabled={other===3000}><span className="mis-small-copy">A plan can change.</span></Controls>
  </Scene>;
}
type BudgetChoice = "keep" | "shift";
function BudgetSurprise() {
  const [choice,setChoice] = useState<BudgetChoice|null>(null);
  const other=choice==="shift"?2500:3000;
  const remaining=12000-6500-other;
  return <Scene label="03 / Real life happens" context="₹500 surprise" note="The extra ₹500 is actual spending in this fictional example. A revised plan does not remove or rewrite that expense."
    speech="Oops, Asha's groceries cost ₹500 more than planned. The expense has already happened. Which future plan should she explore?">
    <Stage art={<div className="mis-receipt-art"><i className="mis-orbit"/><div className="mis-receipt"><span>GROCERIES</span><i/><i/><strong>+₹500</strong><span className="mis-receipt-stamp">PAID</span></div><i className="mis-spark mis-spark-b">✦</i></div>} label="Actual essential spending" value="₹6,500" caption="₹500 above plan" tone="gold"/>
    <div className="mis-choice-group" role="group" aria-label="Choose a revised budget">
      <button type="button" aria-pressed={choice==="keep"} onClick={()=>setChoice("keep")}><strong>Keep other plans</strong><small>Use ₹500 of the money left</small></button>
      <button type="button" aria-pressed={choice==="shift"} onClick={()=>setChoice("shift")}><strong>Change future spending</strong><small>Plan ₹500 less elsewhere</small></button>
    </div>
    <Outcome>{choice ? <><strong>₹6,500 recorded · {money(remaining)} left</strong><p>{choice==="keep"?"The ₹3,000 other-spending plan stays. The available amount falls from ₹3,000 to ₹2,500.":"Asha lowers future other spending from ₹3,000 to ₹2,500. The available amount stays ₹3,000."}</p><Breakdown total={12000} segments={budgetSegments(6500,other)}/></> : <p>Choose a plan to see how the same actual expense changes the numbers.</p>}</Outcome>
    <Controls onReset={()=>setChoice(null)} resetDisabled={!choice}><span className="mis-small-copy">Both plans keep the real expense.</span></Controls>
  </Scene>;
}

const items=["rice","milk","bread","apple","eggs"];
function GroceryArt({ count }: { count: number }) {
  return <div className="mis-grocery-art">
    <i className="mis-orbit"/><i className="mis-spark mis-spark-a">✦</i>
    <div className="mis-basket">
      <i className="mis-basket-handle"/>
      <div className="mis-grocery-items">
        {items.map((item,i)=><span key={item} className={`mis-item mis-item-${item} ${i>=count?"mis-item-missed":""}`}><i/><b/></span>)}
      </div>
      <i className="mis-basket-front"/>
    </div>
  </div>;
}
function InflationBasket() {
  const [later,setLater] = useState(false);
  const unit=later?110:100;
  const count=Math.floor(500/unit);
  return <Scene label="01 / A trip to the market" context="₹500 in your pocket" note="An illustrative basket of five equally priced items. A rise in one basket is an example, not India's measured inflation rate."
    speech={later?"The same five items now cost ₹550. Your ₹500 stays the same, so one item has to stay behind.":"Five grocery items cost ₹100 each. Your ₹500 buys all five today. Come back next year and see what changes."}>
    <Stage art={<GroceryArt count={count}/>} label={later?"Next year's full basket":"Today's full basket"} value={money(unit*5)} caption={later?"+10% price rise":"5 items × ₹100"} tone="gold" changeKey={+later}/>
    <div className="mis-market-ticket">
      <div><span>Money in your pocket</span><strong>₹500</strong></div>
      <div><span>Price of each item</span><strong>{money(unit)}</strong></div>
      <div><span>Whole items you can buy</span><strong data-testid="grocery-count">{count} of 5</strong></div>
      <div><span>Cash remaining after buying those items</span><strong>{money(500-count*unit)}</strong></div>
    </div>
    <Outcome><strong>{later?"Same money. Less in the basket.":"All five items fit your budget."}</strong><p>{later?"₹500 − four items × ₹110 = ₹60 left. The fifth item costs ₹110, so it no longer fits.":"₹500 is enough for five items at ₹100 each."}</p></Outcome>
    <Controls onReset={()=>setLater(false)} resetDisabled={!later}><Action onClick={()=>setLater(!later)} replay={later}>{later?"Go back in time":"Come back next year"}</Action></Controls>
  </Scene>;
}
function InflationPrices() {
  const [rise,setRise] = useState(10);
  const added=200*rise/100;
  return <Scene label="02 / Watch the price tag" context="Same ₹200 item" note="All price changes are hypothetical. A single item's price change is not a measure of general inflation."
    speech="Start with a ₹200 item. Change its price rise to see the new price. The item is the same; the number on its tag changes.">
    <Stage art={<div className="mis-tag-art"><i className="mis-orbit"/><span className="mis-price-tag mis-old-tag">₹200</span><span className="mis-price-tag mis-new-tag" key={rise}>{money(200+added)}</span><i className="mis-spark mis-spark-b">✦</i></div>} label="New price" value={money(200+added)} caption={`+ ${money(added)} in one year`} tone="peach" changeKey={rise}/>
    <Slider id="mis-price-rise" label="One-year price rise" value={rise} min={0} max={15} step={1} change={setRise} format={v=>`${v}%`}/>
    <Outcome><strong>₹200 + {money(added)} = {money(200+added)}</strong><p>{rise===0?"At 0%, the price stays the same.":`${rise}% of ₹200 is ${money(added)}. Add that amount to the old price.`}</p></Outcome>
    <Controls onReset={()=>setRise(10)} resetDisabled={rise===10}><span className="mis-small-copy">Try 0%, 5% and 10%.</span></Controls>
  </Scene>;
}
function InflationSavings() {
  const [growth,setGrowth] = useState(4);
  const savings=500*(1+growth/100);
  const basket=520;
  const diff=savings-basket;
  return <Scene label="03 / Money versus prices" context="Basket rises 4%" note="One-year fixed hypothetical changes, ignoring tax and fees. This is an illustration of buying power, not an investment return forecast."
    speech="Imagine the ₹500 basket rises to ₹520 next year. What if your ₹500 savings also grows? Move the slider to compare your money with the same basket.">
    <div className="mis-dual-stage">
      <div className="mis-dual-card mis-tone-green"><div className="mis-mini-art" aria-hidden="true"><WalletArt phase={growth}/></div><span>Your savings</span><strong data-testid="growth-money">{money(savings)}</strong><small>+{growth}% in one year</small></div>
      <div className="mis-dual-card mis-tone-gold"><div className="mis-mini-art" aria-hidden="true"><GroceryArt count={5}/></div><span>Same basket</span><strong>₹520</strong><small>+4% in one year</small></div>
    </div>
    <Slider id="mis-savings-growth" label="Savings growth" value={growth} min={0} max={10} step={1} change={setGrowth} format={v=>`${v}%`}/>
    <div className="mis-compare" aria-live="polite" aria-atomic="true">
      {[{label:"Money available",value:savings,tone:"green"},{label:"Cost of the basket",value:basket,tone:"gold"}].map(row=><div key={row.label}><span>{row.label}<strong>{money(row.value)}</strong></span><div className="mis-track"><i className={`mis-fill-${row.tone}`} style={{width:`${row.value/Math.max(savings,basket)*100}%`}}/></div></div>)}
      <Outcome><strong>{Math.abs(diff)<.01?"Buying power stays the same":diff>0?"You can buy more":"You can buy less"}</strong><p>{Math.abs(diff)<.01?"₹520 buys the same basket that ₹500 bought before.": diff>0?`After buying the same basket, ${money(diff)} remains.`:`You are ${money(-diff)} short of the cost of the same basket.`}</p></Outcome>
    </div>
    <Controls onReset={()=>setGrowth(4)} resetDisabled={growth===4}><span className="mis-small-copy">Compare with the price rise.</span></Controls>
  </Scene>;
}

function OfferArt({ revealed }: { revealed: boolean }) {
  return <div className="mis-offer-art">
    <i className="mis-orbit"/><i className="mis-spark mis-spark-a">✦</i>
    <div className={`mis-offer-env ${revealed?"mis-offer-open":""}`}>
      <div className="mis-offer-paper"><span>OFFER LETTER</span><strong>₹6,00,000</strong><i/><i/></div>
      <i className="mis-offer-front"/><i className="mis-offer-seal">₹</i>
    </div>
  </div>;
}
function SalaryOffer() {
  const [opened,setOpened]=useState(false);
  return <Scene label="01 / The first offer" context="Priya's new job" note="Fictional compensation offer. CTC components and when they are paid depend on the employer's written offer."
    speech={opened?"₹6 lakh divided by 12 is ₹50,000 per month of employer cost. But the employer's cost is not necessarily your take-home pay.":"Priya opens a job offer for ₹6 lakh a year. She thinks ₹50,000 will arrive in her bank account every month. Open the offer and look closer."}>
    <Stage art={<OfferArt revealed={opened}/>} label={opened?"Annual CTC ÷ 12":"Annual CTC"} value={opened?"₹50,000":"₹6,00,000"} caption={opened?"Monthly employer cost, not in-hand":"Priya's fictional offer"} tone="purple" changeKey={+opened}/>
    <Outcome><strong>{opened?"₹6,00,000 ÷ 12 = ₹50,000":"An offer can include more than your monthly cash pay."}</strong><p>{opened?"This number may include employer contributions, benefits or variable pay. Let's look at a simple breakdown.":"Tap to reveal the monthly equivalent."}</p></Outcome>
    <Controls onReset={()=>setOpened(false)} resetDisabled={!opened}><Action onClick={()=>setOpened(!opened)} replay={opened}>{opened?"Replay the offer":"Open the offer"}</Action></Controls>
  </Scene>;
}
function SalarySplit() {
  const [revealed,setRevealed]=useState(false);
  return <Scene label="02 / Unpack the offer" context="₹50,000 monthly CTC equivalent" note="Illustrative amounts only. Gross pay and employer costs vary by compensation agreement."
    speech={revealed?"In this example, ₹45,000 is monthly gross pay. The other ₹5,000 represents employer-side costs included in CTC. Check your own offer to see its real components.":"Not everything in the employer's monthly cost reaches Priya as monthly earnings. Reveal a simple example of the breakdown."}>
    <Stage art={<div className="mis-salary-split-art"><i className="mis-orbit"/><span className="mis-pay-stack mis-stack-all">₹50k</span>{revealed&&<><span className="mis-pay-stack mis-stack-gross">₹45k</span><span className="mis-pay-stack mis-stack-cost">₹5k</span></>}</div>} label={revealed?"Monthly gross pay":"Monthly CTC equivalent"} value={revealed?"₹45,000":"₹50,000"} caption={revealed?"Before employee deductions":"More than just gross pay"} tone="purple" changeKey={+revealed}/>
    {revealed?<Breakdown total={50000} segments={[{title:"Gross pay",value:45000,tone:"green"},{title:"Employer-side costs",value:5000,tone:"purple"}]}/>:<Outcome><p>Tap to see the two parts of this fictional offer.</p></Outcome>}
    {revealed&&<Outcome><strong>₹50,000 − ₹5,000 = ₹45,000</strong><p>Gross pay is the pay-period earnings before employee deductions. It still isn't the final bank credit.</p></Outcome>}
    <Controls onReset={()=>setRevealed(false)} resetDisabled={!revealed}><Action onClick={()=>setRevealed(!revealed)} replay={revealed}>{revealed?"Replay the breakdown":"Reveal the breakdown"}</Action></Controls>
  </Scene>;
}
function SalaryPayday() {
  const [deductions,setDeductions] = useState(4000);
  const net=45000-deductions;
  return <Scene label="03 / The money arrives" context="₹45,000 gross earnings" note="Fictional deductions for demonstrating the arithmetic, not tax, payroll or statutory entitlement estimates. Check the actual payslip and agreed terms."
    speech="Priya's gross pay is ₹45,000. Her fictional payslip shows ₹4,000 of employee deductions. The bank gets what remains. Try changing deductions to see the difference.">
    <Stage art={<div className="mis-payslip-art"><i className="mis-orbit"/><div className="mis-payslip"><span>PAYSLIP</span><b>₹45,000</b><i/><small>− {money(deductions)}</small><i/><strong>{money(net)}</strong></div><i className="mis-rupee mis-pay-coin" key={deductions}>₹</i></div>} label="Money reaching the bank" value={money(net)} caption="In-hand pay" tone="green" changeKey={deductions}/>
    <Slider id="mis-pay-deductions" label="Example employee deductions" value={deductions} min={0} max={10000} step={500} change={setDeductions}/>
    <div className="mis-market-ticket"><div><span>Gross earnings</span><strong>₹45,000</strong></div><div><span>Employee deductions</span><strong>− {money(deductions)}</strong></div><div><span>Net / in-hand pay</span><strong>{money(net)}</strong></div></div>
    <Outcome><strong>₹45,000 − {money(deductions)} = {money(net)}</strong><p>Net pay is what remains after employee deductions. Here, changing deductions changes net pay, but not CTC or gross earnings.</p></Outcome>
    <Controls onReset={()=>setDeductions(4000)} resetDisabled={deductions===4000}><span className="mis-small-copy">Check your actual payslip.</span></Controls>
  </Scene>;
}

// Additional stories: the same visual language, with different interactions.
const investmentNote = "All prices, holdings and returns are fictional examples, not forecasts. Real investments can lose value; fees and taxes are excluded.";
const loanNote = "Fictional loan examples. Actual rates, fees, repayment schedules and terms vary.";
const cardNote = "Fictional card and statement. Check your actual issuer's billing dates, interest and fees; these examples exclude new spending and charges unless shown.";
const percent = (n:number) => `${n > 0 ? "+" : ""}${n}%`;
const units = (n:number) => new Intl.NumberFormat("en-IN",{maximumFractionDigits:2}).format(n);
function CoinArt({ label, count = 3, kind = "coins" }: {label:string;count?:number;kind?:"coins"|"card"|"calendar"|"fund"|"laptop"}) {
  return <div className="mis-coins-art">
    <i className="mis-orbit"/><i className="mis-spark mis-spark-a">✦</i><i className="mis-spark mis-spark-b">✦</i>
    {kind === "card" ? <div className="mis-credit-art"><b>₹</b><i/><span>••••  1010</span></div>
      : kind === "calendar" ? <div className="mis-calendar-art"><b>MONTH</b><strong>{label}</strong><i/><small>PAYMENT</small></div>
      : kind === "laptop" ? <div className="mis-laptop-art"><span>₹</span><i/></div>
      : kind === "fund" ? <div className="mis-fund-art"><div><i/><i/><i/></div><b>{label}</b></div>
      : <div className="mis-coin-pile">{Array.from({length:Math.min(count,6)},(_,i)=><i key={i} className="mis-pile-coin" style={{"--pile-i":i} as CSSProperties}>₹</i>)}</div>}
    <span className="mis-art-tag">{label}</span>
  </div>;
}
function MetricTiles({items}:{items:{label:string;value:string;note?:string;tone:Tone}[]}) {
  return <div className="mis-metrics">{items.map(x=><div key={x.label} className={`mis-metric mis-tone-${x.tone}`}><span>{x.label}</span><strong>{x.value}</strong>{x.note&&<small>{x.note}</small>}</div>)}</div>;
}
function Choices<T extends string>({selected,choose,items}:{selected:T|null;choose:(v:T)=>void;items:{value:T;label:string;detail:string}[]}) {
  return <div className="mis-choice-group">{items.map(x=><button type="button" key={x.value} aria-pressed={x.value===selected} onClick={()=>choose(x.value)}><strong>{x.label}</strong><small>{x.detail}</small></button>)}</div>;
}
function Rows({items}:{items:[string,string][]}) {
  return <div className="mis-market-ticket">{items.map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>;
}
function MonthTiles({count,total,each}:{count:number;total:number;each:string}) {
  return <div className="mis-months" aria-label={`${count} of ${total} monthly payments`}>
    {Array.from({length:total},(_,i)=><div key={i} className={i<count?"mis-month-paid":""}><span>M{i+1}</span><strong>{i<count?each:"—"}</strong></div>)}
  </div>;
}
type Market = "rise"|"fall";
function InvestingRisk(){
  const [market,setMarket]=useState<Market|null>(null);
  const value=market==="rise"?1100:market==="fall"?900:1000;
  return <Scene label="01 / Meet uncertainty" context="₹1,000 invested" note={investmentNote} speech="Asha invests ₹1,000. Unlike a promised fixed amount, an investment's market value can move in either direction. Pick a fictional outcome.">
    <Stage art={<CoinArt label={market==="rise"?"UP":market==="fall"?"DOWN":"START"} count={market==="fall"?2:market==="rise"?5:3}/>} label="Investment value" value={money(value)} tone={market==="fall"?"peach":"green"} changeKey={value}/>
    <Choices selected={market} choose={setMarket} items={[{value:"rise",label:"Market rises",detail:"+₹100"},{value:"fall",label:"Market falls",detail:"−₹100"}]}/>
    <Outcome><strong>{market===null?"Future value is uncertain.":market==="rise"?"₹100 gain":"₹100 loss"}</strong><p>{market===null?"Risk includes the possibility of losing some or even all of the invested money.":`The value changed from ₹1,000 to ${money(value)}. Neither outcome is guaranteed.`}</p></Outcome>
    <Controls onReset={()=>setMarket(null)} resetDisabled={!market}><span className="mis-small-copy">Try both outcomes.</span></Controls>
  </Scene>;
}
function InvestingReturn(){
  const [rate,setRate]=useState(-10);
  const value=1000*(1+rate/100);
  return <Scene label="02 / Measure the change" context="₹1,000 starting value" note={investmentNote} speech="See how a gain or loss is expressed relative to the amount invested. This percentage is called the return.">
    <MetricTiles items={[{label:"Start",value:"₹1,000",tone:"purple"},{label:"Later value",value:money(value),tone:rate<0?"peach":"green"}]}/>
    <Slider id="mis-return" label="Example return" value={rate} min={-30} max={30} step={5} change={setRate} format={percent}/>
    <Outcome><strong>{percent(rate)} return · {rate===0?"No change":money(Math.abs(value-1000))+(rate<0?" loss":" gain")}</strong><p>({money(value)} − ₹1,000) ÷ ₹1,000 × 100 = {percent(rate)}.</p></Outcome>
    <Controls onReset={()=>setRate(-10)} resetDisabled={rate===-10}><span className="mis-small-copy">Move below and above 0%.</span></Controls>
  </Scene>;
}
function InvestingDiversify(){
  const [both,setBoth]=useState(false);
  const second=both?450:500,diverse=450+second;
  return <Scene label="03 / More than one basket" context="Two fictional holdings" note={investmentNote} speech="Compare ₹1,000 in holding A with ₹500 each in holdings A and B. A falls by 10%. See what happens when B also falls.">
    <MetricTiles items={[{label:"All in A",value:"₹900",note:"A: −10%",tone:"peach"},{label:"Split A + B",value:money(diverse),note:both?"Both: −10%":"Only A: −10%",tone:"purple"}]}/>
    <Breakdown total={1000} segments={[{title:"A after loss",value:450,tone:"peach"},{title:"B after change",value:second,tone:"green"},{title:"Loss",value:1000-diverse,tone:"purple"}]}/>
    <Controls onReset={()=>setBoth(false)} resetDisabled={!both}><Action onClick={()=>setBoth(!both)} replay={both}>{both?"Replay one fall":"Both holdings fall"}</Action></Controls>
    <Outcome><strong>{both?"Both portfolios lose ₹100.":"Split portfolio loses ₹50 instead of ₹100."}</strong><p>Spreading exposure can reduce the effect of one holding's loss, but it cannot eliminate investment risk.</p></Outcome>
  </Scene>;
}
function FundPool(){
  const [count,setCount]=useState(0);
  const people=[{name:"Riya",amount:1000,tone:"green" as const},{name:"Dev",amount:500,tone:"purple" as const},{name:"Meera",amount:500,tone:"peach" as const}];
  const total=people.slice(0,count).reduce((sum,p)=>sum+p.amount,0);
  return <Scene label="01 / Pool the money" context="Three fictional investors" note={investmentNote} speech="A mutual fund pools money from many investors and holds investments according to its stated objective. Add these fictional contributions one at a time.">
    <Stage art={<CoinArt kind="fund" label="POOL"/>} label="Money in the pool" value={money(total)} caption={`${count} of 3 contributions`} tone="green" changeKey={count}/>
    <div className="mis-people">{people.map((p,i)=><div className={`mis-person mis-tone-${p.tone} ${i<count?"mis-person-paid":""}`} key={p.name}><i aria-hidden="true">{p.name[0]}</i><span>{p.name}</span><strong>{money(p.amount)}</strong><small>{i<count?"Added":"Waiting"}</small></div>)}</div>
    <Outcome><strong>{count===3?"₹2,000 together.":"Each investor contributes their own amount."}</strong><p>{count===3?"At an example ₹50 per unit, Riya owns 20 units and the other two own 10 units each: 40 units collectively.":"Tap to move money into the fictional pool."}</p></Outcome>
    <Controls onReset={()=>setCount(0)} resetDisabled={count===0}><Action onClick={()=>setCount(count===3?0:count+1)} replay={count===3}>{count===3?"Replay pooling":`Add ${people[count].name}'s money`}</Action></Controls>
  </Scene>;
}
function FundNav(){
  const [nav,setNav]=useState(60);
  return <Scene label="02 / Your share of the pool" context="20 units held" note={investmentNote} speech="Riya owns 20 units. The net asset value (NAV) is the value per unit of the fund. Change the NAV while keeping her unit count the same.">
    <Stage art={<CoinArt label="20 UNITS" kind="fund"/>} label="Riya's holding value" value={money(nav*20)} caption={`20 × ${money(nav)}`} tone="purple" changeKey={nav}/>
    <Slider id="mis-nav" label="Example NAV per unit" value={nav} min={30} max={80} step={5} change={setNav}/>
    <Outcome><strong>{20} units × {money(nav)} = {money(nav*20)}</strong><p>Riya bought 20 units for ₹1,000 in our example. The value can be higher or lower than that amount.</p></Outcome>
    <Controls onReset={()=>setNav(60)} resetDisabled={nav===60}><span className="mis-small-copy">Same units, different NAV.</span></Controls>
  </Scene>;
}
function FundContents(){
  const [mix,setMix]=useState<"a"|"b">("a");
  const equity=mix==="a"?80:20;
  return <Scene label="03 / Peek inside" context="Two example funds" note="Illustrative allocations only, not real schemes or product recommendations. Both funds can lose value. Consult official scheme documents to understand holdings, risk, fees and exit terms." speech="Two mutual funds may look similar from outside but hold different assets. Select an imagined fund to see what is inside.">
    <Choices selected={mix} choose={setMix} items={[{value:"a",label:"Example Fund A",detail:"80% shares · 20% bonds"},{value:"b",label:"Example Fund B",detail:"20% shares · 80% bonds"}]}/>
    <div className="mis-mix" aria-label={`${equity}% shares and ${100-equity}% bonds`}><div style={{width:`${equity}%`}} className="mis-mix-shares">{equity}%</div><div style={{width:`${100-equity}%`}} className="mis-mix-bonds">{100-equity}%</div></div>
    <MetricTiles items={[{label:"Shares",value:`${equity}%`,note:"Ownership in companies",tone:"purple"},{label:"Bonds",value:`${100-equity}%`,note:"Money lent to issuers",tone:"gold"}]}/>
    <Outcome><strong>Same label, different holdings.</strong><p>Look at what a fund owns, its stated objective, risk, fees and exit terms. Neither mix guarantees a profit.</p></Outcome>
    <Controls onReset={()=>setMix("a")} resetDisabled={mix==="a"}><span className="mis-small-copy">Compare, don't assume.</span></Controls>
  </Scene>;
}
function SipMonths(){
  const [month,setMonth]=useState(0);
  return <Scene label="01 / Little by little" context="₹500 each month" note="Contributions only, not investment returns. This fictional schedule is not a suggested amount or a promise of growth." speech="Riya schedules ₹500 to invest each month in a mutual fund. A SIP is that regular contribution method, not a separate type of asset. Add each month to see contributions accumulate.">
    <Stage art={<CoinArt label="CONTRIBUTIONS" count={month}/>} label="Total contributed" value={money(month*500)} caption={`${month} of 6 months`} tone="green" changeKey={month}/>
    <MonthTiles count={month} total={6} each="₹500"/>
    <Outcome><strong>{month} × ₹500 = {money(month*500)}</strong><p>This is how much Riya has put in. The investment's market value may differ.</p></Outcome>
    <Controls onReset={()=>setMonth(0)} resetDisabled={!month}><Action onClick={()=>setMonth(month===6?0:month+1)} replay={month===6}>{month===6?"Replay six months":"Add next month"}</Action></Controls>
  </Scene>;
}
function SipUnits(){
  const [price,setPrice]=useState(50);
  const bought=500/price;
  return <Scene label="02 / Same money, different units" context="₹500 contribution" note={investmentNote} speech="The fund's unit price changes. Move the slider: when each unit costs less, the same contribution buys more units. This alone does not establish that a fund is cheap or good.">
    <Stage art={<CoinArt kind="fund" label="₹500 IN"/>} label="Units bought" value={units(bought)} caption={`₹500 ÷ ${money(price)}`} tone="purple" changeKey={price}/>
    <Slider id="mis-sip-price" label="Example price per unit" value={price} min={25} max={100} step={25} change={setPrice}/>
    <Outcome><strong>₹500 ÷ {money(price)} ≈ {units(bought)} units</strong><p>The contribution stays ₹500. The quantity of units changes (rounded here, ignoring charges).</p></Outcome>
    <Controls onReset={()=>setPrice(50)} resetDisabled={price===50}><span className="mis-small-copy">Try ₹50 and ₹100.</span></Controls>
  </Scene>;
}
function SipValue(){
  const [nav,setNav]=useState(50);
  const val=25*nav;
  return <Scene label="03 / What is it worth now?" context="Three ₹500 contributions" note={investmentNote} speech="Three imaginary months at unit prices ₹50, ₹100 and ₹50 bought 10, 5 and 10 units. Riya has 25 units in total. Change today's price to see the value of those same units.">
    <Rows items={[["Month 1 · ₹50 per unit","10 units"],["Month 2 · ₹100 per unit","5 units"],["Month 3 · ₹50 per unit","10 units"],["Total units","25 units"]]}/>
    <MetricTiles items={[{label:"Contributed",value:"₹1,500",tone:"purple"},{label:"Current value",value:money(val),tone:val<1500?"peach":"green"}]}/>
    <Slider id="mis-sip-nav" label="Today's NAV" value={nav} min={40} max={80} step={5} change={setNav}/>
    <Outcome><strong>{val===1500?"No gain or loss":`${money(Math.abs(val-1500))} ${val<1500?"loss":"gain"}`}</strong><p>25 × {money(nav)} = {money(val)}. Regular contributions do not guarantee positive returns.</p></Outcome>
    <Controls onReset={()=>setNav(50)} resetDisabled={nav===50}><span className="mis-small-copy">Try a lower and higher NAV.</span></Controls>
  </Scene>;
}
function CreditPurchase(){
  const [bought,setBought]=useState(false);
  return <Scene label="01 / Tap to buy" context="Sana's ₹2,000 ticket" note={cardNote} speech="Sana has ₹5,000 in her bank account. When she buys a ₹2,000 ticket on a credit card, the purchase creates a debt to the card issuer, rather than immediately taking ₹2,000 from the bank.">
    <Stage art={<CoinArt kind="card" label={bought?"PURCHASED":"TAP CARD"}/>} label="Card amount owed" value={money(bought?2000:0)} caption={bought?"Not extra income":"Before purchase"} tone="purple" changeKey={+bought}/>
    <MetricTiles items={[{label:"Bank balance",value:"₹5,000",tone:"green"},{label:"Card debt",value:money(bought?2000:0),tone:"peach"}]}/>
    <Outcome><strong>{bought?"₹2,000 borrowed.":"A credit limit is not your own money."}</strong><p>{bought?"The bank balance has not changed in this example, but Sana now owes ₹2,000.":"Tap to make the fictional purchase."}</p></Outcome>
    <Controls onReset={()=>setBought(false)} resetDisabled={!bought}><Action onClick={()=>setBought(!bought)} replay={bought}>{bought?"Replay purchase":"Buy the ticket"}</Action></Controls>
  </Scene>;
}
function CreditStatement(){
  const [opened,setOpened]=useState(false);
  return <Scene label="02 / The statement arrives" context="Sample billing cycle" note={cardNote} speech="The statement brings purchases together and tells Sana how much is due and by when. Open a sample statement after a ticket and groceries purchase.">
    <Stage art={<CoinArt kind="calendar" label={opened?"20":"01"}/>} label={opened?"Total due":"This month's purchases"} value="₹3,000" caption={opened?"Due 20 Feb (example)":"Open the statement"} tone="gold" changeKey={+opened}/>
    <div className="mis-timeline"><div><b>12 Jan</b><span>Ticket</span></div><div><b>23 Jan</b><span>Groceries</span></div><div className={opened?"mis-time-active":""}><b>1 Feb</b><span>Statement</span></div><div className={opened?"mis-time-active":""}><b>20 Feb</b><span>Due date</span></div></div>
    {opened&&<Rows items={[["Ticket","₹2,000"],["Groceries","₹1,000"],["Total amount due","₹3,000"],["Sample payment deadline","20 Feb"]]}/>}
    <Outcome><strong>{opened?"Read the total and the due date.":"A statement is a record of your card activity."}</strong><p>The dates here are made up. Your issuer sets the actual billing cycle and payment deadline.</p></Outcome>
    <Controls onReset={()=>setOpened(false)} resetDisabled={!opened}><Action onClick={()=>setOpened(!opened)} replay={opened}>{opened?"Close statement":"Open statement"}</Action></Controls>
  </Scene>;
}
function CreditRepayment(){
  const [payment,setPayment]=useState(500);
  const left=3000-payment;
  return <Scene label="03 / Pay part or the full bill" context="₹3,000 total due" note={cardNote} speech="Move the payment slider. Paying less than the total leaves an unpaid balance; interest or other charges may apply under the card terms. This example is arithmetic, not a credit-card interest calculator.">
    <Stage art={<CoinArt kind="card" label="BALANCE"/>} label="Unpaid amount before charges" value={money(left)} tone={left?"peach":"green"} changeKey={payment}/>
    <Slider id="mis-card-payment" label="Amount paid" value={payment} min={0} max={3000} step={500} change={setPayment}/>
    <Breakdown total={3000} segments={[{title:"Paid",value:payment,tone:"green"},{title:"Still unpaid",value:left,tone:"peach"}]}/>
    <Outcome><strong>{left===0?"Bill fully paid in this example.":`${money(left)} still owed before charges.`}</strong><p>{left===0?"No unpaid portion of this fictional statement remains.":"A payment does not make the rest disappear. The issuer's terms determine interest and fees."}</p></Outcome>
    <Controls onReset={()=>setPayment(500)} resetDisabled={payment===500}><span className="mis-small-copy">Compare ₹500 with ₹3,000.</span></Controls>
  </Scene>;
}
function EmiMonths(){
  const [paid,setPaid]=useState(0);
  return <Scene label="01 / Pay over time" context="₹24,000 fictional loan" note={loanNote} speech="Arjun borrows ₹24,000 for a laptop. His example agreement calls for twelve payments of ₹2,100. Tap to record each monthly payment.">
    <Stage art={<CoinArt kind="laptop" label="LAPTOP"/>} label="Total paid so far" value={money(paid*2100)} caption={`${paid} of 12 payments`} tone="purple" changeKey={paid}/>
    <MonthTiles count={paid} total={12} each="✓"/>
    <Outcome><strong>{money((12-paid)*2100)} in scheduled payments left</strong><p>This remaining scheduled payment total includes interest; it is not the same as the remaining loan principal.</p></Outcome>
    <Controls onReset={()=>setPaid(0)} resetDisabled={!paid}><Action onClick={()=>setPaid(paid===12?0:Math.min(12,paid+1))} replay={paid===12}>{paid===12?"Replay payments":"Pay next EMI"}</Action></Controls>
  </Scene>;
}
function EmiCost(){
  const [shown,setShown]=useState(false);
  return <Scene label="02 / What did it cost?" context="12 × ₹2,100" note={loanNote} speech="Monthly payments repay money borrowed and typically interest. Add all twelve payments to find the total, then compare it with the original loan.">
    <Stage art={<CoinArt kind="calendar" label="12"/>} label={shown?"Total repaid":"Monthly instalment"} value={money(shown?25200:2100)} caption={shown?"Before any other fees":"12 payments"} tone="gold" changeKey={+shown}/>
    {shown&&<Breakdown total={25200} segments={[{title:"Principal borrowed",value:24000,tone:"purple"},{title:"Difference / interest",value:1200,tone:"peach"}]}/>}
    <Outcome><strong>{shown?"₹25,200 − ₹24,000 = ₹1,200":"₹2,100 × 12 = ?"}</strong><p>{shown?"This example assumes the difference is interest and has no other fees. The monthly number alone does not tell you the full cost.":"Reveal the total paid across the loan."}</p></Outcome>
    <Controls onReset={()=>setShown(false)} resetDisabled={!shown}><Action onClick={()=>setShown(!shown)} replay={shown}>{shown?"Hide total":"Reveal full cost"}</Action></Controls>
  </Scene>;
}
function EmiTerm(){
  const [months,setMonths]=useState(12);
  const principal=24000, r=0.12/12;
  const payment=principal*r/(1-Math.pow(1+r,-months));
  const total=payment*months, interest=total-principal;
  return <Scene label="03 / Longer is not always cheaper" context="New example · 12% annual rate" note="Illustration: fixed 12% nominal annual rate, monthly reducing balance, equal end-of-month payments, no fees. Rounded display. Real terms and rounding vary." speech="For a separate example with the same ₹24,000 loan and a fixed 12% annual interest rate, change the repayment period. See why a lower monthly amount can come with higher total cost.">
    <MetricTiles items={[{label:"Monthly payment",value:money(Math.round(payment)),tone:"green"},{label:"Total interest",value:money(Math.round(interest)),tone:"peach"}]}/>
    <Slider id="mis-emi-months" label="Repayment period" value={months} min={6} max={36} step={6} change={setMonths} format={n=>`${n} months`}/>
    <Breakdown total={total} segments={[{title:"Original loan",value:principal,tone:"purple"},{title:"Interest",value:interest,tone:"peach"}]}/>
    <Outcome><strong>Total paid ≈ {money(Math.round(total))}</strong><p>With the same borrowing amount and rate, more months typically mean smaller monthly payments but more interest overall.</p></Outcome>
    <Controls onReset={()=>setMonths(12)} resetDisabled={months===12}><span className="mis-small-copy">Compare 6 and 36 months.</span></Controls>
  </Scene>;
}

export default function InteractiveLessonStory({ lessonId,scene }: Props) {
  return <div className="mis-module">
    <style>{`
      .mis-module { margin-top:15px; --mis-ink:#263528; }
      .mis-story { background:var(--learn-bg); border:1px solid var(--learn-border); border-radius:20px; padding:16px; }
      .mis-scene-top { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:13px; }
      .mis-scene-top>span:first-child { color:var(--learn-accent); font-size:12px; font-weight:850; text-transform:uppercase; letter-spacing:.07em; }
      .mis-scene-top>span:last-child { border:1px solid var(--learn-border); color:var(--learn-muted); font-size:11px; font-weight:750; border-radius:30px; padding:5px 9px; }
      .mis-nimbus-note { display:flex; align-items:center; gap:11px; margin-bottom:14px; }
      .mis-nimbus-note p { flex:1; min-width:0; font-size:13px; color:var(--learn-ink); line-height:1.5; }
      .mis-nimbus-note p strong { display:block; color:var(--learn-accent); font-size:11px; font-weight:850; text-transform:uppercase; letter-spacing:.04em; margin-bottom:2px; }
      .mis-nimbus { flex:0 0 58px; height:47px; position:relative; display:block; }
      .mis-nimbus-body { position:absolute; bottom:3px; left:0; width:57px; height:30px; border:1.5px solid #263528; background:#fff9e7; border-radius:32px; box-shadow:2px 3px 0 #263528; isolation:isolate; }
      .mis-nimbus-body:before,.mis-nimbus-body:after { content:""; position:absolute; border:1.5px solid #263528; border-bottom:0; background:#fff9e7; top:-13px; width:27px; height:24px; border-radius:100% 100% 0 0; }
      .mis-nimbus-body:before { left:7px; transform:rotate(-7deg); }.mis-nimbus-body:after { left:23px; top:-9px; width:23px; height:19px; transform:rotate(9deg); }
      .mis-eyes { position:absolute; width:4px;height:6px;left:19px;top:26px;background:#263528;border-radius:5px;box-shadow:14px 0 #263528;z-index:2; }
      .mis-smile { position:absolute;width:8px;height:4px;left:24px;top:33px;border-radius:0 0 10px 10px;border:1.5px solid #263528;border-top:0;z-index:2; }
      .mis-cheeks { position:absolute;width:6px;height:3px;left:11px;top:33px;border-radius:100%;background:#f0a98c;box-shadow:28px 0 #f0a98c;z-index:2; }
      .mis-tone-green { background:#d9eac0; }.mis-tone-peach { background:#f8d8c8; }.mis-tone-purple { background:#dfd5f3; }.mis-tone-gold { background:#f9edbe; }
      .mis-stage { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); align-items:center; overflow:hidden; border:1.5px solid #263528; border-radius:16px; min-height:172px; color:#263528; isolation:isolate; }
      .mis-stage-art { min-width:0; height:168px; overflow:hidden; position:relative; display:grid; place-items:center; }
      .mis-stage-art>div { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); }
      .mis-stage-copy { min-width:0; display:flex; flex-direction:column; align-items:flex-start; gap:6px; position:relative; padding:13px 12px 13px 5px; }
      .mis-stage-copy>span { color:#465b46; font-size:12px; font-weight:750; line-height:1.35; }
      .mis-stage-money { font-weight:900; font-size:clamp(24px,5vw,36px); letter-spacing:-.055em; line-height:1.15; white-space:nowrap; font-variant-numeric:tabular-nums; animation:mis-amount .42s ease-out both; }
      .mis-stage-copy small { background:#fff9e7; border:1px solid #263528; border-radius:7px; padding:5px 8px; max-width:100%; font-size:12px; font-weight:750; line-height:1.3; }
      .mis-wallet-art,.mis-grocery-art,.mis-receipt-art,.mis-tag-art,.mis-offer-art,.mis-salary-split-art,.mis-payslip-art { width:190px; height:160px; position:relative; display:grid; place-items:center; }
      .mis-orbit { position:absolute; width:134px;height:134px;border:1px dashed #26352865;border-radius:50%; left:calc(50% - 67px);top:13px; }
      .mis-spark { color:#263528; position:absolute; font-size:19px; line-height:1; z-index:1; font-style:normal; }
      .mis-spark-a { top:23px;left:29px; }.mis-spark-b { right:21px; bottom:32px; font-size:15px; }
      .mis-wallet { position:relative; width:110px;height:80px; margin-top:15px; transform:rotate(-9deg); }
      .mis-wallet-body { position:absolute; inset:8px 0 0; background:#b8deb3; border:2px solid #263528; border-radius:12px; box-shadow:4px 4px 0 #263528; z-index:2; }
      .mis-wallet-body::after { content:""; position:absolute; inset:8px; border:1px dashed #517950; border-radius:7px; }
      .mis-wallet-clasp { position:absolute; width:39px;height:27px;right:-6px;top:32px;background:#98c68f;border:1.5px solid #263528;border-radius:8px; z-index:3; }
      .mis-wallet-clasp::after { content:""; width:8px;height:8px;border:1px solid #263528;border-radius:50%;position:absolute;right:6px;top:8px;background:#f4cb64; }
      .mis-note { animation:mis-paper-in .55s ease-out both; position:absolute; top:-20px; width:68px; height:49px; border:1.5px solid #263528; border-radius:5px; background:#b4d7ae; z-index:1; }
      .mis-note::after { content:"₹"; position:absolute; left:11px; top:5px; font-size:19px; font-weight:850; font-style:normal; }
      .mis-note-one { left:7px; transform:rotate(-18deg); }.mis-note-two { left:31px; transform:rotate(10deg); background:#e4ecc1; }
      .mis-rupee { font-style:normal; display:grid; place-items:center; width:28px; height:28px; border:1.5px solid #263528; border-radius:50%; box-shadow:inset 0 0 0 3px #f9e398,2px 2px 0 #263528; background:#f7cc61; font-size:15px; font-weight:850; }
      .mis-wallet-coin { position:absolute; right:-20px;top:-15px; z-index:4; }.mis-coin-flight { animation:mis-coin-flight .6s ease-out both; }
      .mis-wallet-stamp { position:absolute; bottom:10px;right:5px;transform:rotate(8deg); font-size:10px;font-weight:850;letter-spacing:.07em;background:#fff9e7;border:1px solid #263528;border-radius:5px;padding:4px 6px; }
      .mis-envelopes { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:10px; }
      .mis-envelope-card { color:#263528; border:1px solid #263528; border-radius:11px; padding:8px 7px 10px; display:flex; flex-direction:column; align-items:center; text-align:center; min-width:0; box-shadow:0 2px 0 #263528; }
      .mis-envelope-peach { background:#f7d4c1; }.mis-envelope-purple { background:#dfd5f3; }.mis-envelope-green { background:#d0e8b2; }
      .mis-envelope-art { width:60px;height:55px; position:relative; }
      .mis-envelope-paper { position:absolute; width:35px;height:33px; border:1px solid #263528; border-radius:3px; background:#fff8e5; font-size:14px; font-weight:850; left:12px; bottom:4px; transform:translateY(calc(-1 * var(--mis-rise))); transition:transform .5s cubic-bezier(.2,.65,.25,1.05); }
      .mis-envelope-front { position:absolute; width:56px;height:32px; bottom:0;left:2px; border:1.5px solid #263528;border-radius:5px;background:#e6ac8e;box-shadow:2px 2px 0 #263528; }
      .mis-envelope-front:before,.mis-envelope-front:after {content:""; position:absolute;bottom:0; width:34px; height:22px; border-top:1px solid #263528;}
      .mis-envelope-front:before{left:0;transform:rotate(29deg);transform-origin:left bottom;}.mis-envelope-front:after{right:0;transform:rotate(-29deg);transform-origin:right bottom;}
      .mis-envelope-purple .mis-envelope-front{background:#c3aeea;}.mis-envelope-green .mis-envelope-front{background:#9bcf87;}
      .mis-envelope-card>span:not(.sr-only) {display:block;font-size:11px;font-weight:750;line-height:1.3;margin-top:8px;}
      .mis-envelope-card>strong{font-size:15px;font-weight:900;white-space:nowrap;font-variant-numeric:tabular-nums;margin-top:2px;}
      .mis-control,.mis-breakdown,.mis-market-ticket,.mis-compare { background:var(--learn-surface); border:1px solid var(--learn-border); border-radius:12px; padding:11px 12px; margin-top:12px; min-width:0; }
      .mis-control label { display:flex; justify-content:space-between; align-items:baseline; gap:8px; color:var(--learn-ink); font-size:13px; font-weight:850; }
      .mis-control output { color:var(--learn-accent); white-space:nowrap; font-size:14px; font-weight:850; }
      .mis-control input[type=range] { width:100%; height:26px; display:block; margin-top:5px; cursor:pointer; accent-color:var(--learn-accent); }
      .mis-range-ends { display:flex; justify-content:space-between;gap:8px;font-size:10px;color:var(--learn-muted); }
      .mis-stacked-bar { display:flex; height:15px; overflow:hidden; border:1px solid var(--learn-border); border-radius:30px; background:var(--learn-subtle); }
      .mis-stacked-bar>i,.mis-track i { display:block; flex-shrink:0; height:100%; transition:width .5s cubic-bezier(.2,.75,.3,1); }
      .mis-fill-green { background:#8cbf7a; }.mis-fill-peach { background:#e9a786; }.mis-fill-purple { background:#b7a3db; }.mis-fill-gold { background:#f4c858; }
      .mis-breakdown-labels { display:grid;gap:6px;margin-top:10px; }
      .mis-breakdown-labels>div { display:flex;align-items:center;gap:6px;font-size:12px;color:var(--learn-ink); }
      .mis-breakdown-labels>div i { border:1px solid #263528; width:11px;height:11px;border-radius:3px; flex-shrink:0; }
      .mis-breakdown-labels>div span { flex:1; }.mis-breakdown-labels>div strong { white-space:nowrap;font-variant-numeric:tabular-nums; }
      .mis-actions { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:12px; }
      .mis-primary,.mis-reset { display:flex; justify-content:center; align-items:center; gap:7px; font-weight:850; font-size:13px; min-height:42px; border-radius:11px; padding:9px 12px; }
      .mis-primary { color:var(--learn-button-ink); background:var(--learn-button); border:1px solid var(--learn-button); }
      .mis-primary:hover { background:var(--learn-button-hover); }.mis-reset { color:var(--learn-accent);border:1px solid var(--learn-border); }.mis-reset:disabled { opacity:.42;cursor:not-allowed; }
      .mis-small-copy { font-size:11px;color:var(--learn-muted);text-align:right; }
      .mis-outcome { background:var(--learn-surface); border:1px solid var(--learn-border); border-radius:11px; padding:11px 12px; margin-top:12px; font-size:13px; line-height:1.5; color:var(--learn-ink); }
      .mis-outcome>strong { color:var(--learn-accent);font-size:14px;font-weight:850; }
      .mis-outcome>p { color:var(--learn-muted); margin-top:3px; }
      .mis-outcome .mis-breakdown { padding:8px 0 0;margin-top:9px;border:0; }
      .mis-choice-group { display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px; }
      .mis-choice-group button { display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:4px; padding:10px; background:var(--learn-surface); color:var(--learn-ink); border:1px solid var(--learn-border); border-radius:11px; min-height:66px; text-align:left; }
      .mis-choice-group button[aria-pressed=true] { background:var(--learn-soft); border-color:var(--learn-accent); }
      .mis-choice-group button strong { font-size:12px; line-height:1.35; font-weight:850; }.mis-choice-group button small { font-size:11px; color:var(--learn-muted); line-height:1.35; }
      .mis-footnote { color:var(--learn-muted); font-size:11px; line-height:1.5; margin:12px 0 0; }
      .mis-receipt { display:flex;flex-direction:column;gap:8px;width:101px;height:124px;padding:12px 10px;border:1.5px solid #263528;border-radius:8px;box-shadow:4px 4px 0 #263528;background:#fff9e7;transform:rotate(-8deg);animation:mis-paper-in .5s ease-out both; }
      .mis-receipt>span:first-child { font-size:9px;letter-spacing:.045em;font-weight:850; }
      .mis-receipt>i { display:block;width:80%;height:3px;border-radius:4px;background:#26352840; }.mis-receipt>i:nth-child(3){width:55%;}
      .mis-receipt>strong { color:#263528;font-size:22px;letter-spacing:-.04em;font-weight:900;line-height:1.1; }.mis-receipt-stamp { font-size:12px;font-weight:850;transform:rotate(7deg);color:#244d39;border:1px solid #244d39;width:fit-content;border-radius:4px;padding:2px 5px; }
      .mis-market-ticket { display:grid; gap:8px; }.mis-market-ticket>div { display:flex;align-items:baseline;justify-content:space-between;gap:9px;font-size:12px;color:var(--learn-muted); }.mis-market-ticket>div strong { color:var(--learn-ink);white-space:nowrap;font-size:14px;font-variant-numeric:tabular-nums; }.mis-market-ticket>div:last-child { border-top:1px dashed var(--learn-border);padding-top:7px; }
      .mis-basket { width:143px;height:110px;position:relative;margin-top:17px; }
      .mis-basket-handle { position:absolute;left:30px;top:0;width:82px;height:87px;border:7px solid #bb8a4b;border-radius:65px 65px 10px 10px;box-shadow:0 0 0 1px #263528; }
      .mis-grocery-items { position:absolute;left:5px;right:5px;top:-4px;height:85px; }
      .mis-item { display:block;position:absolute;z-index:2;border:1.5px solid #263528;transition:opacity .36s ease,translate .45s ease; }
      .mis-item-missed { opacity:.23;translate:12px -10px; }
      .mis-item-rice { width:33px;height:58px;left:8px;top:11px;background:#f9e8ac;border-radius:5px 5px 10px 10px;transform:rotate(-11deg);}.mis-item-rice:after{content:"RICE";position:absolute;top:20px;left:3px;font-size:8px;font-weight:850;}
      .mis-item-milk { width:30px;height:64px;left:35px;top:0;background:#fff9e7;border-radius:4px;transform:rotate(-4deg);}.mis-item-milk:after{content:"MILK";position:absolute;width:100%;top:24px;text-align:center;font-size:8px;font-weight:850;background:#a8cde4;}
      .mis-item-bread { width:36px;height:59px;left:67px;top:5px;background:#e3b370;border-radius:18px 18px 7px 7px;transform:rotate(9deg);}.mis-item-bread i,.mis-item-bread b{position:absolute;background:#fff3c9;border-radius:6px;transform:rotate(-22deg);width:17px;height:4px;left:7px;top:15px;}.mis-item-bread b{top:28px;}
      .mis-item-apple { width:37px;height:33px;left:92px;top:36px;background:#e7987f;border-radius:45% 50% 48% 49%;transform:rotate(8deg);}.mis-item-apple:before{content:"";position:absolute;left:15px;top:-13px;width:3px;height:12px;background:#263528;transform:rotate(13deg);}.mis-item-apple:after{content:"";position:absolute;left:18px;top:-9px;width:15px;height:7px;background:#8dbd74;border:1px solid #263528;border-radius:100% 0 100% 0;transform:rotate(-30deg);}
      .mis-item-eggs { width:51px;height:20px;left:17px;top:57px;background:#e2d1aa;border-radius:5px;z-index:3;transform:rotate(5deg); }.mis-item-eggs:before,.mis-item-eggs:after{content:"";position:absolute;width:15px;height:19px;top:-14px;background:#fff9e7;border:1px solid #263528;border-radius:55% 55% 42% 42%;left:6px;}.mis-item-eggs:after{left:26px;}
      .mis-basket-front { position:absolute;left:0;right:0;bottom:0;height:49px;background:repeating-linear-gradient(90deg,transparent 0 18px,#9a673f45 18px 20px),repeating-linear-gradient(0deg,#e8b977 0 12px,#a673414d 12px 14px); border:1.5px solid #263528;border-radius:4px 4px 17px 17px;box-shadow:3px 3px 0 #263528;z-index:4; }
      .mis-basket-front:before { content:"";position:absolute;top:-3px;left:-4px;right:-4px;height:8px;background:#f0c58c;border:1.5px solid #263528;border-radius:5px; }
      .mis-price-tag { position:absolute;width:105px;height:57px;display:grid;place-items:center;font-size:19px;font-weight:850;letter-spacing:-.035em;border:1.5px solid #263528;border-radius:7px;box-shadow:3px 3px 0 #263528; }
      .mis-price-tag:before { content:"";position:absolute;right:7px;top:7px;width:7px;height:7px;border:1px solid #263528;border-radius:50%;background:#fff9e7; }
      .mis-old-tag { background:#fff9e7;left:18px;top:36px;transform:rotate(-13deg); }.mis-new-tag { background:#f4cb64;right:12px;top:71px;transform:rotate(10deg);animation:mis-paper-in .42s ease-out both; }
      .mis-dual-stage { display:grid;grid-template-columns:1fr 1fr;gap:8px; }
      .mis-dual-card { display:flex;flex-direction:column;align-items:center;min-width:0;text-align:center;color:#263528;border:1.5px solid #263528;border-radius:13px;overflow:hidden;padding:7px 5px 11px;gap:4px; }
      .mis-mini-art { position:relative;width:100%;height:98px;display:grid;place-items:center;overflow:hidden; }
      .mis-mini-art>div { position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(.64);transform-origin:center; }
      .mis-dual-card>span { font-size:11px;font-weight:750; }.mis-dual-card>strong { white-space:nowrap;font-size:clamp(23px,5vw,29px);font-weight:900;letter-spacing:-.04em;font-variant-numeric:tabular-nums; }.mis-dual-card>small { font-size:10px;color:#465b46;font-weight:750; }
      .mis-compare>div:not(.mis-outcome) { margin-top:6px; }.mis-compare>div>span { display:flex;justify-content:space-between;gap:8px;color:var(--learn-ink);font-size:12px;font-weight:750; }.mis-compare>div>span strong { font-variant-numeric:tabular-nums;white-space:nowrap; }.mis-track { height:12px;border:1px solid var(--learn-border);border-radius:30px;background:var(--learn-subtle);overflow:hidden;margin-top:4px; }.mis-compare .mis-outcome { padding:9px 0 0;border-width:1px 0 0;border-radius:0; }
      .mis-offer-env { width:126px;height:79px;position:relative;margin-top:28px;transform:rotate(-7deg); }
      .mis-offer-paper { position:absolute;height:82px;width:105px;left:10px;bottom:4px;background:#fff9e7;border:1.5px solid #263528;border-radius:6px;padding:9px 8px;display:flex;flex-direction:column;gap:6px;transform:translateY(0);transition:transform .6s cubic-bezier(.2,.65,.25,1.05); }.mis-offer-paper>span{font-size:8px;letter-spacing:.055em;font-weight:850;}.mis-offer-paper>strong{font-size:15px;letter-spacing:-.035em;white-space:nowrap;}.mis-offer-paper>i { width:80%;height:3px;border-radius:5px;background:#26352844; }.mis-offer-paper>i:last-child{width:50%;}
      .mis-offer-open .mis-offer-paper { transform:translateY(-49px) rotate(4deg); }
      .mis-offer-front { z-index:2;position:absolute;inset:0;background:#e7ab8d;border:1.5px solid #263528;border-radius:8px;box-shadow:4px 4px 0 #263528; }.mis-offer-front:before,.mis-offer-front:after{content:"";position:absolute;width:71px;height:42px;border-top:1px solid #263528;top:28px;}.mis-offer-front:before{left:0;transform:rotate(31deg);transform-origin:left top;}.mis-offer-front:after{right:0;transform:rotate(-31deg);transform-origin:right top;}
      .mis-offer-seal { z-index:3;position:absolute;left:49px;top:34px;background:#f4cb64;border:1px solid #263528;width:26px;height:26px;display:grid;place-items:center;border-radius:50%;font-weight:850;font-style:normal; }
      .mis-pay-stack { position:absolute;display:grid;place-items:center;background:#fff9e7;border:1.5px solid #263528;box-shadow:3px 3px 0 #263528;width:94px;height:56px;border-radius:7px;font-size:20px;font-weight:900;letter-spacing:-.04em; }.mis-pay-stack:before{content:"";position:absolute;inset:6px;border:1px solid #26352855;border-radius:4px;}.mis-stack-all{top:35px;left:43px;transform:rotate(-9deg);}.mis-stack-gross{top:70px;left:13px;background:#b8deb3;transform:rotate(-9deg);animation:mis-paper-in .5s ease-out both;}.mis-stack-cost{width:64px;top:82px;right:5px;background:#c3aeea;font-size:16px;transform:rotate(8deg);animation:mis-paper-in .5s ease-out .1s both;}
      .mis-payslip { width:106px;height:132px;border:1.5px solid #263528;box-shadow:4px 4px 0 #263528;border-radius:8px;background:#fff9e7;transform:rotate(-7deg);padding:11px;display:flex;flex-direction:column;gap:7px; }.mis-payslip>span{font-size:9px;font-weight:850;letter-spacing:.075em;}.mis-payslip>b{font-size:18px;line-height:1;letter-spacing:-.035em;}.mis-payslip>i{height:3px;width:80%;background:#26352840;border-radius:4px;}.mis-payslip>small{font-size:11px;font-weight:750;color:#a44b35;}.mis-payslip>strong{font-size:18px;line-height:1.1;color:#315c43;letter-spacing:-.05em;white-space:nowrap;}
      .mis-pay-coin { position:absolute;right:22px;bottom:25px;animation:mis-coin-flight .5s ease-out both; }
      .mis-module button:focus-visible,.mis-module input:focus-visible { outline:2px solid var(--learn-accent);outline-offset:3px; }
      @keyframes mis-amount { from { opacity:.35;translate:0 7px; } to { opacity:1;translate:0 0; } }
      @keyframes mis-paper-in { from { opacity:0;translate:0 12px;scale:.85; } to { opacity:1;translate:0 0;scale:1; } }
      @keyframes mis-coin-flight { from { opacity:0;translate:-20px 12px;scale:.52; } to { opacity:1;translate:0 0;scale:1; } }
      @media(max-width:520px) {
        .mis-story{padding:10px;border-radius:15px;}.mis-stage{min-height:148px;grid-template-columns:minmax(0,.85fr) minmax(0,1fr);}.mis-stage-art{height:145px;}.mis-stage-art>div{transform:translate(-50%,-50%) scale(.78);transform-origin:center;}.mis-stage-copy{padding:9px 5px 9px 0;gap:5px;}.mis-stage-copy>span,.mis-stage-copy small{font-size:10px;}.mis-stage-copy small{padding:4px 5px;}.mis-stage-money{font-size:clamp(22px,6vw,29px);}.mis-nimbus-note{gap:8px;}.mis-nimbus-note p{font-size:12px;}.mis-envelope-card{padding:5px 3px 7px;}.mis-envelope-art{transform:scale(.84);height:49px;}.mis-envelope-card>span:not(.sr-only){font-size:10px;line-height:1.25;margin-top:4px;}.mis-envelope-card>strong{font-size:13px;}.mis-dual-card>strong{font-size:24px;}.mis-mini-art{height:82px;}.mis-mini-art>div{transform:translate(-50%,-50%) scale(.53);}
      }
      @media(max-width:350px){.mis-stage{grid-template-columns:minmax(0,.72fr) minmax(0,1fr);}.mis-stage-art>div{transform:translate(-50%,-50%) scale(.60);}.mis-stage-money{font-size:22px;}.mis-market-ticket>div strong{font-size:12px;}.mis-envelope-card>strong{font-size:12px;}.mis-choice-group button{padding:7px;}.mis-choice-group button strong{font-size:11px;}.mis-dual-card>strong{font-size:21px;}.mis-primary,.mis-reset{padding:8px 9px;font-size:12px;}}
      .mis-coins-art { width:190px;height:160px;position:relative;display:grid;place-items:center; }
      .mis-coin-pile {position:absolute;bottom:44px;width:110px;height:100px;}
      .mis-pile-coin {position:absolute;display:grid;place-items:center;left:calc(23px + var(--pile-i) * 4px);bottom:calc(var(--pile-i) * 12px);width:62px;height:44px;border-radius:50%;background:#f4cb64;border:1.5px solid #263528;box-shadow:2px 5px 0 #c99739,2px 6px 0 #263528;transform:rotate(-8deg);font-size:24px;font-weight:900;font-style:normal;animation:mis-paper-in .48s ease-out both;}
      .mis-art-tag {position:absolute;bottom:12px;left:50%;transform:translateX(-50%) rotate(-5deg);background:#fff9e7;border:1.5px solid #263528;border-radius:6px;box-shadow:2px 2px #263528;font-size:10px;font-weight:900;letter-spacing:.06em;padding:4px 7px;white-space:nowrap;}
      .mis-credit-art {width:130px;height:80px;border:1.5px solid #263528;border-radius:12px;box-shadow:4px 4px #263528;background:#b4a2df;transform:rotate(-9deg);display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:10px 12px;animation:mis-paper-in .45s ease-out both;}
      .mis-credit-art b{font-size:29px;line-height:1;align-self:flex-end;}.mis-credit-art i{width:26px;height:18px;border:1.5px solid #263528;border-radius:5px;background:#f4cb64;position:absolute;top:17px;left:15px;}.mis-credit-art i:after{position:absolute;content:"";inset:5px 0;border-top:1px solid #26352870;border-bottom:1px solid #26352870;}.mis-credit-art span{font-size:11px;font-weight:850;letter-spacing:.08em;}
      .mis-calendar-art{display:flex;flex-direction:column;align-items:center;padding:0 8px 6px;gap:5px;width:96px;height:108px;border:1.5px solid #263528;border-radius:8px;background:#fff9e7;box-shadow:4px 4px #263528;transform:rotate(-6deg);overflow:hidden;}.mis-calendar-art b{background:#e5ad91;width:calc(100% + 16px);text-align:center;border-bottom:1px solid #263528;padding:6px;font-size:9px;letter-spacing:.08em;}.mis-calendar-art strong{font-size:36px;line-height:1;letter-spacing:-.05em;}.mis-calendar-art i{width:65%;height:3px;background:#26352833;}.mis-calendar-art small{font-size:8px;font-weight:850;}
      .mis-fund-art{width:114px;height:105px;display:flex;flex-direction:column;align-items:center;border:1.5px solid #263528;background:#C6E9D5;border-radius:8px 8px 26px 26px;box-shadow:4px 4px #263528;padding:13px 8px 8px;transform:rotate(-6deg);}.mis-fund-art>div{display:flex;align-items:flex-end;gap:4px;height:51px;width:100%;justify-content:center;}.mis-fund-art>div i{width:23px;height:33px;background:#f4cb64;border:1.5px solid #263528;border-radius:4px;animation:mis-paper-in .42s ease-out both;}.mis-fund-art>div i:nth-child(2){height:43px;background:#b4a2df;animation-delay:.08s;}.mis-fund-art>div i:nth-child(3){height:48px;background:#e5ad91;animation-delay:.16s;}.mis-fund-art>b{font-size:11px;font-weight:900;margin-top:7px;white-space:nowrap;}
      .mis-laptop-art{width:119px;height:76px;position:relative;transform:rotate(-8deg);background:#f9f3d8;border:5px solid #263528;border-radius:8px;box-shadow:3px 3px #263528;display:grid;place-items:center;}.mis-laptop-art span{font-size:38px;font-weight:900;color:#315c43;}.mis-laptop-art i{position:absolute;top:100%;left:-13px;right:-13px;height:15px;background:#bed6c5;border:1.5px solid #263528;border-radius:2px 2px 10px 10px;box-shadow:3px 3px #263528;}
      .mis-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px;}.mis-metric{border:1.5px solid #263528;border-radius:12px;padding:11px;display:flex;flex-direction:column;color:#263528;gap:3px;min-width:0;}.mis-metric span{font-size:11px;font-weight:750;line-height:1.35;}.mis-metric strong{font-size:clamp(19px,4.5vw,29px);font-weight:900;letter-spacing:-.045em;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums;}.mis-metric small{font-size:11px;line-height:1.35;overflow-wrap:anywhere;}
      .mis-months{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin-top:12px;}.mis-months>div{display:flex;flex-direction:column;align-items:center;gap:4px;border:1px dashed var(--learn-border);background:var(--learn-surface);color:var(--learn-muted);padding:7px 2px;border-radius:8px;min-width:0;transition:background .3s,border .3s;}.mis-months>div span{font-size:10px;font-weight:750;}.mis-months>div strong{font-size:11px;font-weight:850;white-space:nowrap;}.mis-months>div.mis-month-paid{background:#c6e9d5;color:#263528;border:1px solid #263528;animation:mis-paper-in .35s ease-out both;}
      .mis-people{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:12px;}.mis-person{border:1px dashed #263528;color:#263528;border-radius:12px;padding:8px 4px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:3px;opacity:.7;transition:opacity .35s,border .35s;}.mis-person-paid{opacity:1;border-style:solid;}.mis-person>i{width:28px;height:28px;border-radius:50%;border:1px solid #263528;background:#fff9e7;display:grid;place-items:center;font-size:15px;font-weight:900;font-style:normal;}.mis-person-paid>i{background:#f4cb64;animation:mis-coin-flight .4s ease-out both;}.mis-person span,.mis-person small{font-size:11px;font-weight:750;}.mis-person strong{font-size:15px;font-weight:900;white-space:nowrap;}
      .mis-mix{display:flex;overflow:hidden;border:1.5px solid #263528;border-radius:10px;margin-top:12px;height:64px;}.mis-mix>div{display:grid;place-items:center;min-width:0;font-size:18px;font-weight:900;color:#263528;transition:width .45s cubic-bezier(.2,.75,.3,1);}.mis-mix-shares{background:#c3aeea;}.mis-mix-bonds{background:#f4cb64;}
      .mis-timeline{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:12px;}.mis-timeline>div{border-top:3px solid var(--learn-border);padding:8px 2px 2px;display:flex;flex-direction:column;gap:4px;font-size:10px;color:var(--learn-muted);text-align:center;}.mis-timeline>div b{font-size:12px;color:var(--learn-ink);font-weight:850;white-space:nowrap;}.mis-timeline .mis-time-active{border-color:var(--learn-accent);color:var(--learn-accent);animation:mis-paper-in .4s ease-out both;}
      @media(max-width:520px){.mis-months{grid-template-columns:repeat(3,minmax(0,1fr));}.mis-metrics{gap:6px;}.mis-metric{padding:8px;}.mis-metric span,.mis-metric small{font-size:10px;}.mis-metric strong{font-size:clamp(17px,4.8vw,23px);}.mis-person strong{font-size:13px;}.mis-mix{height:50px;}.mis-timeline>div b{font-size:11px;}}
      @media(prefers-reduced-motion:reduce){.mis-module *, .mis-module *::before,.mis-module *::after{animation:none!important;transition:none!important;}}
    `}</style>
    {lessonId === 1 ? (scene === 0 ? <BudgetPayday/> : scene === 1 ? <BudgetChoices/> : <BudgetSurprise/>)
      : lessonId === 7 ? (scene === 0 ? <InflationBasket/> : scene === 1 ? <InflationPrices/> : <InflationSavings/>)
      : lessonId === 103 ? (scene === 0 ? <SalaryOffer/> : scene === 1 ? <SalarySplit/> : <SalaryPayday/>)
      : lessonId === 10 ? (scene === 0 ? <InvestingRisk/> : scene === 1 ? <InvestingReturn/> : <InvestingDiversify/>)
      : lessonId === 9 ? (scene === 0 ? <FundPool/> : scene === 1 ? <FundNav/> : <FundContents/>)
      : lessonId === 8 ? (scene === 0 ? <SipMonths/> : scene === 1 ? <SipUnits/> : <SipValue/>)
      : lessonId === 107 ? (scene === 0 ? <CreditPurchase/> : scene === 1 ? <CreditStatement/> : <CreditRepayment/>)
      : lessonId === 109 ? (scene === 0 ? <EmiMonths/> : scene === 1 ? <EmiCost/> : <EmiTerm/>) : null}
  </div>;
}
