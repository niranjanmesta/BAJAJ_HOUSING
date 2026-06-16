const MILESTONES = [
  { name: "Customer Contribution", percentage: 10.0, isOcrRow: true },
  { name: "Sale Agreemenmt", percentage: 10.0 },
  { name: "Foundatation", percentage: 10.0 },
  { name: "3rd Basement ", percentage: 3.0 },
  { name: "2nd  Basement", percentage: 3.0 },
  { name: "1st Basement", percentage: 3.0 },
  { name: "Ground ", percentage: 3.0 },
  { name: "3rd Floor slab", percentage: 5.0 },
  { name: "6th Floor", percentage: 5.0 },
  { name: "9th floor", percentage: 5.0 },
  { name: "12th", percentage: 5.0 },
  { name: "15th", percentage: 5.0 },
  { name: "18th", percentage: 5.0 },
  { name: "21st", percentage: 5.0 },
  { name: "24th", percentage: 5.0 },
  { name: "27th", percentage: 5.0 },
  { name: "30th", percentage: 4.0 },
  { name: "Flooring", percentage: 3.0 },
  { name: "Internal works", percentage: 3.0 },
  { name: "Registration", percentage: 3.0 },
];

document.addEventListener("DOMContentLoaded", () => {
  const scrollBtn = document.getElementById("scrollBtn");
  if (scrollBtn) {
    scrollBtn.addEventListener("click", () => {
      document
        .getElementById("calculatorEngine")
        .scrollIntoView({ behavior: "smooth" });
    });
  }

  const copInput = document.getElementById("cop");
  const ocrPercentInput = document.getElementById("ocrPercent");
  const fundingPercentInput = document.getElementById("fundingPercent");
  const roiInput = document.getElementById("roi");
  const tenureInput = document.getElementById("tenure");

  if (copInput) {
    [
      copInput,
      ocrPercentInput,
      fundingPercentInput,
      roiInput,
      tenureInput,
    ].forEach((input) => {
      input.addEventListener("input", calculateDynamicSchedule);
    });
    calculateDynamicSchedule();
  }
});

function calculateDynamicSchedule() {
  const cop = parseFloat(document.getElementById("cop").value) || 0;
  const ocrTargetPercent =
    parseFloat(document.getElementById("ocrPercent").value) || 0;
  const fundingTargetPercent =
    parseFloat(document.getElementById("fundingPercent").value) || 0;
  const roi = parseFloat(document.getElementById("roi").value) || 0;
  const tenure = parseInt(document.getElementById("tenure").value) || 0;

  const actualOcrTotal = cop * (ocrTargetPercent / 100);
  const actualFundingTotal = cop * (fundingTargetPercent / 100);

  document.getElementById("totalLoanVal").innerText =
    formatCurrency(actualFundingTotal);
  document.getElementById("upfrontVal").innerText =
    formatCurrency(actualOcrTotal);

  const tbody = document.querySelector("#scheduleTable tbody");
  tbody.innerHTML = "";

  let runningOcrPoolPaid = 0;
  let runningBhflLoanDisbursed = 0;
  const isSpecial5PercentScheme = ocrTargetPercent === 5;

  MILESTONES.forEach((milestone) => {
    const stageDemandAmount = cop * (milestone.percentage / 100);
    let clientDisb = 0;
    let bhflDisb = 0;

    if (milestone.isOcrRow) {
      if (isSpecial5PercentScheme) {
        clientDisb = cop * 0.05;
        bhflDisb = cop * 0.05;
        runningOcrPoolPaid += clientDisb;
        runningBhflLoanDisbursed += bhflDisb;
      } else {
        clientDisb = actualOcrTotal;
        runningOcrPoolPaid += clientDisb;
      }
    } else {
      if (isSpecial5PercentScheme) {
        if (milestone.name === "9th floor") {
          clientDisb = cop * 0.03;
          bhflDisb = stageDemandAmount - clientDisb;
        } else if (milestone.name === "27th") {
          clientDisb = cop * 0.02;
          bhflDisb = stageDemandAmount - clientDisb;
        } else {
          bhflDisb = stageDemandAmount;
        }
        runningBhflLoanDisbursed += bhflDisb;
      } else {
        if (runningOcrPoolPaid < actualOcrTotal) {
          const ocrDeficit = actualOcrTotal - runningOcrPoolPaid;
          if (ocrDeficit >= stageDemandAmount) {
            clientDisb = stageDemandAmount;
            runningOcrPoolPaid += clientDisb;
          } else {
            clientDisb = ocrDeficit;
            runningOcrPoolPaid += clientDisb;
            bhflDisb = stageDemandAmount - clientDisb;
            runningBhflLoanDisbursed += bhflDisb;
          }
        } else {
          bhflDisb = stageDemandAmount;
          runningBhflLoanDisbursed += bhflDisb;
        }
      }
    }

    const monthlyRoi = roi / 100 / 12;
    let preEmi =
      runningBhflLoanDisbursed > 0 ? runningBhflLoanDisbursed * monthlyRoi : 0;
    let dynamicFullEmi = 0;

    if (runningBhflLoanDisbursed > 0 && monthlyRoi > 0 && tenure > 0) {
      dynamicFullEmi =
        (runningBhflLoanDisbursed *
          (monthlyRoi * Math.pow(1 + monthlyRoi, tenure))) /
        (Math.pow(1 + monthlyRoi, tenure) - 1);
    }

    let dispPreEmi = milestone.isOcrRow ? "" : formatCurrency(preEmi);
    let dispFullEmi =
      milestone.isOcrRow || milestone.name === "Registration"
        ? ""
        : formatCurrency(dynamicFullEmi);

    if (milestone.name === "Registration" && runningBhflLoanDisbursed > 0) {
      dispPreEmi = "";
      dispFullEmi = formatCurrency(dynamicFullEmi);
    }

    const row = document.createElement("tr");
    row.innerHTML = `
            <td><strong>${milestone.name}</strong></td>
            <td>${milestone.percentage.toFixed(1)}%</td>
            <td>${clientDisb > 0 ? formatCurrency(clientDisb) : "—"}</td>
            <td>${bhflDisb > 0 ? formatCurrency(bhflDisb) : "—"}</td>
            <td>${runningBhflLoanDisbursed > 0 ? formatCurrency(runningBhflLoanDisbursed) : "—"}</td>
            <td>${dispPreEmi}</td>
            <td>${dispFullEmi}</td>
        `;
    tbody.appendChild(row);
  });
}

function formatCurrency(val) {
  if (val === 0) return "—";
  return "₹" + Math.round(val).toLocaleString("en-IN");
}
