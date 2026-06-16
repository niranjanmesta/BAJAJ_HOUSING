document.addEventListener("DOMContentLoaded", function () {
  // Input DOM Elements
  const loanAmtInput = document.getElementById("cyeLoanAmt");
  const roiInput = document.getElementById("cyeRoi");
  const tenorInput = document.getElementById("cyeTenor");
  const holidayInput = document.getElementById("holidayPeriod");
  const chosenEmiInput = document.getElementById("chosenEmi");
  const lblNormalEmi = document.getElementById("lblNormalEmi");
  const tableBody = document.querySelector("#cyeScheduleTable tbody");

  function formatCurrency(val) {
    return "₹" + Math.round(val).toLocaleString("en-IN");
  }

  function calculateCyeMatrix() {
    let totalLoanSanctioned = parseFloat(loanAmtInput.value) || 0;
    const annualRoi = parseFloat(roiInput.value) || 0;
    const totalTenor = parseInt(tenorInput.value) || 0;
    const holidayMonths = parseInt(holidayInput.value) || 0;
    const customHolidayPayment = parseFloat(chosenEmiInput.value) || 0;

    const monthlyRoi = annualRoi / 100 / 12;
    tableBody.innerHTML = "";

    // Under 10:90 / Construction Linked Scheme, 100% of Bajaj Loan (90% of COP)
    // gets fully disbursed across the 36-month construction cycle.
    // For simulation, we assume linear builder demands over the holiday window.
    let monthlyDisbursalIncrement = totalLoanSanctioned / holidayMonths;

    let dynamicPrincipalBase = 0;
    let postHolidayEmi = 0;

    for (let month = 1; month <= totalTenor; month++) {
      let interestAccrued = 0;
      let currentPayment = 0;
      let principalComponent = 0;
      let phaseTag = "";

      if (month <= holidayMonths) {
        // Phase 1: Construction/Disbursal Phase (Months 1 - 36)
        // Add the new builder milestone disbursement for this month
        dynamicPrincipalBase += monthlyDisbursalIncrement;

        interestAccrued = dynamicPrincipalBase * monthlyRoi;
        currentPayment = customHolidayPayment;
        principalComponent = currentPayment - interestAccrued;

        // Capitalize unpaid interest to the running balance if payment falls short
        dynamicPrincipalBase = dynamicPrincipalBase - principalComponent;

        phaseTag = `<span style="background:#fff3cd; color:#856404; padding:2px 6px; border-radius:4px; font-size:11px; font-weight:700;">Disb & Holiday</span>`;
      } else {
        // Phase 2: Post-Construction Full Amortization Phase (Month 37+)
        if (postHolidayEmi === 0) {
          // Lock in the final EMI based on the remaining term and capitalized balance
          let remainingMonths = totalTenor - holidayMonths;
          postHolidayEmi =
            (dynamicPrincipalBase *
              monthlyRoi *
              Math.pow(1 + monthlyRoi, remainingMonths)) /
            (Math.pow(1 + monthlyRoi, remainingMonths) - 1);
          lblNormalEmi.innerText = formatCurrency(postHolidayEmi);
        }

        interestAccrued = dynamicPrincipalBase * monthlyRoi;
        currentPayment = postHolidayEmi;
        principalComponent = currentPayment - interestAccrued;
        dynamicPrincipalBase = dynamicPrincipalBase - principalComponent;

        phaseTag = `<span style="background:#d4edda; color:#155724; padding:2px 6px; border-radius:4px; font-size:11px; font-weight:700;">Full Amortized EMI</span>`;
      }

      // Guard against negative balances at final maturity
      if (dynamicPrincipalBase < 0) {
        currentPayment += dynamicPrincipalBase;
        principalComponent += dynamicPrincipalBase;
        dynamicPrincipalBase = 0;
      }

      // Append Row to Table Matrix
      const row = document.createElement("tr");
      row.innerHTML = `
                <td><b>${month}</b></td>
                <td>${phaseTag}</td>
                <td>${formatCurrency(currentPayment)}</td>
                <td>${formatCurrency(interestAccrued)}</td>
                <td style="color: ${principalComponent >= 0 ? "#2e7d32" : "#c62828"}">
                    ${formatCurrency(principalComponent)}
                </td>
                <td><b>${formatCurrency(Math.max(0, dynamicPrincipalBase))}</b></td>
            `;
      tableBody.appendChild(row);

      if (dynamicPrincipalBase <= 0 && month > holidayMonths) break;
    }
  }

  [loanAmtInput, roiInput, tenorInput, holidayInput, chosenEmiInput].forEach(
    (element) => {
      element.addEventListener("input", calculateCyeMatrix);
    },
  );

  calculateCyeMatrix();
});
