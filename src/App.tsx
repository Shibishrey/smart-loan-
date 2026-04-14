import { useState, type FormEvent, useEffect } from 'react';
import './index.css';
import { RiskEngine, type ApplicantData, type UnderwritingDecision } from './RiskEngine';

function App() {
  const [formData, setFormData] = useState<ApplicantData>({
    gross_monthly_income: 12000,
    total_monthly_debt: 3500,
    credit_score: 720,
    employment_tenure_years: 5,
    loan_amount: 500000,
    collateral_value: 600000,
  });

  const [result, setResult] = useState<UnderwritingDecision | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Initial evaluation for demo purposes
    handleEvaluate();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: Number(value) }));
  };

  const handleEvaluate = (e?: FormEvent) => {
    if (e) e.preventDefault();
    setIsAnimating(true);
    
    // Simulate slight processing delay for effect
    setTimeout(() => {
      const decision = RiskEngine.evaluate(formData);
      setResult(decision);
      setIsAnimating(false);
    }, 600);
  };

  const renderTierBadge = (tier: number, status: string) => {
    const className = `tier-badge tier-${tier}`;
    return <div className={className}>{status} (Tier {tier})</div>;
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="title-glow">SmartLoan</h1>
        <p className="subtitle">AI Underwriting & Risk Stratification</p>
      </header>

      <div className="grid-2">
        {/* Input Form Panel */}
        <div className="glass-panel">
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-blue)' }}>Applicant Data</h2>
          <form onSubmit={handleEvaluate}>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="input-group">
                <label>Gross Monthly Income ($)</label>
                <input type="number" name="gross_monthly_income" value={formData.gross_monthly_income} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>Total Monthly Debt ($)</label>
                <input type="number" name="total_monthly_debt" value={formData.total_monthly_debt} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="input-group">
                <label>Credit Score (FICO)</label>
                <input type="number" name="credit_score" value={formData.credit_score} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>Employment Tenure (Years)</label>
                <input type="number" name="employment_tenure_years" value={formData.employment_tenure_years} onChange={handleChange} required step="0.1" />
              </div>
            </div>

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="input-group">
                <label>Requested Loan Amount ($)</label>
                <input type="number" name="loan_amount" value={formData.loan_amount} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>Collateral Value ($)</label>
                <input type="number" name="collateral_value" value={formData.collateral_value} onChange={handleChange} required />
              </div>
            </div>

            <button type="submit" className="primary-btn" style={{ marginTop: '1rem' }}>
              {isAnimating ? 'Processing...' : 'Run Risk Analysis'}
            </button>
          </form>
        </div>

        {/* Results Dashboard Panel */}
        <div className="glass-panel" style={{ opacity: isAnimating ? 0.6 : 1, transition: 'opacity 0.3s' }}>
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent-purple)' }}>Underwriting Intelligence</h2>
          
          {result ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>ID: {result.application_id}</span>
                {renderTierBadge(result.tier, result.decision_status)}
              </div>

              <div className="score-circle" style={{
                background: `conic-gradient(var(--accent-purple) ${result.risk_score}%, transparent ${result.risk_score}%)`,
              }}>
                <div style={{ background: 'var(--bg-dark)', width: '90%', height: '90%', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {result.risk_score}
                </div>
              </div>
              <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Overall Risk Score
              </div>

              <div className="grid-2" style={{ gap: '1rem' }}>
                <div className="stat-box">
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Debt-to-Income</div>
                  <div className="stat-value">{(result.dti_ratio * 100).toFixed(1)}%</div>
                </div>
                <div className="stat-box">
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Loan-to-Value</div>
                  <div className="stat-value">{(result.ltv_ratio * 100).toFixed(1)}%</div>
                </div>
                <div className="stat-box" style={{ gridColumn: 'span 2', background: 'rgba(0, 225, 255, 0.1)', borderColor: 'var(--accent-blue)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Dynamic APR (Risk-Adjusted)</div>
                  <div className="stat-value" style={{ fontSize: '2rem', color: 'var(--text-primary)' }}>{result.recommended_apr.toFixed(2)}%</div>
                </div>
              </div>

              <div className="xai-box">
                <div className="xai-title">Explainable AI (XAI) Logic Engine</div>
                <div style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '1.05rem' }}>
                  Primary Driver: {result.primary_driver}
                </div>
                <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {result.reasoning_notes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '3rem 0' }}>
              Run analysis to generate intelligence reporting.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
