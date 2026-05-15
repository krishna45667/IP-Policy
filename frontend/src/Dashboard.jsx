import { useState, useEffect } from "react";
import { fetchPolicies, fetchClaims } from "./api";

export default function Dashboard() {
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);
  const [dashboardError, setDashboardError] = useState("");

  const loadDashboard = async () => {
    setDashboardLoading(true);
    setDashboardError("");
    try {
      const [policiesResponse, claimsResponse] = await Promise.all([
        fetchPolicies(),
        fetchClaims()
      ]);
      setPolicies(policiesResponse.data?.policies || []);
      setClaims(claimsResponse.data?.claims || []);
    } catch {
      setDashboardError("Could not load dashboard data. Please try again.");
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <>
      <h2>Dashboard</h2>
      <section className="dashboard">
        <button type="button" onClick={loadDashboard} disabled={dashboardLoading}>
          {dashboardLoading ? "Refreshing..." : "Refresh Dashboard"}
        </button>
        {dashboardError && <p className="error-block">{dashboardError}</p>}

        <div className="grid">
          <div>
            <h3>All Policies</h3>
            {policies.length === 0 ? (
              <p className="muted">No policies found.</p>
            ) : (
              <ul className="list">
                {policies.map((policy) => (
                  <li key={policy.policy_id}>
                    <strong>{policy.policy_id}</strong> - {policy.full_name} (
                    {policy.policy_type}) - {policy.sum_insured}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3>All Claims</h3>
            {claims.length === 0 ? (
              <p className="muted">No claims found.</p>
            ) : (
              <ul className="list">
                {claims.map((claim) => (
                  <li key={claim.claim_id}>
                    <strong>{claim.claim_id}</strong> - {claim.policy_id} -{" "}
                    <span className={claim.status === "approved" ? "approved" : "rejected"}>
                      {claim.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
