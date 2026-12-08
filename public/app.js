(() => {
  "use strict";

  const currencyEl = document.getElementById("currency");
  const payLabel = document.getElementById("payLabel");
  const payAmount = document.getElementById("payAmount");
  const hoursPerWeek = document.getElementById("hoursPerWeek");
  const weeksPerYear = document.getElementById("weeksPerYear");
  const otHours = document.getElementById("otHours");
  const retirePct = document.getElementById("retirePct");
  const taxPct = document.getElementById("taxPct");

  const netAnnualEl = document.getElementById("netAnnual");
  const grossAnnualEl = document.getElementById("grossAnnual");
  const netBiweeklyEl = document.getElementById("netBiweekly");
  const netMonthlyEl = document.getElementById("netMonthly");
  const netHourlyEl = document.getElementById("netHourly");
  const grossHourlySub = document.getElementById("grossHourlySub");
  const totalDeductionsEl = document.getElementById("totalDeductions");
  const taxSub = document.getElementById("taxSub");
  const freqBody = document.getElementById("freqBody");

  let mode = "hourly";

  function fmt(cur, n, decimals = 0) {
    return (
      cur +
      n.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    );
  }

  function calculate() {
    const cur = currencyEl.value;
    const amt = Math.max(0, parseFloat(payAmount.value) || 0);
    const hrs = Math.max(1, parseFloat(hoursPerWeek.value) || 40);
    const wks = Math.max(1, parseFloat(weeksPerYear.value) || 52);
    const ot = Math.max(0, parseFloat(otHours.value) || 0);
    const ret = Math.min(50, Math.max(0, parseFloat(retirePct.value) || 0)) / 100;
    const tax = Math.min(60, Math.max(0, parseFloat(taxPct.value) || 0)) / 100;

    let grossAnnual = 0;
    let baseHourly = 0;
    const totalHoursYear = (hrs + ot) * wks;

    if (mode === "hourly") {
      baseHourly = amt;
      grossAnnual = (amt * hrs + amt * 1.5 * ot) * wks;
    } else {
      grossAnnual = amt;
      baseHourly = (hrs + ot * 1.5) * wks > 0 ? amt / ((hrs + ot * 1.5) * wks) : 0;
    }

    const preTax = grossAnnual * ret;
    const taxable = Math.max(0, grossAnnual - preTax);
    const taxAmt = taxable * tax;
    const netAnnual = Math.max(0, grossAnnual - preTax - taxAmt);

    netAnnualEl.textContent = fmt(cur, netAnnual);
    grossAnnualEl.textContent = fmt(cur, grossAnnual);
    netBiweeklyEl.textContent = fmt(cur, netAnnual / 26);
    netMonthlyEl.textContent = fmt(cur, netAnnual / 12);
    netHourlyEl.textContent = fmt(cur, totalHoursYear > 0 ? netAnnual / totalHoursYear : 0, 2);
    grossHourlySub.textContent = `Base gross: ${fmt(cur, baseHourly, 2)}/hr`;
    totalDeductionsEl.textContent = fmt(cur, taxAmt + preTax);
    taxSub.textContent = `Tax: ${fmt(cur, taxAmt)} · Pre-tax: ${fmt(cur, preTax)}`;

    const periods = [
      ["Annual", 1],
      ["Monthly (12)", 12],
      ["Bi-Weekly (26)", 26],
      ["Weekly (52)", 52],
      ["Daily (260)", 260],
    ];
    freqBody.innerHTML = periods
      .map(
        ([label, div]) => `
      <tr>
        <td>${label}</td>
        <td>${fmt(cur, grossAnnual / div)}</td>
        <td>${fmt(cur, taxAmt / div)}</td>
        <td>${fmt(cur, netAnnual / div)}</td>
      </tr>`
      )
      .join("");
  }

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.mode;
      if (mode === "hourly") {
        payLabel.textContent = `Hourly Rate (${currencyEl.value})`;
        payAmount.value = "35";
      } else {
        payLabel.textContent = `Annual Salary (${currencyEl.value})`;
        payAmount.value = "75000";
      }
      calculate();
    });
  });

  [currencyEl, payAmount, hoursPerWeek, weeksPerYear, otHours, retirePct, taxPct].forEach((el) =>
    el.addEventListener("input", calculate)
  );

  const qp = new URLSearchParams(window.location.search);
  const qHourly = qp.get("hourly");
  if (qHourly && !isNaN(Number(qHourly))) {
    payAmount.value = qHourly;
  }
  calculate();
})();
