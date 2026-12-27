import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Calculator, ChevronDown, Landmark, Lightbulb, Moon, Percent, RotateCcw, ShoppingBasket, Sun, Target, TrendingUp, Wallet } from "lucide-react";

type InterestMode = "simple" | "compound";

const frequencies = [
  { value: 1, label: "Annually" },
  { value: 2, label: "Half-yearly" },
  { value: 4, label: "Quarterly" },
  { value: 12, label: "Monthly" },
  { value: 365, label: "Daily (365 periods/year)" },
];

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const compactCurrency = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1,
});
const money = (value: number) => currency.format(Math.abs(value) < .005 ? 0 : value);
const chartMoney = (value: number) => value >= 1e13
  ? "₹" + value.toExponential(1)
  : compactCurrency.format(value);
const numberFrom = (value: string) => value.trim() === "" ? Number.NaN : Number(value);

function durationLabel(totalMonths: number) {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return [years ? `${years}y` : "", months ? `${months}m` : ""].filter(Boolean).join(" ") || "Start";
}

function fullDuration(totalMonths: number) {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  return [years ? `${years} year${years === 1 ? "" : "s"}` : "", months ? `${months} month${months === 1 ? "" : "s"}` : ""].filter(Boolean).join(" and ") || "0 months";
}

// Educational fixed-rate models. Fractional periods use a fractional
// exponent, not any lender's or bank's partial-period/day-count policy.
function projectInterest(principal: number, annualRate: number, months: number, frequency: number) {
  const t = months / 12;
  const r = annualRate / 100;
  const simpleInterest = principal * r * t;
  const compoundInterest = principal * Math.expm1(frequency * t * Math.log1p(r / frequency));
  return {
    simpleInterest,
    compoundInterest,
    simpleTotal: principal + simpleInterest,
    compoundTotal: principal + compoundInterest,
  };
}

function NumberField({ id, label, value, onChange, min, max, step = "any", unit, error }: {
  id: string; label: string; value: string; onChange: (value: string) => void;
  min: number; max: number; step?: string | number; unit?: string; error?: string;
}) {
  return (
    <div className="lab-field">
      <label htmlFor={id}>{label}</label>
      <div className={`lab-input-wrap ${error ? "lab-invalid" : ""}`}>
        {unit === "₹" && <span aria-hidden="true">₹</span>}
        <input id={id} type="number" min={min} max={max} step={step} inputMode={step === 1 ? "numeric" : "decimal"}
          value={value} onChange={(event) => onChange(event.target.value)}
          aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined} />
        {unit && unit !== "₹" && <span aria-hidden="true">{unit}</span>}
      </div>
      {error && <p id={id + "-error"} className="lab-field-error">{error}</p>}
    </div>
  );
}

function GrowthChart({ principal, rate, months, frequency, mode }: {
  principal: number; rate: number; months: number; frequency: number; mode: InterestMode;
}) {
  const checkpoints = [...new Set([0, .25, .5, .75, 1].map((fraction) => Math.round(months * fraction)))];
  const snapshots = checkpoints.map((month) => {
    const result = projectInterest(principal, rate, month, frequency);
    const interest = mode === "simple" ? result.simpleInterest : result.compoundInterest;
    return { month, interest, total: principal + interest };
  });
  const scale = Math.max(1, ...snapshots.map((entry) => entry.total));
  return (
    <div className="lab-chart-wrap">
      <div className="lab-chart-legend"><span><i style={{ background: "#8dc6a6" }} /> Starting amount</span><span><i style={{ background: "#e3f17e" }} /> Interest growth</span></div>
      <div className="lab-chart" style={{ gridTemplateColumns: `repeat(${snapshots.length}, minmax(0, 1fr))` }} role="img" aria-label={`Modeled ${mode} interest growth: ${snapshots.map((s) => `${durationLabel(s.month)} ${money(s.total)}`).join(", ")}`}>
        {snapshots.map((entry) => (
          <div className="lab-chart-column" key={entry.month}>
            <strong>{chartMoney(entry.total)}</strong>
            <div className="lab-chart-height" aria-hidden="true">
              <div className="lab-chart-bar" style={{ height: `${entry.total / scale * 100}%` }}>
                {entry.interest > 0 && <div className="lab-interest-segment" style={{ flexGrow: entry.interest / entry.total }} />}
                {principal > 0 && <div className="lab-principal-segment" style={{ flexGrow: principal / entry.total }} />}
              </div>
            </div>
            <span>{durationLabel(entry.month)}</span>
          </div>
        ))}
      </div>
      <p className="lab-chart-note">{months === 0 ? "The selected duration is zero; no interest accrues." : principal === 0 ? "A zero starting amount produces zero interest in this model." : "Each column shows the modeled total at a point in the selected duration."}</p>
    </div>
  );
}

type SipTiming = "end" | "start";

// A fixed effective annual return, converted to its equivalent monthly rate.
// Contributions are made either at the end or beginning of each month.
// There is no starting lump sum; no fees, taxes, inflation or variable returns.
function projectSip(contribution: number, annualReturn: number, months: number, timing: SipTiming) {
  const monthlyRate = Math.expm1(Math.log1p(annualReturn / 100) / 12);
  const totalContributed = contribution * months;
  const ordinaryValue = monthlyRate === 0
    ? totalContributed
    : contribution * Math.expm1(months * Math.log1p(monthlyRate)) / monthlyRate;
  const value = months === 0 ? 0 : ordinaryValue * (timing === "start" ? 1 + monthlyRate : 1);
  return { totalContributed, value, change: value - totalContributed, monthlyRate };
}

function SipGrowthChart({ contribution, rate, months, timing }: {
  contribution: number; rate: number; months: number; timing: SipTiming;
}) {
  const checkpoints = [...new Set([0, .25, .5, .75, 1].map((fraction) => Math.round(months * fraction)))];
  const snapshots = checkpoints.map((month) => ({ month, ...projectSip(contribution, rate, month, timing) }));
  const scale = Math.max(1, ...snapshots.flatMap((item) => [item.totalContributed, item.value]));
  return (
    <div className="lab-chart-wrap">
      <div className="lab-chart-legend"><span><i style={{ background: "#8dc6a6" }} /> Contributions</span><span><i style={{ background: "#cbb7f3" }} /> Modeled value</span></div>
      <div className="lab-chart sip-chart" style={{ gridTemplateColumns: `repeat(${snapshots.length}, minmax(0, 1fr))` }} role="img" aria-label={`SIP timeline: ${snapshots.map((s) => `${durationLabel(s.month)} contributions ${money(s.totalContributed)}, modeled value ${money(s.value)}`).join("; ")}`}>
        {snapshots.map((entry) => (
          <div className="lab-chart-column" key={entry.month}>
            <strong title={money(entry.value)}>{chartMoney(entry.value)}</strong>
            <div className="lab-chart-height sip-bars" aria-hidden="true">
              <div className="sip-chart-contributed" style={{ height: `${entry.totalContributed / scale * 100}%` }} />
              <div className="sip-chart-value" style={{ height: `${entry.value / scale * 100}%` }} />
            </div>
            <span>{durationLabel(entry.month)}</span>
          </div>
        ))}
      </div>
      <p className="lab-chart-note">The green bars show how much you contribute. Purple bars show the hypothetical value at each point, including gains or losses.</p>
    </div>
  );
}

