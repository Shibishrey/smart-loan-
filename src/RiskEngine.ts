export interface ApplicantData {
  id?: string;
  gross_monthly_income: number;
  total_monthly_debt: number;
  credit_score: number;
  employment_tenure_years: number;
  loan_amount: number;
  collateral_value: number;
}

export interface UnderwritingDecision {
  application_id: string;
  risk_score: number;
  tier: number;
  decision_status: 'Auto-Approve' | 'Manual Review' | 'Auto-Decline';
  recommended_apr: number;
  reasoning_notes: string[];
  primary_driver: string;
  dti_ratio: number;
  ltv_ratio: number;
}

export class RiskEngine {
  private static BASE_RATE = 5.0; // 5.0%

  static evaluate(data: ApplicantData): UnderwritingDecision {
    const {
      gross_monthly_income,
      total_monthly_debt,
      credit_score,
      employment_tenure_years,
      loan_amount,
      collateral_value
    } = data;

    // Feature Engineering
    const dti = total_monthly_debt / gross_monthly_income;
    const ltv = loan_amount / collateral_value;
    const income_stability_score = (gross_monthly_income * 12 * employment_tenure_years) / loan_amount;

    let tier = 4;
    let fallbackToTier3Resilience = false;
    let notes: string[] = [];
    let driver = '';
    
    // Evaluate constraints (worst-case determines tier)
    const meetsTier1 = credit_score >= 750 && dti <= 0.30 && ltv <= 0.80;
    const meetsTier2 = credit_score >= 680 && dti <= 0.40 && ltv <= 0.90;
    const meetsTier3 = credit_score >= 620 && dti <= 0.50 && ltv <= 0.95;

    if (meetsTier1) {
      tier = 1;
      driver = "Exceptional credit profile and low debt burden.";
      notes.push("FICO is excellent (>= 750).");
      notes.push("DTI is well within preferred limits (<= 30%).");
      notes.push("LTV provides strong collateral backing (<= 80%).");
    } else if (meetsTier2) {
      tier = 2;
      driver = "Solid overall financial health.";
      notes.push("Meets standard market criteria.");
      if (credit_score < 750) notes.push("Credit score is good, but outside elite tier.");
      if (dti > 0.30) notes.push("DTI is acceptable but limits prime rate eligibility.");
    } else if (meetsTier3) {
      tier = 3;
      driver = "Borderline financial metrics requiring manual verification.";
      if (credit_score < 680) driver = "Credit score requires manual review.";
      if (dti > 0.40) driver = "High Debt-to-Income ratio requires manual review.";
      if (ltv > 0.90) driver = "High Loan-to-Value ratio pushes risk profile up.";
      notes.push("Requires Underwriter review.");
    } else {
      tier = 4;
      driver = "Metrics fall outside of acceptable risk parameters.";
      
      // Resilience Check (Financial Inclusion SDG 8)
      if (credit_score < 620 && dti <= 0.50 && ltv <= 0.95) {
        if (income_stability_score >= 1.5) {
          tier = 3;
          fallbackToTier3Resilience = true;
          driver = "Financial Inclusion: High Income Stability offsets low Credit Score.";
          notes.push(`FICO (${credit_score}) triggered auto-decline, but Resilience Check passed.`);
          notes.push(`Income Stability Score is ${income_stability_score.toFixed(2)} (Target >= 1.5).`);
          notes.push("Flagged for Alternative Data Review.");
        } else {
          driver = "Insufficient credit depth and income stability.";
          notes.push(`Failed Resilience Check. Income Stability is ${income_stability_score.toFixed(2)}.`);
        }
      } else {
        if (dti > 0.50) notes.push("Debt-to-Income ratio critically high (> 50%).");
        if (ltv > 0.95) notes.push("Loan-to-Value ratio critically high (> 95%).");
        if (credit_score < 620) notes.push("Credit score falls in high-risk band (< 620).");
      }
    }

    // Risk Score Calculation (0-100)
    // FICO contributes 40 points, maxing at 800
    const ficoScore = Math.min((credit_score / 800) * 40, 40);
    // DTI contributes 30 points. Ideal is 0.1, worst is 0.6
    const dtiScore = Math.max(0, (1 - (dti / 0.6)) * 30);
    // LTV contributes 30 points. Ideal is 0.5, worst is 1.0
    const ltvScore = Math.max(0, (1 - ((ltv - 0.5) / 0.5)) * 30);
    
    let risk_score = Math.round(ficoScore + dtiScore + ltvScore);
    risk_score = Math.min(100, Math.max(0, risk_score));

    // Status Assignment
    let decision_status: UnderwritingDecision['decision_status'];
    if (tier === 1 || tier === 2) {
      decision_status = 'Auto-Approve';
    } else if (tier === 3) {
      decision_status = 'Manual Review';
    } else {
      decision_status = 'Auto-Decline';
    }

    // Dynamic APR Calculation
    let risk_factor = 0;
    if (tier === 1) risk_factor = 0;       // Base rate
    else if (tier === 2) risk_factor = 2;  // +1.0%
    else if (tier === 3) risk_factor = fallbackToTier3Resilience ? 7 : 5; // +3.5% or +2.5%
    else risk_factor = 10;                 // Hypothetical, since declined
    
    const recommended_apr = RiskEngine.BASE_RATE + (risk_factor * 0.5);

    return {
      application_id: data.id || `SML-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      risk_score,
      tier,
      decision_status,
      recommended_apr,
      reasoning_notes: notes,
      primary_driver: driver,
      dti_ratio: dti,
      ltv_ratio: ltv
    };
  }
}
