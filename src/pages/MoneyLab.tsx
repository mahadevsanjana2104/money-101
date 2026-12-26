import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Calculator, Lightbulb, Moon, RotateCcw, Sun, TrendingUp, Wallet } from "lucide-react";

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
            <div><h2>SIP simulator</h2><p>Explore the effect of contributing a fixed amount every month.</p></div>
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

function MoneyLab() {
  const [parameters, setParameters] = useSearchParams();
  const activeTool = parameters.get("tool") === "sip" ? "sip" : "interest";
  const mode: InterestMode = parameters.get("mode") === "simple" ? "simple" : "compound";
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
  function setTool(next: "interest" | "sip") {
    setParameters((previous) => {
      const updated = new URLSearchParams(previous);
      if (next === "sip") updated.set("tool", "sip");
      else updated.delete("tool");
      return updated;
    });
  }
  function setMode(next: InterestMode) {
    setParameters((previous) => {
      const updated = new URLSearchParams(previous);
      updated.set("mode", next);
      return updated;
    }, { replace: true });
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
        .lab-coming { margin-top:23px; padding:18px 22px; border:1px dashed var(--lab-line); border-radius:17px; display:flex; align-items:center; justify-content:space-between; gap:15px; color:var(--lab-muted); font-size:13px; }
        .lab-coming strong { font-weight:850; color:var(--lab-ink); }
        .lab-coming span { line-height:1.5; }
        .lab-footer { margin-top:22px; padding-top:17px; border-top:1px solid var(--lab-line); font-size:12px; display:flex; justify-content:space-between; align-items:center; gap:10px; color:var(--lab-muted); flex-wrap:wrap; }
        .lab-footer a { display:flex; align-items:center; gap:6px; color:var(--lab-accent); font-weight:850; }
        .lab-tool-picker { margin:0 0 22px; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; max-width:640px; }
        .lab-tool-choice { display:flex; align-items:center; gap:12px; text-align:left; padding:13px 15px; background:var(--lab-paper); border:1px solid var(--lab-line); color:var(--lab-ink); border-radius:15px; min-width:0; transition:background .15s,border-color .15s; }
        .lab-tool-choice:hover { border-color:var(--lab-accent); }
        .lab-tool-choice[aria-pressed="true"] { background:#e3f17e; color:#263528; border:1.5px solid #263528; box-shadow:0 3px 0 #263528; }
        .lab-tool-choice.sip-choice[aria-pressed="true"] { background:#ded3fa; }
        .lab-tool-choice-icon { display:grid; place-items:center; width:39px; height:39px; border-radius:10px; border:1px solid #263528; color:#263528; background:#e3f17e; flex-shrink:0; }
        .sip-choice .lab-tool-choice-icon { background:#ded3fa; }
        .lab-tool-choice-text { flex:1; min-width:0; }
        .lab-tool-choice strong { display:block; font-size:14px; font-weight:850; line-height:1.3; }
        .lab-tool-choice small { display:block; margin-top:3px; font-size:11px; color:var(--lab-muted); font-weight:650; line-height:1.4; }
        .lab-tool-choice[aria-pressed="true"] small { color:#435045; }
        .lab-tool-choice-arrow { flex-shrink:0; }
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
        @media (max-width:480px) { .lab-tool-picker { gap:8px; } .lab-tool-choice { gap:8px; padding:10px; align-items:flex-start; } .lab-tool-choice-icon { width:31px; height:31px; } .lab-tool-choice-icon svg { width:17px; } .lab-tool-choice small { font-size:10px; } .lab-tool-choice-arrow { display:none; } .sip-bars { gap:3px; padding:0 1px; } }
        @media (max-width:880px) { .lab-shell { padding-left:22px; padding-right:22px; } .lab-panel { padding:20px; } .lab-result-card { padding:21px; } }
        @media (max-width:720px) { .lab-header .lab-shell { gap:10px; } .lab-navigation { justify-content:flex-start; } .lab-navigation a,.lab-navigation .lab-current { padding:8px 9px; font-size:12px; } .lab-main { padding-top:25px; } .lab-hero { flex-direction:column; align-items:flex-start; gap:12px; } .lab-hero p { max-width:480px; } .lab-workspace { grid-template-columns:1fr; } .lab-controls-column,.lab-results { display:contents; } .lab-controls-panel { order:1; } .lab-results-top { order:2; } .lab-growth { order:3; } .lab-explanation { order:4; } .lab-coming { align-items:flex-start; flex-direction:column; gap:4px; } }
        @media (max-width:400px) { .lab-shell { padding-left:15px; padding-right:15px; } .lab-navigation { gap:3px; } .lab-navigation a,.lab-navigation .lab-current { padding:8px 6px; gap:4px; } .lab-navigation svg { width:15px; } .lab-theme { width:34px; height:34px; } .lab-panel { padding:17px; } .lab-result-card { padding:18px; } .lab-chart-column strong { font-size:10px; } }
        @media(prefers-reduced-motion:reduce) { .m101-lab * { scroll-behavior:auto!important; transition:none!important; } }
      `}</style>
      <header className="lab-header">
        <div className="lab-shell">
          <Link to="/" className="lab-brand" aria-label="Money 101 home">money<span>101.</span></Link>
          <nav className="lab-navigation" aria-label="Main navigation">
            <Link to="/dashboard"><Wallet size={17} /> Dashboard</Link>
            <Link to="/learn"><BookOpen size={17} /> Learn</Link>
            <span className="lab-current" aria-current="page"><Calculator size={17} /> Money Lab</span>
            <button type="button" className="lab-theme" aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>{isDarkMode ? <Sun size={19} /> : <Moon size={19} />}</button>
          </nav>
        </div>
      </header>
      <main className="lab-shell lab-main">
        <section className="lab-hero">
          <h1>Money Lab.<em>Play with the numbers.</em></h1>
          <p>Try out a financial concept. Change the assumptions, see what happens, and learn without moving a single rupee.</p>
        </section>

        <nav className="lab-tool-picker" aria-label="Money Lab calculators">
          <button type="button" className="lab-tool-choice" aria-pressed={activeTool === "interest"} onClick={() => setTool("interest")}>
            <span className="lab-tool-choice-icon"><Calculator size={20} /></span><span className="lab-tool-choice-text"><strong>Interest calculator</strong><small>Simple &amp; compound interest</small></span><ArrowRight size={17} className="lab-tool-choice-arrow" />
          </button>
          <button type="button" className="lab-tool-choice sip-choice" aria-pressed={activeTool === "sip"} onClick={() => setTool("sip")}>
            <span className="lab-tool-choice-icon"><TrendingUp size={20} /></span><span className="lab-tool-choice-text"><strong>SIP calculator</strong><small>Monthly contributions</small></span><ArrowRight size={17} className="lab-tool-choice-arrow" />
          </button>
        </nav>

        <div className="lab-tool-view" hidden={activeTool !== "interest"}>
        <section className="lab-workspace" aria-label="Interest calculator">
          <div className="lab-controls-column">
          <div className="lab-panel lab-controls-panel">
            <div className="lab-tool-header">
              <div><h2>Interest simulator</h2><p>Compare simple interest with interest on interest.</p></div>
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

        <div className="lab-coming"><strong>Still to come in Money Lab</strong><span>EMI · Inflation · Savings goal calculators</span></div>
        <footer className="lab-footer"><span>Simulations do not change your recorded transactions or goals.</span><Link to="/dashboard"><ArrowLeft size={16} /> Back to my dashboard</Link></footer>
      </main>
    </div>
  );
}

export default MoneyLab;