function SipCalculator() {
  const [contributionInput, setContributionInput] = useState("5000");
  const [rateInput, setRateInput] = useState("10");
  const [yearsInput, setYearsInput] = useState("10");
  const [monthsInput, setMonthsInput] = useState("0");
  const [timing, setTiming] = useState<SipTiming>("end");

  const contribution = numberFrom(contributionInput);
  const rate = numberFrom(rateInput);
  const years = numberFrom(yearsInput);
  const months = numberFrom(monthsInput);
  const totalMonths = 12 * years + months;
  const contributionError = !Number.isFinite(contribution) || contribution < 0 || contribution > 1000000 ? "Enter a monthly amount from ₹0 to ₹10 lakh." : "";
  const rateError = !Number.isFinite(rate) || rate < -50 || rate > 50 ? "Enter a hypothetical annual return from −50% to 50%." : "";
  const yearsError = !Number.isInteger(years) || years < 0 || years > 50 ? "Enter 0–50 whole years." : "";
  const monthsError = !Number.isInteger(months) || months < 0 || months > 11 ? "Enter 0–11 whole months." : "";
  const durationError = !yearsError && !monthsError && totalMonths > 600 ? "The total duration cannot exceed 50 years." : "";
  const valid = !contributionError && !rateError && !yearsError && !monthsError && !durationError;
  const projection = valid ? projectSip(contribution, rate, totalMonths, timing) : null;
  const endValue = valid ? projectSip(contribution, rate, totalMonths, "end").value : 0;
  const startValue = valid ? projectSip(contribution, rate, totalMonths, "start").value : 0;
  const tableMonths = valid ? [...new Set([0, ...Array.from({ length: Math.floor(totalMonths / 12) }, (_, i) => (i + 1) * 12), totalMonths])] : [];
  const changeLabel = !projection || Math.abs(projection.change) < .005 ? "Modeled change" : projection.change > 0 ? "Modeled gain" : "Modeled loss";

  function resetExample() {
    setContributionInput("5000"); setRateInput("10"); setYearsInput("10"); setMonthsInput("0"); setTiming("end");
  }

  return (
    <section className="lab-workspace sip-workspace" aria-label="SIP calculator">
      <div className="lab-controls-column">
        <div className="lab-panel lab-controls-panel">
          <div className="lab-tool-header">
            <div><h2>Set your assumptions</h2><p>Try changing the amount, timing or hypothetical return.</p></div>
            <span className="lab-icon sip-icon"><TrendingUp size={24} /></span>
          </div>
          <div className="lab-fields">
            <div>
              <NumberField id="sip-contribution" label="Monthly contribution (₹)" value={contributionInput} onChange={setContributionInput} min={0} max={1000000} unit="₹" error={contributionError} />
              <div className="lab-shortcuts" aria-label="Example monthly contributions">
                {[1000, 2500, 5000, 10000].map((amount) => <button type="button" key={amount} aria-pressed={contribution === amount} onClick={() => setContributionInput(String(amount))}>{money(amount)}</button>)}
              </div>
            </div>
            <div>
              <NumberField id="sip-return" label="Hypothetical annual return (%)" value={rateInput} onChange={setRateInput} min={-50} max={50} unit="%" error={rateError} />
              <div className="sip-rate-slider">
                <input type="range" min={-50} max={50} step={.5} value={rateError ? 0 : rate} aria-label="Adjust hypothetical annual return" onChange={(event) => setRateInput(event.target.value)} />
                <div aria-hidden="true"><span>−50%</span><span>0%</span><span>50%</span></div>
              </div>
              <p className="lab-hint">Try a negative or zero return as well as growth. The same return is used throughout this model.</p>
            </div>
            <div>
              <p className="lab-duration-label">Investment period</p>
              <div className="lab-duration">
                <NumberField id="sip-years" label="Investment years" value={yearsInput} onChange={setYearsInput} min={0} max={50} step={1} error={yearsError} />
                <NumberField id="sip-months" label="Additional months" value={monthsInput} onChange={setMonthsInput} min={0} max={11} step={1} error={monthsError} />
              </div>
              {durationError && <p className="lab-field-error" role="alert">{durationError}</p>}
              <div className="lab-shortcuts" aria-label="Quick SIP investment periods">
                {[1, 5, 10, 20].map((y) => <button type="button" key={y} aria-pressed={years === y && months === 0} onClick={() => { setYearsInput(String(y)); setMonthsInput("0"); }}>{y} {y === 1 ? "year" : "years"}</button>)}
              </div>
            </div>
            <div>
              <label className="lab-select-label" htmlFor="sip-timing">When is each contribution made?</label>
              <select className="lab-select" id="sip-timing" value={timing} onChange={(event) => setTiming(event.target.value as SipTiming)}>
                <option value="end">End of the month</option>
                <option value="start">Beginning of the month</option>
              </select>
              <p className="lab-hint">Beginning-of-month contributions are exposed to one extra month of the modeled return.</p>
            </div>
          </div>
          <div className="lab-controls-footer">
            <button type="button" onClick={resetExample}><RotateCcw size={16} /> Reset SIP example</button>
            <span>Changes update the model live.</span>
          </div>
        </div>
        <div className="lab-panel lab-explanation">
          <h2>Small amounts, over time.</h2>
          <p className="lab-section-copy">A systematic investment plan (SIP) is a method of contributing regularly, not an investment product or a guaranteed return.</p>
          <div className="lab-formula sip-formula">
            <span className="lab-formula-label"><Lightbulb size={17} /> The monthly contribution model</span>
            <strong>FV = P × ((1 + m)<sup>n</sup> − 1) / m{timing === "start" && " × (1 + m)"}</strong>
            <p>P = monthly contribution · n = number of contributions · m = effective monthly return, calculated as (1 + annual return)<sup>1/12</sup> − 1. At zero return, FV = P × n.</p>
          </div>
          <p className="lab-explain">Every contribution increases the amount invested. In a fixed-return model, earlier contributions spend longer in the investment. Depending on the return, that can mean more gains or more losses.</p>
          <Link to="/learn" className="lab-learn-link">Revisit the SIP lesson <ArrowRight size={17} /></Link>
          <p className="lab-assumptions">Educational illustration using constant monthly contributions and a fixed effective annual return, converted to an equivalent monthly rate. Actual mutual fund values fluctuate; this model does not include fees, taxes, inflation, withdrawals or volatility. Returns are not guaranteed.</p>
        </div>
      </div>
      <div className="lab-results">
        <div className="lab-results-top" aria-live="polite" aria-atomic="true">
          {projection ? <>
            <div className="lab-result-card sip-result-card">
              <div className="lab-result-heading"><p>Modeled final value · SIP</p><span className="lab-result-coin" aria-hidden="true">₹</span></div>
              <p className="lab-total" data-testid="sip-total">{money(projection.value)}</p>
              <p className="lab-result-subtitle">After {fullDuration(totalMonths)} at {rate}% effective annual return</p>
              <div className="lab-result-breakdown">
                <div><p>Total contributions</p><strong data-testid="sip-contributed">{money(projection.totalContributed)}</strong></div>
                <div><p>{changeLabel}</p><strong data-testid="sip-change" className={projection.change < -.005 ? "sip-loss" : undefined}>{money(projection.change)}</strong></div>
              </div>
              {projection.change < -.005 && <p className="sip-loss-note">This scenario ends below the amount contributed.</p>}
            </div>
            <div className="lab-comparison">
              <h3>Same contribution. Different timing.</h3>
              <div className="lab-comparison-grid">
                <div><p>End of month</p><strong data-testid="sip-end-value">{money(endValue)}</strong></div>
                <div><p>Beginning of month</p><strong data-testid="sip-start-value">{money(startValue)}</strong></div>
              </div>
              <p className="lab-comparison-copy">{Math.abs(startValue - endValue) < .005 ? "The timing produces identical modeled values at this precision." : <>Starting each contribution one month earlier results in <strong>{money(Math.abs(startValue - endValue))} {startValue > endValue ? "more" : "less"}</strong> in this fixed-return example.</>}</p>
            </div>
          </> : <div className="lab-result-empty"><Calculator size={30} /><h3>Check your SIP inputs.</h3><p>Enter a valid contribution, return and investment period to continue the simulation.</p></div>}
        </div>
        <div className="lab-panel lab-growth">
          <h2>Watch the contributions add up.</h2>
          <p className="lab-section-copy">Compare the amount contributed with modeled investment value.</p>
          {projection ? <>
            <SipGrowthChart contribution={contribution} rate={rate} months={totalMonths} timing={timing} />
            <details className="lab-table-details">
              <summary>View yearly contributions and values</summary>
              <div className="lab-table-scroll">
                <table className="lab-table sip-table">
                  <thead><tr><th scope="col">Time</th><th scope="col">Contributed</th><th scope="col">Modeled value</th><th scope="col">Gain / loss</th></tr></thead>
                  <tbody>{tableMonths.map((month) => {
                    const result = projectSip(contribution, rate, month, timing);
                    return <tr key={month}><td>{durationLabel(month)}</td><td>{money(result.totalContributed)}</td><td>{money(result.value)}</td><td>{money(result.change)}</td></tr>;
                  })}</tbody>
                </table>
              </div>
            </details>
          </> : <p className="lab-chart-note">The timeline will appear when the inputs are valid.</p>}
        </div>
      </div>
    </section>
  );
}

// Fixed nominal annual interest, monthly reducing-balance installments.
// The closed-form remaining balance avoids compounding floating-point
// rounding errors across a long loan schedule. Model values are unrounded.
function projectEmi(principal: number, annualRate: number, months: number) {
  const monthlyRate = annualRate / 1200;
  const logFactor = Math.log1p(monthlyRate);
  const denominator = -Math.expm1(-months * logFactor);
  const payment = monthlyRate === 0 ? principal / months : principal * (monthlyRate / denominator);
  function balanceAt(month: number) {
    if (month <= 0) return principal;
    if (month >= months) return 0;
    return monthlyRate === 0
      ? principal * (months - month) / months
      : principal * (-Math.expm1(-(months - month) * logFactor) / denominator);
  }
  function period(begin: number, end: number) {
    const paid = payment * (end - begin);
    const principalPaid = monthlyRate === 0 ? paid : Math.max(0, balanceAt(begin) - balanceAt(end));
    return { paid, principalPaid, interestPaid: Math.max(0, paid - principalPaid), balance: balanceAt(end) };
  }
  const totalRepayment = monthlyRate === 0 ? principal : Math.max(principal, payment * months);
  return { payment, totalRepayment, totalInterest: Math.max(0, totalRepayment - principal), balanceAt, period };
}

type EmiProjection = ReturnType<typeof projectEmi>;

function EmiBalanceChart({ principal, months, projection }: { principal: number; months: number; projection: EmiProjection }) {
  const checkpoints = [...new Set([0, .25, .5, .75, 1].map((fraction) => Math.round(months * fraction)))];
  const snapshots = checkpoints.map((month) => ({ month, balance: projection.balanceAt(month) }));
  return (
    <div className="lab-chart-wrap">
      <div className="lab-chart-legend"><span><i style={{ background: "#e9a986" }} /> Outstanding principal</span><span><i style={{ background: "#8dc6a6" }} /> Principal repaid</span></div>
      <div className="lab-chart" style={{ gridTemplateColumns: `repeat(${snapshots.length}, minmax(0, 1fr))` }} role="img" aria-label={`Loan balance over time: ${snapshots.map((s) => `${durationLabel(s.month)} ${money(s.balance)} outstanding, ${money(principal - s.balance)} principal repaid`).join("; ")}`}>
        {snapshots.map(({month, balance}) => (
          <div className="lab-chart-column" key={month}>
            <strong title={money(balance)}>{chartMoney(balance)}</strong>
            <div className="lab-chart-height" aria-hidden="true">
              <div className="lab-chart-bar emi-balance-bar" style={{ height: principal > 0 ? "100%" : "0%" }}>
                {balance > 0 && <div className="emi-balance-segment" style={{ flexGrow: balance / principal }} />}
                {principal - balance > 0 && <div className="lab-principal-segment" style={{ flexGrow: (principal - balance) / principal }} />}
              </div>
            </div>
            <span>{durationLabel(month)}</span>
          </div>
        ))}
      </div>
      <p className="lab-chart-note">Each bar represents the original loan principal. As payments are made, the outstanding amount falls and the repaid portion grows.</p>
    </div>
  );
}

function EmiPaymentSplit({ title, period }: { title: string; period: ReturnType<EmiProjection["period"]> }) {
  const total = period.principalPaid + period.interestPaid;
  return (
    <div className="emi-split">
      <h4>{title}</h4>
      <div className="emi-split-bar" role="img" aria-label={`${title}: ${money(period.principalPaid)} principal and ${money(period.interestPaid)} interest`}>
        {total > 0 && <>
          <span style={{ width: `${period.principalPaid / total * 100}%`, background: "#8dc6a6" }} />
          <span style={{ width: `${period.interestPaid / total * 100}%`, background: "#e9a986" }} />
        </>}
      </div>
      <div className="emi-split-labels"><span><i style={{ background: "#8dc6a6" }} /> Principal <strong>{money(period.principalPaid)}</strong></span><span><i style={{ background: "#e9a986" }} /> Interest <strong>{money(period.interestPaid)}</strong></span></div>
    </div>
  );
}

