import { useState } from "react";
import { requestClaim } from "./api";

const initialClaimForm = {
  policy_id: "",
  claim_amount: "",
  reason: ""
};

const getErrorMessage = (error, fallback) => {
  return error?.response?.data?.message || fallback;
};

export default function ClaimRequest() {
  const [claimForm, setClaimForm] = useState(initialClaimForm);
  const [claimErrors, setClaimErrors] = useState({});
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimResult, setClaimResult] = useState(null);

  const validateClaimForm = () => {
    const errors = {};

    if (!claimForm.policy_id.trim()) {
      errors.policy_id = "Policy ID is required.";
    }

    const claimAmount = Number(claimForm.claim_amount);
    if (!claimForm.claim_amount || Number.isNaN(claimAmount) || claimAmount <= 0) {
      errors.claim_amount = "Claim amount must be a positive value.";
    }

    if (!claimForm.reason.trim() || claimForm.reason.trim().length < 5) {
      errors.reason = "Reason must be at least 5 characters.";
    }

    setClaimErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onClaimSubmit = async (event) => {
    event.preventDefault();
    setClaimResult(null);

    if (!validateClaimForm()) return;

    setClaimLoading(true);
    try {
      const response = await requestClaim({
        ...claimForm,
        claim_amount: Number(claimForm.claim_amount)
      });

      setClaimResult({
        success: true,
        message: response.data?.message || "Claim processed.",
        status: response.data?.status
      });
      setClaimForm(initialClaimForm);
      setClaimErrors({});
    } catch (error) {
      setClaimResult({
        success: false,
        message: getErrorMessage(error, "Failed to request claim.")
      });
    } finally {
      setClaimLoading(false);
    }
  };

  return (
    <>
      <h2>Claim Request</h2>
      <form className="form" onSubmit={onClaimSubmit}>
        <label>
          Policy ID
          <input
            type="text"
            value={claimForm.policy_id}
            onChange={(e) =>
              setClaimForm((prev) => ({ ...prev, policy_id: e.target.value }))
            }
            placeholder="Enter policy ID"
          />
          {claimErrors.policy_id && <span className="error">{claimErrors.policy_id}</span>}
        </label>

        <label>
          Claim Amount
          <input
            type="number"
            value={claimForm.claim_amount}
            onChange={(e) =>
              setClaimForm((prev) => ({ ...prev, claim_amount: e.target.value }))
            }
            placeholder="Enter claim amount"
          />
          {claimErrors.claim_amount && (
            <span className="error">{claimErrors.claim_amount}</span>
          )}
        </label>

        <label>
          Reason
          <textarea
            value={claimForm.reason}
            onChange={(e) => setClaimForm((prev) => ({ ...prev, reason: e.target.value }))}
            placeholder="Describe your claim reason"
            rows={4}
          />
          {claimErrors.reason && <span className="error">{claimErrors.reason}</span>}
        </label>

        <button type="submit" disabled={claimLoading}>
          {claimLoading ? "Submitting..." : "Submit Claim"}
        </button>

        {claimResult && (
          <div className={!claimResult.success || claimResult.status === "rejected" ? "notice failure" : "notice success"}>
            <p>{claimResult.message}</p>
            {claimResult.success && claimResult.status && (
              <p>
                Claim Status: <strong>{claimResult.status.toUpperCase()}</strong>
              </p>
            )}
          </div>
        )}
      </form>
    </>
  );
}
