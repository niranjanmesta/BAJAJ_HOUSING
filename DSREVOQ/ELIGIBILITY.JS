document.addEventListener("DOMContentLoaded", () => {
  const netSalaryInput = document.getElementById("netSalary");
  const obligationInput = document.getElementById("obligation");
  const ageInput = document.getElementById("age");
  const cibilInput = document.getElementById("cibil");

  if (netSalaryInput) {
    [netSalaryInput, obligationInput, ageInput, cibilInput].forEach((input) => {
      input.addEventListener("input", runEligibilityCalculation);
    });
    runEligibilityCalculation();
  }
});

function runEligibilityCalculation() {
  const salary = parseFloat(document.getElementById("netSalary").value) || 0;
  const obligation =
    parseFloat(document.getElementById("obligation").value) || 0;
  const age = parseInt(document.getElementById("age").value) || 0;
  const cibil = parseInt(document.getElementById("cibil").value) || 0;

  let foirPercent = 70;
  if (salary > 150000) {
    foirPercent = 80;
  } else if (salary > 90000) {
    foirPercent = 75;
  }

  let remainingYears = 62 - age;
  if (remainingYears < 0) remainingYears = 0;
  const maxTenureMonths = remainingYears * 12;

  const roi = cibil >= 780 ? 7.35 : 7.5;

  const grossAllowedEmiPool = salary * (foirPercent / 100);
  const netAvailableEmiBudget = grossAllowedEmiPool - obligation;
  let totalEligibleLoan = 0;

  if (netAvailableEmiBudget > 0 && maxTenureMonths > 0) {
    const monthlyRoi = roi / 100 / 12;
    totalEligibleLoan =
      netAvailableEmiBudget /
      ((monthlyRoi * Math.pow(1 + monthlyRoi, maxTenureMonths)) /
        (Math.pow(1 + monthlyRoi, maxTenureMonths) - 1));
  }

  document.getElementById("eligibleLoanDisplay").innerText =
    formatIndianCurrency(totalEligibleLoan);
  document.getElementById("allowedEmiDisplay").innerText = formatIndianCurrency(
    netAvailableEmiBudget > 0 ? netAvailableEmiBudget : 0,
  );
  document.getElementById("foirAppliedDisplay").innerText = `${foirPercent}%`;
  document.getElementById("tenureAppliedDisplay").innerText =
    `${maxTenureMonths} Months (${remainingYears} Years)`;
  document.getElementById("roiAppliedDisplay").innerText =
    `${roi.toFixed(2)}% p.a.`;
}

function formatIndianCurrency(val) {
  if (val <= 0 || isNaN(val)) return "₹0";
  return "₹" + Math.round(val).toLocaleString("en-IN");
}