function EmiCalculator() {
  const [amountInput, setAmountInput] = useState("500000");
  const [rateInput, setRateInput] = useState("10");
  const [yearsInput, setYearsInput] = useState("5");
  const [monthsInput, setMonthsInput] = useState("0");
  const [scheduleInterval, setScheduleInterval] = useState<"yearly" | "monthly">("yearly");

  const principal = numberFrom(amountInput);
  const rate = numberFrom(rateInput);
  const years = numberFrom(yearsInput);
  const extraMonths = numberFrom(monthsInput);
  const months = 12 * years + extraMonths;
  const amountError = !Number.isFinite(principal) || principal < 0 || principal > 10000000 ? "Enter a loan amount from ₹0 to ₹1 crore." : "";
  const rateError = !Number.isFinite(rate) || rate < 0 || rate > 50 ? "Enter an annual rate from 0% to 50%." : "";
  const yearsError = !Number.isInteger(years) || years < 0 || years > 50 ? "Enter 0–50 whole years." : "";
  const monthsError = !Number.isInteger(extraMonths) || extraMonths < 0 || extraMonths > 11 ? "Enter 0–11 whole months." : "";
  const durationError = !yearsError && !monthsError && (months < 1 || months > 600) ? "Choose a loan tenure from 1 month to 50 years." : "";
  const valid = !amountError && !rateError && !yearsError && !monthsError && !durationError;
  const projection = valid ? projectEmi(principal, rate, months) : null;
  const interval = scheduleInterval === "yearly" ? 12 : 1;
  const schedule = projection ? Array.from({ length: Math.ceil(months / interval) }, (_, index) => {
    const begin = index * interval;
    const end = Math.min(months, begin + interval);
    const label = scheduleInterval === "monthly" ? `Month ${end}` : `Year ${index + 1}${end - begin < 12 ? ` (${end - begin} mo)` : ""}`;
    return { label, end, ...projection.period(begin, end) };
  }) : [];

  function resetExample() {
    setAmountInput("500000"); setRateInput("10"); setYearsInput("5"); setMonthsInput("0"); setScheduleInterval("yearly");
  }

  return (
    <section className="lab-workspace emi-workspace" aria-label="EMI calculator">
      <div className="lab-controls-column">
        <div className="lab-panel lab-controls-panel">
          <div className="lab-tool-header">
            <div><h2>Set your loan assumptions</h2><p>Change the amount, interest rate and repayment duration.</p></div>
            <span className="lab-icon emi-icon"><Landmark size={24} /></span>
          </div>
          <div className="lab-fields">
            <div>
              <NumberField id="emi-amount" label="Loan amount (₹)" value={amountInput} onChange={setAmountInput} min={0} max={10000000} unit="₹" error={amountError} />
              <div className="lab-shortcuts" aria-label="Example loan amounts">
                {[100000, 500000, 1000000, 2500000].map((amount) => <button type="button" key={amount} aria-pressed={principal === amount} onClick={() => setAmountInput(String(amount))}>{money(amount)}</button>)}
              </div>
            </div>
            <div>
              <NumberField id="emi-rate" label="Annual interest rate (%)" value={rateInput} onChange={setRateInput} min={0} max={50} unit="%" error={rateError} />
              <div className="sip-rate-slider">
                <input type="range" min={0} max={50} step={.25} value={rateError ? 0 : rate} aria-label="Adjust annual loan interest rate" onChange={(event) => setRateInput(event.target.value)} />
                <div aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span></div>
              </div>
              <p className="lab-hint">The model assumes a fixed nominal annual rate, divided by 12 to get the monthly rate.</p>
            </div>
            <div>
              <p className="lab-duration-label">Loan tenure</p>
              <div className="lab-duration">
                <NumberField id="emi-years" label="Loan years" value={yearsInput} onChange={setYearsInput} min={0} max={50} step={1} error={yearsError} />
                <NumberField id="emi-months" label="Extra loan months" value={monthsInput} onChange={setMonthsInput} min={0} max={11} step={1} error={monthsError} />
              </div>
              {durationError && <p className="lab-field-error" role="alert">{durationError}</p>}
              <div className="lab-shortcuts" aria-label="Quick loan tenures">
                {[1, 3, 5, 10, 20].map((y) => <button type="button" key={y} aria-pressed={years === y && extraMonths === 0} onClick={() => { setYearsInput(String(y)); setMonthsInput("0"); }}>{y} {y === 1 ? "year" : "years"}</button>)}
              </div>
              <p className="lab-hint">Try a shorter or longer tenure and compare both the monthly EMI and the total interest.</p>
            </div>
          </div>
          <div className="lab-controls-footer">
            <button type="button" onClick={resetExample}><RotateCcw size={16} /> Reset EMI example</button>
            <span>Changes update the model live.</span>
          </div>
        </div>
        <div className="lab-panel lab-explanation">
          <h2>Where does each EMI go?</h2>
          <p className="lab-section-copy">An equated monthly installment (EMI) is a scheduled loan payment that covers principal and interest.</p>
          <div className="lab-formula emi-formula">
            <span className="lab-formula-label"><Lightbulb size={17} /> Fixed-rate reducing-balance model</span>
            <strong>EMI = P × r × (1 + r)<sup>n</sup> / ((1 + r)<sup>n</sup> − 1)</strong>
            <p>P = loan principal · r = monthly rate (annual percentage ÷ 1200) · n = number of monthly payments. At zero interest, EMI = P / n.</p>
          </div>
          <p className="lab-explain">Interest is calculated on the unpaid principal each month. With a positive fixed rate, the interest portion generally falls as the balance reduces, so more of the same EMI goes toward principal. Extending the tenure lowers the monthly payment for the same loan and positive rate, but increases total interest.</p>
          <Link to="/learn" className="lab-learn-link">Revisit the interest lessons <ArrowRight size={17} /></Link>
          <p className="lab-assumptions">Educational illustration only. Assumes fixed interest on a reducing balance, equal end-of-month repayments and no fees, taxes, insurance, prepayments or rate changes. Values are calculated at full precision and rounded for display; actual lender schedules may differ. This is not a loan quotation.</p>
        </div>
      </div>
      <div className="lab-results">
        <div className="lab-results-top" aria-live="polite" aria-atomic="true">
          {projection ? <>
            <div className="lab-result-card emi-result-card">
              <div className="lab-result-heading"><p>Modeled monthly EMI</p><span className="lab-result-coin" aria-hidden="true">₹</span></div>
              <p className="lab-total" data-testid="emi-payment">{money(projection.payment)}</p>
              <p className="lab-result-subtitle">{fullDuration(months)} of repayments at {rate}% annual interest</p>
              <div className="lab-result-breakdown">
                <div><p>Loan principal</p><strong data-testid="emi-principal">{money(principal)}</strong></div>
                <div><p>Total interest</p><strong data-testid="emi-interest">{money(projection.totalInterest)}</strong></div>
              </div>
              <div className="emi-repayment-total"><span>Total repayment</span><strong data-testid="emi-total">{money(projection.totalRepayment)}</strong></div>
            </div>
            <div className="lab-comparison emi-payment-comparison">
              <h3>Same EMI. Different split.</h3>
              <EmiPaymentSplit title="First payment" period={projection.period(0, 1)} />
              <EmiPaymentSplit title="Final payment" period={projection.period(months - 1, months)} />
              <p className="lab-comparison-copy">{principal === 0 ? "A zero loan amount has no repayment or interest." : rate === 0 ? "At zero interest, every payment goes entirely toward principal." : months === 1 ? "With a one-month tenure, the first and final payments are the same." : "As the balance falls, less of each payment goes to interest and more goes toward paying off the loan."}</p>
            </div>
          </> : <div className="lab-result-empty"><Calculator size={30} /><h3>Check your EMI inputs.</h3><p>Enter a valid loan amount, rate and tenure to see the repayment model.</p></div>}
        </div>
        <div className="lab-panel lab-growth">
          <h2>Watch the balance shrink.</h2>
          <p className="lab-section-copy">See how much loan principal is left at each point in the repayment period.</p>
          {projection ? <>
            <EmiBalanceChart principal={principal} months={months} projection={projection} />
            <details className="lab-table-details">
              <summary>View repayment schedule</summary>
              <div className="lab-shortcuts emi-schedule-switch" aria-label="Repayment schedule interval">
                <button type="button" aria-pressed={scheduleInterval === "yearly"} onClick={() => setScheduleInterval("yearly")}>Yearly</button>
                <button type="button" aria-pressed={scheduleInterval === "monthly"} onClick={() => setScheduleInterval("monthly")}>Monthly</button>
              </div>
              <div className="lab-table-scroll">
                <table className="lab-table emi-table">
                  <thead><tr><th scope="col">Period</th><th scope="col">Paid</th><th scope="col">Principal</th><th scope="col">Interest</th><th scope="col">Balance left</th></tr></thead>
                  <tbody>{schedule.map((row) => <tr key={row.end}><td>{row.label}</td><td>{money(row.paid)}</td><td>{money(row.principalPaid)}</td><td>{money(row.interestPaid)}</td><td>{money(row.balance)}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="lab-chart-note">Figures use the full-precision model, so rounded amounts in individual rows may not add up exactly.</p>
            </details>
          </> : <p className="lab-chart-note">The repayment timeline will appear when all inputs are valid.</p>}
        </div>
      </div>
    </section>
  );
}

// Constant effective annual inflation. Future prices and today's purchasing
// power of the unchanged nominal amount are reciprocal calculations.
function projectInflation(amount: number, annualRate: number, months: number) {
  const exponent = months / 12 * Math.log1p(annualRate / 100);
  const factor = Math.exp(exponent);
  return {
    futureCost: amount * factor,
    purchasingPower: amount / factor,
    priceChange: amount * Math.expm1(exponent),
    purchasingPowerChange: amount * Math.expm1(-exponent),
  };
}

type TimelinePoint = { month: number; first: number; second: number };
function TwoSeriesChart({ points, firstLabel, secondLabel, firstColor, secondColor, labelSeries = "second", note }: {
  points: TimelinePoint[]; firstLabel: string; secondLabel: string; firstColor: string; secondColor: string; labelSeries?: "first" | "second"; note: string;
}) {
  const scale = Math.max(1, ...points.flatMap((point) => [point.first, point.second]));
  return (
    <div className="lab-chart-wrap">
      <div className="lab-chart-legend"><span><i style={{ background: firstColor }} /> {firstLabel}</span><span><i style={{ background: secondColor }} /> {secondLabel}</span></div>
      <div className="lab-chart sip-chart" style={{ gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))` }} role="img" aria-label={points.map((point) => `${durationLabel(point.month)}: ${firstLabel} ${money(point.first)}, ${secondLabel} ${money(point.second)}`).join("; ")}>
        {points.map((point) => (
          <div className="lab-chart-column" key={point.month}>
            <strong title={money(point[labelSeries])}>{chartMoney(point[labelSeries])}</strong>
            <div className="lab-chart-height sip-bars" aria-hidden="true">
              <div style={{ height: `${point.first / scale * 100}%`, background: firstColor }} />
              <div style={{ height: `${point.second / scale * 100}%`, background: secondColor }} />
            </div>
            <span>{durationLabel(point.month)}</span>
          </div>
        ))}
      </div>
      <p className="lab-chart-note">{note}</p>
    </div>
  );
}

function InflationCalculator() {
  const [amountInput, setAmountInput] = useState("10000");
  const [rateInput, setRateInput] = useState("6");
  const [yearsInput, setYearsInput] = useState("10");
  const [monthsInput, setMonthsInput] = useState("0");
  const amount = numberFrom(amountInput);
  const rate = numberFrom(rateInput);
  const years = numberFrom(yearsInput);
  const extraMonths = numberFrom(monthsInput);
  const months = 12 * years + extraMonths;
  const amountError = !Number.isFinite(amount) || amount < 0 || amount > 10000000 ? "Enter an amount from ₹0 to ₹1 crore." : "";
  const rateError = !Number.isFinite(rate) || rate < -20 || rate > 50 ? "Enter a hypothetical annual rate from −20% to 50%." : "";
  const yearsError = !Number.isInteger(years) || years < 0 || years > 50 ? "Enter 0–50 whole years." : "";
  const monthsError = !Number.isInteger(extraMonths) || extraMonths < 0 || extraMonths > 11 ? "Enter 0–11 whole months." : "";
  const durationError = !yearsError && !monthsError && months > 600 ? "The total duration cannot exceed 50 years." : "";
  const valid = !amountError && !rateError && !yearsError && !monthsError && !durationError;
  const projection = valid ? projectInflation(amount, rate, months) : null;
  const checkpoints = projection ? [...new Set([0, .25, .5, .75, 1].map((fraction) => Math.round(months * fraction)))] : [];
  const timeline = checkpoints.map((month) => {
    const result = projectInflation(amount, rate, month);
    return { month, first: result.futureCost, second: result.purchasingPower };
  });
  const tableMonths = projection ? [...new Set([0, ...Array.from({ length: Math.floor(months / 12) }, (_, index) => (index + 1) * 12), months])] : [];

  function resetExample() {
    setAmountInput("10000"); setRateInput("6"); setYearsInput("10"); setMonthsInput("0");
  }

  return (
    <section className="lab-workspace inflation-workspace" aria-label="Inflation simulator">
      <div className="lab-controls-column">
        <div className="lab-panel lab-controls-panel">
          <div className="lab-tool-header"><div><h2>Set your price assumptions</h2><p>Imagine a purchase today and see how its price could change.</p></div><span className="lab-icon inflation-icon"><ShoppingBasket size={24} /></span></div>
          <div className="lab-fields">
            <div>
              <NumberField id="inflation-amount" label="Today's price or amount (₹)" value={amountInput} onChange={setAmountInput} min={0} max={10000000} unit="₹" error={amountError} />
              <div className="lab-shortcuts" aria-label="Example prices">{[100, 1000, 10000, 100000].map((value) => <button type="button" key={value} aria-pressed={amount === value} onClick={() => setAmountInput(String(value))}>{money(value)}</button>)}</div>
            </div>
            <div>
              <NumberField id="inflation-rate" label="Hypothetical annual inflation (%)" value={rateInput} onChange={setRateInput} min={-20} max={50} unit="%" error={rateError} />
              <div className="sip-rate-slider">
                <input type="range" min={-20} max={50} step={.5} value={rateError ? 0 : rate} aria-label="Adjust annual inflation" onChange={(event) => setRateInput(event.target.value)} />
                <div aria-hidden="true"><span>−20%</span><span>50%</span></div>
              </div>
              <p className="lab-hint">Positive rates represent rising prices, while negative rates illustrate deflation. This is an assumption, not a current inflation reading or forecast.</p>
            </div>
            <div>
              <p className="lab-duration-label">Look ahead</p>
              <div className="lab-duration">
                <NumberField id="inflation-years" label="Inflation years" value={yearsInput} onChange={setYearsInput} min={0} max={50} step={1} error={yearsError} />
                <NumberField id="inflation-months" label="Extra inflation months" value={monthsInput} onChange={setMonthsInput} min={0} max={11} step={1} error={monthsError} />
              </div>
              {durationError && <p className="lab-field-error" role="alert">{durationError}</p>}
              <div className="lab-shortcuts" aria-label="Quick inflation periods">{[1, 5, 10, 20].map((y) => <button type="button" key={y} aria-pressed={years === y && extraMonths === 0} onClick={() => { setYearsInput(String(y)); setMonthsInput("0"); }}>{y} {y === 1 ? "year" : "years"}</button>)}</div>
            </div>
          </div>
          <div className="lab-controls-footer"><button type="button" onClick={resetExample}><RotateCcw size={16} /> Reset inflation example</button><span>Changes update the model live.</span></div>
        </div>
        <div className="lab-panel lab-explanation">
          <h2>Same rupees. Different buying power.</h2>
          <p className="lab-explain">Inflation means general prices rise over time. Your cash amount can stay exactly the same while the amount of goods and services it buys changes.</p>
          <div className="lab-formula inflation-formula">
            <span className="lab-formula-label"><Lightbulb size={17} /> A constant-rate model</span>
            <strong>Future price = P × (1 + i)<sup>t</sup></strong>
            <p>Purchasing power in today's rupees = P ÷ (1 + i)<sup>t</sup>. P = today's amount, i = assumed annual inflation as a decimal, t = time in years.</p>
          </div>
          <p className="lab-explain">The future price tells you the nominal amount needed to buy the same item. Purchasing power tells you what an unchanged amount would be worth in today's prices. These are different questions.</p>
          <Link to="/learn" className="lab-learn-link">Revisit the inflation lesson <ArrowRight size={17} /></Link>
          <p className="lab-assumptions">Educational illustration only. Assumes a constant effective annual inflation rate and uses fractional exponents for partial years. Actual inflation varies by period, region and category; individual prices may change differently.</p>
        </div>
      </div>
      <div className="lab-results">
        <div className="lab-results-top" aria-live="polite" aria-atomic="true">
          {projection ? <>
            <div className="lab-result-card inflation-result-card">
              <div className="lab-result-heading"><p>Modeled future price</p><span className="lab-result-coin" aria-hidden="true">₹</span></div>
              <p className="lab-total" data-testid="inflation-future">{money(projection.futureCost)}</p>
              <p className="lab-result-subtitle">After {fullDuration(months)} at {rate}% annual inflation</p>
              <div className="lab-result-breakdown">
                <div><p>Today's amount</p><strong>{money(amount)}</strong></div>
                <div><p>{projection.priceChange < -.005 ? "Price decrease" : "Price increase"}</p><strong data-testid="inflation-price-change">{money(Math.abs(projection.priceChange))}</strong></div>
              </div>
            </div>
            <div className="lab-comparison">
              <h3>What will that cash buy?</h3>
              <div className="lab-comparison-grid inflation-comparison"><div><p>Unchanged cash</p><strong>{money(amount)}</strong></div><div><p>Value in today's prices</p><strong data-testid="inflation-power">{money(projection.purchasingPower)}</strong></div></div>
              <p className="lab-comparison-copy">{Math.abs(projection.purchasingPowerChange) < .005 ? "Purchasing power is unchanged at this precision." : <><strong>{money(Math.abs(projection.purchasingPowerChange))}</strong> {projection.purchasingPowerChange < 0 ? "less purchasing power" : "more purchasing power"} in today's rupees under these assumptions.</>}</p>
            </div>
          </> : <div className="lab-result-empty"><Calculator size={30} /><h3>Check your inflation inputs.</h3><p>Enter a valid amount, inflation rate and duration to continue the simulation.</p></div>}
        </div>
        <div className="lab-panel lab-growth">
          <h2>See the price and buying power.</h2><p className="lab-section-copy">Same starting amount, two ways of understanding future money.</p>
          {projection ? <>
            <TwoSeriesChart points={timeline} firstLabel="Future price" secondLabel="Purchasing power" firstColor="#edc76b" secondColor="#8dc6a6" labelSeries="first" note="Yellow bars show the price of the original item. Green bars show what the unchanged cash amount could buy in today's rupees." />
            <details className="lab-table-details"><summary>View yearly price and purchasing power</summary><div className="lab-table-scroll"><table className="lab-table inflation-table"><thead><tr><th scope="col">Time</th><th scope="col">Future price</th><th scope="col">Purchasing power</th></tr></thead><tbody>{tableMonths.map((month) => {
              const result = projectInflation(amount, rate, month);
              return <tr key={month}><td>{durationLabel(month)}</td><td>{money(result.futureCost)}</td><td>{money(result.purchasingPower)}</td></tr>;
            })}</tbody></table></div></details>
          </> : <p className="lab-chart-note">The timeline will appear when the inputs are valid.</p>}
        </div>
      </div>
    </section>
  );
}

// End-of-month deposits, with a fixed effective annual growth assumption.
// Default is zero growth, so the goal is funded entirely by saving.
function projectSavingsGoal(target: number, initial: number, annualGrowth: number, months: number) {
  const logMonthly = Math.log1p(annualGrowth / 100) / 12;
  const monthlyRate = Math.expm1(logMonthly);
  function growth(month: number) { return Math.exp(logMonthly * month); }
  function annuity(month: number) { return monthlyRate === 0 ? month : Math.expm1(logMonthly * month) / monthlyRate; }
  const initialAtDeadline = initial * growth(months);
  const shortfall = Math.max(0, target - initialAtDeadline);
  // Round a required contribution UP to the nearest paisa, rather than
  // rounding down and displaying a contribution that misses the target.
  const monthlyContribution = Math.ceil(shortfall / annuity(months) * 100 - 1e-8) / 100;
  function at(month: number) {
    const paidIn = initial + monthlyContribution * month;
    const finalValue = initial * growth(month) + monthlyContribution * annuity(month);
    return { paidIn, finalValue, modeledGrowth: finalValue - paidIn };
  }
  return { monthlyContribution, zeroGrowthMonthly: Math.ceil(Math.max(0, target - initial) / months * 100 - 1e-8) / 100, ...at(months), at };
}

function SavingsGoalCalculator() {
  const [targetInput, setTargetInput] = useState("18000");
  const [savedInput, setSavedInput] = useState("6000");
  const [yearsInput, setYearsInput] = useState("0");
  const [monthsInput, setMonthsInput] = useState("6");
  const [rateInput, setRateInput] = useState("0");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const target = numberFrom(targetInput);
  const saved = numberFrom(savedInput);
  const rate = numberFrom(rateInput);
  const years = numberFrom(yearsInput);
  const extraMonths = numberFrom(monthsInput);
  const months = 12 * years + extraMonths;
  const targetError = !Number.isFinite(target) || target < .01 || target > 10000000 ? "Enter a target from ₹0.01 to ₹1 crore." : "";
  const savedError = !Number.isFinite(saved) || saved < 0 || saved > 10000000 ? "Enter existing savings from ₹0 to ₹1 crore." : "";
  const rateError = !Number.isFinite(rate) || rate < -30 || rate > 30 ? "Enter a hypothetical annual growth rate from −30% to 30%." : "";
  const yearsError = !Number.isInteger(years) || years < 0 || years > 50 ? "Enter 0–50 whole years." : "";
  const monthsError = !Number.isInteger(extraMonths) || extraMonths < 0 || extraMonths > 11 ? "Enter 0–11 whole months." : "";
  const durationError = !yearsError && !monthsError && (months < 1 || months > 600) ? "Choose a goal timeline from 1 month to 50 years." : "";
  const valid = !targetError && !savedError && !rateError && !yearsError && !monthsError && !durationError;
  const projection = valid ? projectSavingsGoal(target, saved, rate, months) : null;
  const progress = projection ? Math.min(100, saved / target * 100) : 0;
  const checkpoints = projection ? [...new Set([0, .25, .5, .75, 1].map((fraction) => Math.round(months * fraction)))] : [];
  const timeline = projection ? checkpoints.map((month) => {
    const result = projection.at(month);
    return { month, first: result.paidIn, second: result.finalValue };
  }) : [];
  const tableMonths = projection ? [...new Set([0, ...Array.from({ length: Math.floor(months / 12) }, (_, index) => (index + 1) * 12), months])] : [];

  function resetExample() {
    setTargetInput("18000"); setSavedInput("6000"); setYearsInput("0"); setMonthsInput("6"); setRateInput("0"); setAdvancedOpen(false);
  }
  function setPeriod(total: number) {
    setYearsInput(String(Math.floor(total / 12))); setMonthsInput(String(total % 12));
  }

  return (
    <section className="lab-workspace savings-workspace" aria-label="Savings goal calculator">
      <div className="lab-controls-column">
        <div className="lab-panel lab-controls-panel">
          <div className="lab-tool-header"><div><h2>Give your goal a number.</h2><p>Start from what you have and choose when you would like to reach the target.</p></div><span className="lab-icon savings-icon"><Target size={24} /></span></div>
          <div className="lab-fields">
            <div>
              <NumberField id="goal-target" label="Savings target (₹)" value={targetInput} onChange={setTargetInput} min={.01} max={10000000} unit="₹" error={targetError} />
              <div className="lab-shortcuts" aria-label="Example savings targets">{[18000, 50000, 100000, 500000].map((value) => <button type="button" key={value} aria-pressed={target === value} onClick={() => setTargetInput(String(value))}>{money(value)}</button>)}</div>
            </div>
            <NumberField id="goal-saved" label="Already saved (₹)" value={savedInput} onChange={setSavedInput} min={0} max={10000000} unit="₹" error={savedError} />
            <div>
              <p className="lab-duration-label">Time until the goal</p>
              <div className="lab-duration">
                <NumberField id="goal-years" label="Goal years" value={yearsInput} onChange={setYearsInput} min={0} max={50} step={1} error={yearsError} />
                <NumberField id="goal-months" label="Extra goal months" value={monthsInput} onChange={setMonthsInput} min={0} max={11} step={1} error={monthsError} />
              </div>
              {durationError && <p className="lab-field-error" role="alert">{durationError}</p>}
              <div className="lab-shortcuts" aria-label="Quick savings timelines">{[3, 6, 12, 24, 60].map((value) => <button type="button" key={value} aria-pressed={months === value} onClick={() => setPeriod(value)}>{value < 12 ? `${value} months` : `${value / 12} ${value === 12 ? "year" : "years"}`}</button>)}</div>
            </div>
            <div className="goal-advanced">
              <button type="button" className="goal-advanced-toggle" aria-expanded={advancedOpen} aria-controls="goal-growth-inputs" onClick={() => setAdvancedOpen(!advancedOpen)}><span>Optional growth assumption</span><span>{rateError ? "Check rate" : `${rate}% a year`} <ChevronDown size={16} className={advancedOpen ? "goal-chevron-open" : ""} /></span></button>
              <div id="goal-growth-inputs" hidden={!advancedOpen}>
                <NumberField id="goal-growth" label="Hypothetical annual growth (%)" value={rateInput} onChange={setRateInput} min={-30} max={30} unit="%" error={rateError} />
                <p className="lab-hint">The default is 0%: deposits only. You can model gains or losses, but the growth of any real savings or investment is not guaranteed by this calculation.</p>
              </div>
            </div>
          </div>
          <div className="lab-controls-footer"><button type="button" onClick={resetExample}><RotateCcw size={16} /> Reset savings example</button><span>Changes update the model live.</span></div>
        </div>
        <div className="lab-panel lab-explanation">
          <h2>Make the goal measurable.</h2>
          <div className="lab-formula savings-formula">
            <span className="lab-formula-label"><Lightbulb size={17} /> The deposits-only model</span>
            <strong>Monthly saving = (Target − Saved) / Months</strong>
            <p>When growth is 0%, the remaining amount is spread evenly over the available months; if the goal is already covered, the required deposit is zero.</p>
          </div>
          <p className="lab-explain">With a nonzero growth assumption, existing savings and each end-of-month contribution are modeled separately using the equivalent monthly rate. The contribution is rounded up to the nearest paisa to meet the target under the model.</p>
          <Link to="/learn" className="lab-learn-link">Revisit the savings lesson <ArrowRight size={17} /></Link>
          <p className="lab-assumptions">A simulation, separate from your recorded goals. Assumes regular end-of-month contributions and a fixed effective annual growth rate; excludes fees, taxes, withdrawals and changes to the target price. The actual monthly amount you can afford and final value may differ.</p>
        </div>
      </div>
      <div className="lab-results">
        <div className="lab-results-top" aria-live="polite" aria-atomic="true">
          {projection ? <>
            <div className="lab-result-card savings-result-card">
              <div className="lab-result-heading"><p>Modeled monthly contribution needed</p><span className="lab-result-coin" aria-hidden="true">₹</span></div>
              <p className="lab-total" data-testid="savings-monthly">{money(projection.monthlyContribution)}</p>
              <p className="lab-result-subtitle">To reach {money(target)} in {fullDuration(months)} at {rate}% annual growth</p>
              <div className="lab-result-breakdown">
                <div><p>Additional deposits</p><strong data-testid="savings-deposits">{money(projection.monthlyContribution * months)}</strong></div>
                <div><p>{projection.modeledGrowth < -.005 ? "Modeled loss" : "Modeled growth"}</p><strong data-testid="savings-growth">{money(projection.modeledGrowth)}</strong></div>
              </div>
              <div className="emi-repayment-total"><span>Modeled final balance</span><strong data-testid="savings-final">{money(projection.finalValue)}</strong></div>
              {projection.monthlyContribution === 0 && <p className="goal-covered-note">No additional deposits are needed under the selected assumptions.</p>}
            </div>
            <div className="lab-comparison goal-progress">
              <h3>How far along are you today?</h3>
              <div className="goal-progress-labels"><strong>{money(saved)} saved</strong><span>Target {money(target)}</span></div>
              <div className="goal-progress-track" role="progressbar" aria-label="Savings goal progress now" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 10) / 10}><span style={{ width: `${progress}%` }} /></div>
              <p className="lab-comparison-copy">{saved >= target ? "Your existing savings already cover the target today." : <><strong>{money(target - saved)}</strong> left to reach the target today.</>}</p>
              {rate !== 0 && <div className="goal-zero-comparison"><span>Monthly amount at 0% growth</span><strong data-testid="savings-zero-monthly">{money(projection.zeroGrowthMonthly)}</strong></div>}
            </div>
          </> : <div className="lab-result-empty"><Calculator size={30} /><h3>Check your savings inputs.</h3><p>Enter a valid goal amount, existing savings and timeline to see the monthly contribution.</p></div>}
        </div>
        <div className="lab-panel lab-growth">
          <h2>Little by little.</h2><p className="lab-section-copy">See existing savings and regular deposits build toward the target.</p>
          {projection ? <>
            <TwoSeriesChart points={timeline} firstLabel="Money set aside" secondLabel="Modeled balance" firstColor="#8dc6a6" secondColor="#cbb7f3" note="Green bars show existing savings plus contributions. Purple bars show the modeled balance after the selected growth assumption." />
            <details className="lab-table-details"><summary>View yearly savings and balance</summary><div className="lab-table-scroll"><table className="lab-table savings-table"><thead><tr><th scope="col">Time</th><th scope="col">Set aside</th><th scope="col">Modeled balance</th><th scope="col">Target left</th></tr></thead><tbody>{tableMonths.map((month) => {
              const result = projection.at(month);
              return <tr key={month}><td>{durationLabel(month)}</td><td>{money(result.paidIn)}</td><td>{money(result.finalValue)}</td><td>{money(Math.max(0, target - result.finalValue))}</td></tr>;
            })}</tbody></table></div></details>
          </> : <p className="lab-chart-note">The timeline will appear when the inputs are valid.</p>}
        </div>
      </div>
    </section>
  );
}

// All five Stage 3 tools share a data-driven library and in-app detail views.
const calculatorGroups = [
  {
    title: "Grow your money.",
    tools: [
      { id: "interest", title: "Interest calculator", question: "What does time do to your money?", description: "Compare simple and compound interest, rates and compounding periods.", icon: Percent, color: "lime" },
      { id: "sip", title: "SIP calculator", question: "What can small monthly amounts become?", description: "Explore regular contributions and how hypothetical returns change their value.", icon: TrendingUp, color: "lavender" },
    ],
  },
  {
    title: "Plan your money.",
    tools: [
      { id: "emi", title: "EMI calculator", question: "What does borrowing actually cost?", description: "Explore monthly loan repayments and total interest.", icon: Landmark, color: "peach" },
      { id: "inflation", title: "Inflation simulator", question: "How far will a rupee go tomorrow?", description: "Discover how prices change purchasing power over time.", icon: ShoppingBasket, color: "yellow" },
      { id: "savings", title: "Savings goal calculator", question: "How do you get to your next goal?", description: "Work out a monthly saving target for a future expense.", icon: Target, color: "mint" },
    ],
  },
] as const;
type ToolId = (typeof calculatorGroups)[number]["tools"][number]["id"];
const detailCopy: Record<ToolId, string> = {
  interest: "Simple interest is based on the starting amount. Compound interest includes previous interest too. Compare the two with your own hypothetical numbers.",
  sip: "A systematic investment plan (SIP) means contributing a fixed amount regularly. See how the amount, time and hypothetical return affect the modeled value.",
  emi: "See the monthly repayment, total interest and how a fixed-rate reducing-balance loan is paid off over time.",
  inflation: "Explore how hypothetical price changes affect the future cost of something and the purchasing power of your money.",
  savings: "Turn a savings target into a monthly contribution. Explore different timelines and see what existing savings already cover.",
};
const allTools = calculatorGroups.flatMap((group) => [...group.tools]);

function CalculatorLibrary({ interestMode }: { interestMode: InterestMode }) {
  return (
    <div className="lab-library" aria-label="Calculator library">
      {calculatorGroups.map((group) => (
        <section className="lab-library-group" key={group.title} aria-label={group.title}>
          <div className="lab-library-heading"><h2>{group.title}</h2></div>
          <div className={`lab-library-grid ${group.tools.length === 3 ? "lab-library-grid-three" : ""}`}>
            {group.tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link key={tool.id} to={tool.id === "interest" ? `/money-lab?tool=interest&mode=${interestMode}` : `/money-lab?tool=${tool.id}`} className="lab-library-card lab-library-ready" data-tone={tool.color} aria-label={`Open ${tool.title}`}>
                  <div className="lab-library-card-top"><span className="lab-library-sticker" aria-hidden="true"><Icon size={31} strokeWidth={1.8} /></span></div>
                  <div className="lab-library-card-copy"><h3>{tool.title}</h3><p className="lab-library-question">{tool.question}</p><p className="lab-library-card-description">{tool.description}</p></div>
                  <span className="lab-library-open">Open calculator <ArrowRight size={19} /></span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function MoneyLab() {
  const [parameters, setParameters] = useSearchParams();
  const requestedTool = parameters.get("tool");
  const requestedMode = parameters.get("mode");
  // Support existing Learn deep links (?mode=simple / ?mode=compound).
  const selectedTool = allTools.find((tool) => tool.id === requestedTool)
    ?? (!requestedTool && (requestedMode === "simple" || requestedMode === "compound") ? allTools.find((tool) => tool.id === "interest") : undefined);
  const activeTool: ToolId | null = selectedTool?.id ?? null;
  const DetailIcon = selectedTool?.icon ?? Calculator;
  const [lastInterestMode, setLastInterestMode] = useState<InterestMode>(() => requestedMode === "simple" ? "simple" : "compound");
  const mode: InterestMode = requestedMode === "simple" || requestedMode === "compound" ? requestedMode : lastInterestMode;
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // A true in-app view change, with keyboard/screen-reader focus and no reload.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
  }, [activeTool]);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try { return localStorage.getItem("money101-theme") === "dark"; }
    catch { return false; }
  });
  const [principalInput, setPrincipalInput] = useState("10000");
  const [rateInput, setRateInput] = useState("10");
  const [yearsInput, setYearsInput] = useState("2");
  const [monthsInput, setMonthsInput] = useState("0");
  const [frequency, setFrequency] = useState(1);
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === "money101-theme") setIsDarkMode(event.newValue === "dark");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function toggleTheme() {
    const next = !isDarkMode;
    setIsDarkMode(next);
    try { localStorage.setItem("money101-theme", next ? "dark" : "light"); } catch { /* Works for this visit. */ }
  }
  function setMode(next: InterestMode) {
    setLastInterestMode(next);
    setParameters({ tool: "interest", mode: next }, { replace: true });
  }
  function resetExample() {
    setPrincipalInput("10000"); setRateInput("10"); setYearsInput("2"); setMonthsInput("0"); setFrequency(1);
  }

  const principal = numberFrom(principalInput);
  const rate = numberFrom(rateInput);
  const years = numberFrom(yearsInput);
  const months = numberFrom(monthsInput);
  const totalMonths = 12 * years + months;
  const principalError = !Number.isFinite(principal) || principal < 0 || principal > 10000000 ? "Enter an amount from ₹0 to ₹1 crore." : "";
  const rateError = !Number.isFinite(rate) || rate < 0 || rate > 50 ? "Enter an annual rate from 0% to 50%." : "";
  const yearsError = !Number.isInteger(years) || years < 0 || years > 50 ? "Enter 0–50 whole years." : "";
  const monthsError = !Number.isInteger(months) || months < 0 || months > 11 ? "Enter 0–11 whole months." : "";
  const durationError = !yearsError && !monthsError && totalMonths > 600 ? "The total duration cannot exceed 50 years." : "";
  const valid = !principalError && !rateError && !yearsError && !monthsError && !durationError;
  const projection = valid ? projectInterest(principal, rate, totalMonths, frequency) : null;
  const finalTotal = projection ? (mode === "simple" ? projection.simpleTotal : projection.compoundTotal) : 0;
  const interest = projection ? (mode === "simple" ? projection.simpleInterest : projection.compoundInterest) : 0;
  const gap = projection ? projection.compoundTotal - projection.simpleTotal : 0;
  const frequencyName = frequencies.find((item) => item.value === frequency)?.label ?? "Annually";
  const tableMonths = valid ? [...new Set([0, ...Array.from({ length: Math.floor(totalMonths / 12) }, (_, i) => (i + 1) * 12), totalMonths])] : [];
  const title = mode === "simple" ? "Simple interest" : "Compound interest";

  return (
    <div className="m101-lab" data-theme={isDarkMode ? "dark" : "light"}>
      <style>{`
        .m101-lab { min-height:100vh; color-scheme:light; --lab-bg:#faf7ef; --lab-paper:#fffefa; --lab-ink:#263528; --lab-muted:#626e60; --lab-line:#dedcd0; --lab-accent:#315c43; --lab-soft:#eaf3e9; --lab-track:#efeee5; --lab-button:#263528; --lab-button-ink:#fffefa; --lab-error:#a24f36; color:var(--lab-ink); background:var(--lab-bg); font-family:Inter,ui-sans-serif,system-ui,sans-serif; }
        .m101-lab[data-theme="dark"] { color-scheme:dark; --lab-bg:#17261f; --lab-paper:#24382d; --lab-ink:#f4f3e9; --lab-muted:#c3cdbf; --lab-line:#4b5f50; --lab-accent:#bde2c1; --lab-soft:#324d3b; --lab-track:#304335; --lab-button:#c6e9d5; --lab-button-ink:#20392d; --lab-error:#ffbc9e; }
        .m101-lab * { box-sizing:border-box; }
        .m101-lab a,.m101-lab button,.m101-lab select,.m101-lab input { -webkit-tap-highlight-color:transparent; }
        .m101-lab a:focus-visible,.m101-lab button:focus-visible,.m101-lab select:focus-visible,.m101-lab input:focus-visible,.m101-lab summary:focus-visible { outline:2px solid var(--lab-accent); outline-offset:3px; }
        .lab-shell { max-width:1180px; margin:0 auto; padding:0 32px; }
        .lab-header { background:var(--lab-paper); border-bottom:1px solid var(--lab-line); }
        .lab-header .lab-shell { display:flex; justify-content:space-between; align-items:center; gap:20px; min-height:76px; flex-wrap:wrap; padding-top:13px; padding-bottom:13px; }
        .lab-brand { font-size:25px; line-height:1; color:var(--lab-accent); font-weight:900; letter-spacing:-.07em; white-space:nowrap; }
        .lab-brand span { color:#de9256; }
        .lab-navigation { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
        .lab-navigation a,.lab-navigation .lab-current { display:flex; align-items:center; gap:6px; padding:9px 11px; font-size:13px; font-weight:750; color:var(--lab-muted); border-radius:10px; white-space:nowrap; }
        .lab-navigation a:hover,.lab-current { background:var(--lab-soft); color:var(--lab-accent)!important; }
        .lab-theme { width:40px; height:40px; display:grid; place-items:center; border:1px solid var(--lab-line); border-radius:50%; background:var(--lab-bg); color:var(--lab-ink); }
        .lab-theme:hover { background:var(--lab-soft); }
        .lab-main { padding-top:36px; padding-bottom:36px; }
        .lab-hero { display:flex; align-items:flex-end; justify-content:space-between; gap:22px; margin-bottom:27px; }
        .lab-hero h1 { font-size:clamp(41px,6.5vw,74px); letter-spacing:-.066em; line-height:1.02; font-weight:900; }
        .lab-hero h1 em { display:block; font-family:Georgia,serif; color:var(--lab-accent); font-weight:700; letter-spacing:-.055em; }
        .lab-hero p { color:var(--lab-muted); max-width:290px; line-height:1.65; font-size:15px; padding-bottom:3px; }
        .lab-workspace { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.04fr); align-items:start; gap:17px; }
        .lab-panel { background:var(--lab-paper); border:1px solid var(--lab-line); border-radius:22px; padding:24px; min-width:0; }
        .lab-tool-header { display:flex; justify-content:space-between; align-items:flex-start; gap:14px; margin-bottom:18px; }
        .lab-tool-header h2,.lab-growth h2,.lab-explanation h2 { font-size:24px; line-height:1.15; letter-spacing:-.045em; font-weight:900; }
        .lab-tool-header p,.lab-section-copy { font-size:13px; line-height:1.6; color:var(--lab-muted); margin-top:6px; }
        .lab-icon { flex-shrink:0; width:43px; height:43px; display:grid; place-items:center; background:#ded3fa; color:#263528; border:1px solid #263528; border-radius:12px; transform:rotate(-5deg); }
        .lab-switch { display:grid; grid-template-columns:1fr 1fr; gap:7px; background:var(--lab-track); border-radius:13px; padding:5px; margin-bottom:21px; }
        .lab-switch button { min-height:45px; padding:8px 10px; border-radius:10px; font-weight:800; font-size:13px; color:var(--lab-muted); border:1px solid transparent; line-height:1.3; }
        .lab-switch button[aria-pressed="true"] { background:var(--lab-paper); color:var(--lab-accent); border-color:var(--lab-line); box-shadow:0 2px 0 var(--lab-line); }
        .lab-fields { display:grid; gap:16px; }
        .lab-field { min-width:0; }
        .lab-field label,.lab-select-label,.lab-duration-label { display:block; margin-bottom:7px; font-size:13px; color:var(--lab-ink); font-weight:800; }
        .lab-field .lab-input-wrap { display:flex; align-items:center; border:1px solid var(--lab-line); border-radius:12px; background:var(--lab-bg); min-height:48px; padding:0 12px; gap:8px; color:var(--lab-muted); }
        .lab-input-wrap:focus-within { border-color:var(--lab-accent); }
        .lab-input-wrap span { font-size:16px; font-weight:850; }
        .lab-field input { width:100%; min-width:0; padding:11px 0; color:var(--lab-ink); background:transparent; font-weight:750; font-size:17px; border:0; font-variant-numeric:tabular-nums; }
        .lab-field input:focus { outline:none; }
        .lab-field input::-webkit-inner-spin-button { opacity:1; }
        .lab-field .lab-invalid { border-color:var(--lab-error); }
        .lab-field-error { font-size:12px; color:var(--lab-error); margin-top:6px; line-height:1.5; font-weight:700; }
        .lab-duration { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .lab-shortcuts { display:flex; flex-wrap:wrap; gap:7px; margin-top:8px; }
        .lab-shortcuts button { padding:6px 11px; border:1px solid var(--lab-line); color:var(--lab-accent); font-size:12px; font-weight:750; border-radius:8px; background:var(--lab-paper); }
        .lab-shortcuts button:hover,.lab-shortcuts button[aria-pressed="true"] { background:var(--lab-soft); border-color:var(--lab-accent); }
        .lab-select { color:var(--lab-ink); background:var(--lab-bg); border:1px solid var(--lab-line); padding:12px; border-radius:12px; width:100%; font-size:14px; min-height:46px; font-weight:700; }
        .lab-hint { font-size:12px; line-height:1.55; color:var(--lab-muted); margin-top:6px; }
        .lab-controls-footer { display:flex; justify-content:space-between; align-items:center; gap:10px; border-top:1px solid var(--lab-line); margin-top:20px; padding-top:15px; }
        .lab-controls-footer button { display:flex; align-items:center; gap:6px; font-size:13px; font-weight:800; color:var(--lab-accent); padding:6px 0; }
        .lab-controls-footer button:hover { text-decoration:underline; }
        .lab-controls-footer span { font-size:11px; color:var(--lab-muted); text-align:right; }
        .lab-controls-column,.lab-results,.lab-results-top { display:flex; flex-direction:column; gap:17px; min-width:0; }
        .lab-result-card { background:#e3f17e; color:#263528; border:1.5px solid #263528; border-radius:22px; box-shadow:0 4px 0 #263528; padding:25px; position:relative; overflow:hidden; }
        .lab-result-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; }
        .lab-result-heading p { font-size:13px; font-weight:850; }
        .lab-result-heading .lab-result-coin { display:grid; place-items:center; font-family:Georgia,serif; font-size:29px; font-weight:bold; width:48px; height:48px; border:2px solid #263528; background:#ffbd72; border-radius:50%; transform:rotate(-12deg); box-shadow:3px 3px 0 #263528; flex-shrink:0; }
        .lab-total { font-size:clamp(34px,5vw,56px); font-weight:950; letter-spacing:-.06em; line-height:1.08; margin:8px 0 5px; overflow-wrap:anywhere; font-variant-numeric:tabular-nums; }
        .lab-result-subtitle { color:#405334; font-size:13px; font-weight:700; }
        .lab-result-breakdown { display:grid; grid-template-columns:1fr 1fr; gap:10px; border-top:1px dashed #9dad56; padding-top:16px; margin-top:19px; }
        .lab-result-breakdown p { font-size:12px; font-weight:700; color:#435045; }
        .lab-result-breakdown strong { display:block; margin-top:5px; font-size:21px; font-weight:900; line-height:1.2; letter-spacing:-.035em; overflow-wrap:anywhere; }
        .lab-comparison { padding:19px 21px; background:var(--lab-paper); border:1px solid var(--lab-line); border-radius:18px; }
        .lab-comparison h3 { font-size:16px; letter-spacing:-.025em; font-weight:850; }
        .lab-comparison-grid { display:grid; grid-template-columns:1fr 1fr; gap:9px; margin-top:12px; }
        .lab-comparison-grid>div { padding:12px; border:1px solid #263528; border-radius:12px; color:#263528; min-width:0; }
        .lab-comparison-grid>div:first-child { background:#c6e9d5; }
        .lab-comparison-grid>div:last-child { background:#ded3fa; }
        .lab-comparison-grid p { font-size:12px; font-weight:750; }
        .lab-comparison-grid strong { font-size:20px; display:block; margin-top:4px; line-height:1.2; font-weight:900; overflow-wrap:anywhere; letter-spacing:-.025em; }
        .lab-comparison-copy { font-size:13px; color:var(--lab-muted); line-height:1.6; margin-top:10px; }
        .lab-comparison-copy strong { color:var(--lab-ink); }
        .lab-result-empty { padding:30px; border:1px dashed var(--lab-line); border-radius:18px; background:var(--lab-soft); min-height:220px; display:flex; flex-direction:column; justify-content:center; gap:10px; }
        .lab-result-empty h3 { font-size:19px; font-weight:850; }
        .lab-result-empty p { font-size:14px; color:var(--lab-muted); line-height:1.55; }
        .lab-chart-legend { display:flex; flex-wrap:wrap; gap:14px; margin-top:17px; font-size:12px; color:var(--lab-muted); font-weight:650; }
        .lab-chart-legend span { display:flex; align-items:center; gap:6px; }
        .lab-chart-legend i { width:12px; height:12px; border:1px solid #263528; border-radius:3px; }
        .lab-chart { display:grid; gap:9px; margin-top:19px; }
        .lab-chart-column { display:flex; flex-direction:column; gap:5px; align-items:center; min-width:0; }
        .lab-chart-column strong { font-size:12px; font-weight:850; font-variant-numeric:tabular-nums; white-space:nowrap; }
        .lab-chart-height { width:100%; height:160px; background:repeating-linear-gradient(to top,transparent 0px,transparent 39px,var(--lab-line) 39px,var(--lab-line) 40px); display:flex; align-items:flex-end; justify-content:center; border-bottom:1px solid var(--lab-line); }
        .lab-chart-bar { width:68%; max-width:53px; min-height:0; border-radius:7px 7px 0 0; display:flex; flex-direction:column; overflow:hidden; outline:1px solid transparent; }
        .lab-chart-bar:has(.lab-principal-segment),.lab-chart-bar:has(.lab-interest-segment) { outline:1px solid #263528; }
        .lab-principal-segment { background:#8dc6a6; flex-basis:0; }
        .lab-interest-segment { background:#e3f17e; flex-basis:0; }
        .lab-chart-column>span { color:var(--lab-muted); font-size:11px; font-weight:750; white-space:nowrap; }
        .lab-chart-note { margin-top:13px; font-size:12px; line-height:1.6; color:var(--lab-muted); }
        .lab-table-details { margin-top:16px; padding-top:14px; border-top:1px solid var(--lab-line); }
        .lab-table-details summary { cursor:pointer; font-size:13px; font-weight:850; color:var(--lab-accent); }
        .lab-table-scroll { overflow:auto; margin-top:13px; max-height:300px; }
        .lab-table { width:100%; border-collapse:collapse; font-size:12px; min-width:300px; }
        .lab-table th,.lab-table td { text-align:right; padding:9px; border-bottom:1px solid var(--lab-line); white-space:nowrap; }
        .lab-table th:first-child,.lab-table td:first-child { text-align:left; }
        .lab-table th { font-weight:850; color:var(--lab-muted); background:var(--lab-paper); position:sticky; top:0; }
        .lab-table td { font-variant-numeric:tabular-nums; }
        .lab-formula { margin:16px 0 12px; background:#ded3fa; color:#263528; border:1px solid #263528; border-radius:14px; padding:16px; font-weight:800; }
        .lab-formula-label { display:flex; align-items:center; gap:7px; font-size:12px; font-weight:800; margin-bottom:9px; }
        .lab-formula strong { font-size:clamp(16px,2.25vw,22px); font-weight:900; letter-spacing:-.035em; overflow-wrap:anywhere; }
        .lab-formula p { font-size:12px; margin-top:9px; font-weight:650; line-height:1.6; }
        .lab-explain { font-size:14px; color:var(--lab-muted); line-height:1.7; }
        .lab-learn-link { display:inline-flex; align-items:center; gap:6px; font-size:13px; font-weight:850; color:var(--lab-accent); margin-top:15px; }
        .lab-learn-link:hover { text-decoration:underline; }
        .lab-assumptions { margin-top:18px; border-top:1px solid var(--lab-line); padding-top:15px; font-size:12px; color:var(--lab-muted); line-height:1.65; }
        .lab-footer { margin-top:22px; padding-top:17px; border-top:1px solid var(--lab-line); font-size:12px; display:flex; justify-content:space-between; align-items:center; gap:10px; color:var(--lab-muted); flex-wrap:wrap; }
        .lab-footer a { display:flex; align-items:center; gap:6px; color:var(--lab-accent); font-weight:850; }
        .lab-library { display:flex; flex-direction:column; gap:32px; }
        .lab-library-heading { display:flex; align-items:center; justify-content:space-between; margin:0 0 13px; }
        .lab-library-heading h2 { font-size:24px; letter-spacing:-.045em; font-weight:900; }
        .lab-library-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; }
        .lab-library-grid-three { grid-template-columns:repeat(3,minmax(0,1fr)); }
        .lab-library-card { min-width:0; position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:16px; overflow:hidden; padding:23px; border-radius:20px; color:#263528; border:1.5px solid #263528; text-align:left; }
        .lab-library-card[data-tone="lime"] { --lab-card-tone:#e3f17e; --lab-sticker-tone:#ffbd72; }
        .lab-library-card[data-tone="lavender"] { --lab-card-tone:#ded3fa; --lab-sticker-tone:#c6e9d5; }
        .lab-library-card[data-tone="peach"] { --lab-card-tone:#f9d1b7; --lab-sticker-tone:#f9d1b7; }
        .lab-library-card[data-tone="yellow"] { --lab-card-tone:#f8e59c; --lab-sticker-tone:#f9d1b7; }
        .lab-library-card[data-tone="mint"] { --lab-card-tone:#c6e9d5; --lab-sticker-tone:#ded3fa; }
        .lab-library-ready { min-height:252px; background:var(--lab-card-tone); box-shadow:0 4px 0 #263528; transition:transform .16s,box-shadow .16s; }
        .lab-library-ready:hover { transform:translateY(-3px); box-shadow:0 7px 0 #263528; }
        .lab-library-card-top { width:100%; display:flex; justify-content:space-between; align-items:flex-start; gap:12px; }
        .lab-library-sticker { flex-shrink:0; width:60px; height:60px; border-radius:17px; display:grid; place-items:center; background:var(--lab-sticker-tone); color:#263528; border:1.5px solid #263528; transform:rotate(-7deg); box-shadow:2px 3px 0 #263528; }
        .lab-library-card-copy { min-width:0; }
        .lab-library-ready h3 { font-size:clamp(23px,2.5vw,30px); font-weight:900; letter-spacing:-.055em; line-height:1.12; }
        .lab-library-question { margin-top:7px; font-size:15px; line-height:1.45; font-weight:800; }
        .lab-library-card-description { font-size:13px; line-height:1.6; color:#435045; margin-top:5px; max-width:410px; }
        .lab-library-open { display:flex; gap:9px; align-items:center; font-size:13px; font-weight:850; margin-top:auto; padding:10px 0 0; }
        .lab-library-ready:hover .lab-library-open { text-decoration:underline; }
        .lab-detail-header { display:flex; flex-direction:column; gap:18px; margin-bottom:23px; }
        .lab-back { display:inline-flex; align-items:center; gap:7px; font-size:13px; color:var(--lab-accent); font-weight:850; align-self:flex-start; padding:6px 0; }
        .lab-back:hover { text-decoration:underline; }
        .lab-detail-title { display:flex; align-items:center; justify-content:space-between; gap:20px; }
        .lab-detail-title h1 { font-weight:900; font-size:clamp(35px,5.5vw,59px); letter-spacing:-.06em; line-height:1.06; }
        .lab-detail-title p { color:var(--lab-muted); font-size:14px; line-height:1.6; max-width:680px; margin-top:9px; }
        .lab-detail-icon { flex-shrink:0; width:64px; height:64px; display:grid; place-items:center; border-radius:18px; background:#e3f17e; color:#263528; border:1.5px solid #263528; box-shadow:2px 3px 0 #263528; transform:rotate(5deg); }
        .lab-detail-icon[data-tool="sip"] { background:#ded3fa; }
        .lab-detail-icon[data-tool="emi"] { background:#f9d1b7; }
        .lab-detail-icon[data-tool="inflation"] { background:#f8e59c; }
        .lab-detail-icon[data-tool="savings"] { background:#c6e9d5; }
        .lab-hero h1:focus,.lab-detail-title h1:focus { outline:none; }
        @media (max-width:720px) { .lab-library-grid-three { grid-template-columns:repeat(2,minmax(0,1fr)); } .lab-library-heading h2 { font-size:22px; } .lab-library-card { padding:19px; } .lab-library-ready { min-height:230px; } .lab-detail-icon { width:49px; height:49px; border-radius:13px; } }
        @media (max-width:520px) { .lab-library-grid,.lab-library-grid-three { grid-template-columns:1fr; gap:13px; } .lab-library-ready { min-height:220px; } .lab-library { gap:27px; } .lab-detail-title { align-items:flex-start; gap:12px; } .lab-detail-title p { font-size:13px; } .lab-detail-icon { margin-top:5px; } }
        .lab-tool-view[hidden] { display:none!important; }
        .sip-icon { background:#c6e9d5; }
        .sip-result-card { background:#ded3fa; }
        .sip-result-card .lab-result-breakdown { border-top-color:#9581b8; }
        .sip-result-card .lab-result-subtitle { color:#484059; }
        .sip-result-card .sip-loss { color:#8d3828; }
        .sip-loss-note { margin:14px 0 0; font-weight:750; font-size:12px; color:#8d3828; line-height:1.55; }
        .sip-rate-slider { padding:9px 2px 0; }
        .sip-rate-slider input { display:block; width:100%; margin:0; accent-color:var(--lab-accent); cursor:pointer; height:24px; }
        .sip-rate-slider>div { display:flex; justify-content:space-between; font-size:11px; color:var(--lab-muted); font-weight:700; }
        .sip-bars { gap:4px; padding:0 3px; }
        .sip-bars>div { width:36%; max-width:27px; border-radius:5px 5px 0 0; }
        .sip-bars>div:not([style*="height: 0%"]) { outline:1px solid #263528; }
        .sip-chart-contributed { background:#8dc6a6; }
        .sip-chart-value { background:#cbb7f3; }
        .sip-table { min-width:390px!important; }
        .sip-formula { background:#c6e9d5; }
        .emi-icon { background:#f9d1b7; }
        .emi-result-card { background:#f9d1b7; }
        .emi-result-card .lab-result-breakdown { border-top-color:#b98c72; }
        .emi-result-card .lab-result-subtitle { color:#573f32; }
        .emi-repayment-total { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:7px; padding-top:13px; margin-top:17px; border-top:1px solid #c69b81; }
        .emi-repayment-total span { font-size:13px; font-weight:750; color:#573f32; }
        .emi-repayment-total strong { min-width:0; overflow-wrap:anywhere; font-size:22px; font-weight:900; letter-spacing:-.035em; }
        .emi-split { margin-top:17px; }
        .emi-split h4 { font-size:12px; font-weight:850; margin-bottom:7px; }
        .emi-split-bar { display:flex; height:16px; border-radius:7px; overflow:hidden; background:var(--lab-track); border:1px solid var(--lab-line); }
        .emi-split-labels { display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:7px; font-size:11px; color:var(--lab-muted); }
        .emi-split-labels span { min-width:0; line-height:1.5; overflow-wrap:anywhere; }
        .emi-split-labels i { width:9px; height:9px; border:1px solid #263528; border-radius:2px; display:inline-block; margin-right:4px; }
        .emi-split-labels strong { display:block; margin-top:3px; font-size:14px; font-weight:850; color:var(--lab-ink); font-variant-numeric:tabular-nums; }
        .emi-balance-segment { background:#e9a986; flex-basis:0; }
        .emi-balance-bar:has(.emi-balance-segment) { outline:1px solid #263528; }
        .emi-table { min-width:490px; }
        .emi-schedule-switch { margin-top:13px; }
        .emi-formula { background:#f9d1b7; }
        .inflation-icon,.inflation-formula,.inflation-result-card { background:#f8e59c; }
        .inflation-result-card .lab-result-breakdown { border-top-color:#b9a359; }
        .inflation-comparison>div:first-child { background:#f8e59c; }
        .inflation-comparison>div:last-child { background:#c6e9d5; }
        .inflation-table { min-width:340px; }
        .savings-icon,.savings-formula,.savings-result-card { background:#c6e9d5; }
        .savings-result-card .lab-result-breakdown { border-top-color:#96bba5; }
        .savings-result-card .emi-repayment-total { border-top-color:#96bba5; }
        .savings-result-card .emi-repayment-total span { color:#405334; }
        .goal-covered-note { font-size:12px; font-weight:800; color:#315c43; margin-top:12px; }
        .goal-advanced { border:1px solid var(--lab-line); border-radius:12px; padding:0 12px; background:var(--lab-bg); }
        .goal-advanced-toggle { display:flex; align-items:center; justify-content:space-between; gap:7px; width:100%; text-align:left; min-height:50px; font-size:12px; font-weight:800; color:var(--lab-ink); }
        .goal-advanced-toggle>span:last-child { display:flex; flex-shrink:0; align-items:center; gap:4px; color:var(--lab-accent); font-size:11px; }
        .goal-advanced-toggle svg { transition:transform .15s; }
        .goal-chevron-open { transform:rotate(180deg); }
        .goal-advanced>div:not([hidden]) { padding:0 0 12px; }
        .goal-progress-labels { display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:5px; margin:14px 0 8px; font-size:12px; color:var(--lab-muted); }
        .goal-progress-labels strong { color:var(--lab-ink); font-weight:850; font-size:16px; overflow-wrap:anywhere; }
        .goal-progress-track { height:13px; border-radius:7px; background:var(--lab-track); border:1px solid var(--lab-line); overflow:hidden; }
        .goal-progress-track>span { height:100%; display:block; background:#8dc6a6; }
        .goal-zero-comparison { display:flex; flex-wrap:wrap; gap:6px; justify-content:space-between; align-items:baseline; border-top:1px solid var(--lab-line); margin-top:12px; padding-top:12px; font-size:12px; color:var(--lab-muted); }
        .goal-zero-comparison strong { font-size:16px; font-weight:850; color:var(--lab-ink); overflow-wrap:anywhere; }
        .savings-table { min-width:400px; }

        .lab-library-card[data-tone="peach"] { --lab-sticker-tone:#f8e59c; }

        @media (max-width:480px) { .sip-bars { gap:3px; padding:0 1px; } }
        @media (max-width:880px) { .lab-shell { padding-left:22px; padding-right:22px; } .lab-panel { padding:20px; } .lab-result-card { padding:21px; } }
        @media (max-width:720px) { .lab-header .lab-shell { gap:10px; } .lab-navigation { justify-content:flex-start; } .lab-navigation a,.lab-navigation .lab-current { padding:8px 9px; font-size:12px; } .lab-main { padding-top:25px; } .lab-hero { flex-direction:column; align-items:flex-start; gap:12px; } .lab-hero p { max-width:480px; } .lab-workspace { grid-template-columns:1fr; } .lab-controls-column,.lab-results { display:contents; } .lab-controls-panel { order:1; } .lab-results-top { order:2; } .lab-growth { order:3; } .lab-explanation { order:4; } }
        @media (max-width:400px) { .lab-shell { padding-left:15px; padding-right:15px; } .lab-navigation { gap:3px; } .lab-navigation a,.lab-navigation .lab-current { padding:8px 6px; gap:4px; } .lab-navigation svg { width:15px; } .lab-theme { width:34px; height:34px; } .lab-panel { padding:17px; } .lab-result-card { padding:18px; } .lab-chart-column strong { font-size:10px; } }
        @media(prefers-reduced-motion:reduce) { .m101-lab * { scroll-behavior:auto!important; transition:none!important; } }
      `}</style>
      <header className="lab-header">
        <div className="lab-shell">
          <Link to="/" className="lab-brand" aria-label="Money 101 home">money<span>101.</span></Link>
          <nav className="lab-navigation" aria-label="Main navigation">
            <Link to="/dashboard"><Wallet size={17} /> Dashboard</Link>
            <Link to="/learn"><BookOpen size={17} /> Learn</Link>
            {activeTool ? <Link to="/money-lab" className="lab-current" onClick={() => { if (activeTool === "interest") setLastInterestMode(mode); }}><Calculator size={17} /> Money Lab</Link> : <span className="lab-current" aria-current="page"><Calculator size={17} /> Money Lab</span>}
            <button type="button" className="lab-theme" aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>{isDarkMode ? <Sun size={19} /> : <Moon size={19} />}</button>
          </nav>
        </div>
      </header>
      <main className="lab-shell lab-main">
        {activeTool === null ? <>
          <section className="lab-hero">
            <h1 ref={headingRef} tabIndex={-1}>Money Lab.<em>Play with the numbers.</em></h1>
            <p>Pick a money question. Try the numbers, change the assumptions, and learn without moving a single rupee.</p>
          </section>
          <CalculatorLibrary interestMode={lastInterestMode} />
        </> : (
          <section className="lab-detail-header">
            <Link to="/money-lab" className="lab-back" onClick={() => { if (activeTool === "interest") setLastInterestMode(mode); }}>
              <ArrowLeft size={18} /> All calculators
            </Link>
            <div className="lab-detail-title">
              <div>
                <h1 ref={headingRef} tabIndex={-1}>{selectedTool?.title}</h1>
                <p>{activeTool && detailCopy[activeTool]}</p>
              </div>
              <span className="lab-detail-icon" data-tool={activeTool} aria-hidden="true"><DetailIcon size={30} /></span>
            </div>
          </section>
        )}

        <div className="lab-tool-view" hidden={activeTool !== "interest"}>
        <section className="lab-workspace" aria-label="Interest calculator">
          <div className="lab-controls-column">
          <div className="lab-panel lab-controls-panel">
            <div className="lab-tool-header">
              <div><h2>Set your assumptions</h2><p>Try changing the starting amount, rate or time.</p></div>
              <span className="lab-icon"><Calculator size={24} /></span>
            </div>
            <div className="lab-switch" aria-label="Interest calculation method">
              <button type="button" aria-pressed={mode === "simple"} onClick={() => setMode("simple")}>Simple interest</button>
              <button type="button" aria-pressed={mode === "compound"} onClick={() => setMode("compound")}>Compound interest</button>
            </div>
            <div className="lab-fields">
              <NumberField id="lab-principal" label="Starting amount (₹)" value={principalInput} onChange={setPrincipalInput} min={0} max={10000000} unit="₹" error={principalError} />
              <NumberField id="lab-rate" label="Hypothetical annual rate (%)" value={rateInput} onChange={setRateInput} min={0} max={50} unit="%" error={rateError} />
              <div>
                <p className="lab-duration-label">Time period</p>
                <div className="lab-duration">
                  <NumberField id="lab-years" label="Years" value={yearsInput} onChange={setYearsInput} min={0} max={50} step={1} error={yearsError} />
                  <NumberField id="lab-months" label="Extra months" value={monthsInput} onChange={setMonthsInput} min={0} max={11} step={1} error={monthsError} />
                </div>
                {durationError && <p className="lab-field-error" role="alert">{durationError}</p>}
                <div className="lab-shortcuts" aria-label="Quick time periods">
                  {[2, 5, 10, 20].map((y) => <button type="button" key={y} aria-pressed={years === y && months === 0} onClick={() => { setYearsInput(String(y)); setMonthsInput("0"); }}>{y} years</button>)}
                </div>
              </div>
              <div>
                <label className="lab-select-label" htmlFor="lab-frequency">Compounding frequency</label>
                <select className="lab-select" id="lab-frequency" value={frequency} onChange={(event) => setFrequency(Number(event.target.value))}>
                  {frequencies.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
                <p className="lab-hint">{mode === "simple" ? "Used for the compound comparison only. Simple interest is always calculated on the starting amount." : "How often the modeled interest is added to the balance."}</p>
              </div>
            </div>
            <div className="lab-controls-footer">
              <button type="button" onClick={resetExample}><RotateCcw size={16} /> Reset example</button>
              <span>Changes update the illustration live.</span>
            </div>
          </div>

          <div className="lab-panel lab-explanation">
            <h2>What's happening?</h2>
            <div className="lab-formula">
              <span className="lab-formula-label"><Lightbulb size={17} /> The {mode} interest model</span>
              <strong>{mode === "simple" ? "A = P × (1 + r × t)" : <>A = P × (1 + r/n)<sup>n × t</sup></>}</strong>
              <p>P = starting amount · r = annual rate as a decimal · t = time in years{mode === "compound" ? " · n = compounding periods per year" : ""}</p>
            </div>
            <p className="lab-explain">{mode === "simple" ? "Each period's interest is calculated on the original amount only. At a fixed rate, total interest changes proportionally with time." : "Interest that stays in the modeled balance can earn interest as well. More frequent compounding changes the calculation when the rate is positive."}</p>
            <Link to="/learn" className="lab-learn-link">Revisit the interest lessons <ArrowRight size={17} /></Link>
            <p className="lab-assumptions">Educational illustration only. Uses a fixed annual rate with no fees, taxes, extra contributions or withdrawals. Months are 1/12 of a year; fractional compound periods use fractional exponents. Actual product terms and outcomes can differ. These are not guaranteed returns.</p>
          </div>
          </div>
          <div className="lab-results">
          <div className="lab-results-top" aria-live="polite" aria-atomic="true">
            {projection ? (
              <>
                <div className="lab-result-card">
                  <div className="lab-result-heading"><p>Modeled final amount · {title}</p><span className="lab-result-coin" aria-hidden="true">₹</span></div>
                  <p className="lab-total" data-testid="lab-total">{money(finalTotal)}</p>
                  <p className="lab-result-subtitle">After {fullDuration(totalMonths)} at {rate}% per year</p>
                  <div className="lab-result-breakdown">
                    <div><p>Starting amount</p><strong>{money(principal)}</strong></div>
                    <div><p>Modeled interest</p><strong data-testid="lab-interest">{money(interest)}</strong></div>
                  </div>
                </div>
                <div className="lab-comparison">
                  <h3>Same assumptions. Two outcomes.</h3>
                  <div className="lab-comparison-grid">
                    <div><p>Simple total</p><strong data-testid="lab-simple-total">{money(projection.simpleTotal)}</strong></div>
                    <div><p>Compound total</p><strong data-testid="lab-compound-total">{money(projection.compoundTotal)}</strong></div>
                  </div>
                  <p className="lab-comparison-copy">{Math.abs(gap) < .005 ? "The modeled totals are identical at this precision." : <><strong>{money(Math.abs(gap))}</strong> {gap > 0 ? "more in the compound model." : "less in the compound model (fractional-period assumptions can affect this comparison)."}</>} Compound frequency: {frequencyName.toLowerCase()}.</p>
                </div>
              </>
            ) : (
              <div className="lab-result-empty"><Calculator size={30} /><h3>Check your inputs.</h3><p>Enter valid amounts, a rate and a time period to see the interest model update.</p></div>
            )}
          </div>
          <div className="lab-panel lab-growth">
            <h2>See the money grow.</h2>
            <p className="lab-section-copy">{title} · a modeled timeline, not a market forecast.</p>
            {projection ? <>
              <GrowthChart principal={principal} rate={rate} months={totalMonths} frequency={frequency} mode={mode} />
              <details className="lab-table-details">
                <summary>View yearly values and final amount</summary>
                <div className="lab-table-scroll">
                  <table className="lab-table">
                    <thead><tr><th scope="col">Time</th><th scope="col">Simple total</th><th scope="col">Compound total</th></tr></thead>
                    <tbody>{tableMonths.map((month) => {
                      const result = projectInterest(principal, rate, month, frequency);
                      return <tr key={month}><td>{durationLabel(month)}</td><td>{money(result.simpleTotal)}</td><td>{money(result.compoundTotal)}</td></tr>;
                    })}</tbody>
                  </table>
                </div>
              </details>
            </> : <p className="lab-chart-note">The timeline will appear when the inputs are valid.</p>}
          </div>
          </div>
        </section>

        </div>
        <div className="lab-tool-view" hidden={activeTool !== "sip"}><SipCalculator /></div>
        <div className="lab-tool-view" hidden={activeTool !== "emi"}><EmiCalculator /></div>
        <div className="lab-tool-view" hidden={activeTool !== "inflation"}><InflationCalculator /></div>
        <div className="lab-tool-view" hidden={activeTool !== "savings"}><SavingsGoalCalculator /></div>

        <footer className="lab-footer"><span>Simulations do not change your recorded transactions or goals.</span>{activeTool ? <Link to="/money-lab" onClick={() => { if (activeTool === "interest") setLastInterestMode(mode); }}><ArrowLeft size={16} /> Back to all calculators</Link> : <Link to="/dashboard"><ArrowLeft size={16} /> Back to my dashboard</Link>}</footer>
      </main>
    </div>
  );
}

export default MoneyLab;
