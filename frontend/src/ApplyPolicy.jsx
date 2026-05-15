import { useState } from "react";
import { applyPolicy } from "./api";

const policyOptions = ["Health", "Life", "Vehicle", "Home", "Travel"];

const initialPolicyForm = {
  full_name: "",
  age: "",
  policy_type: "",
  sum_insured: ""
};

const getErrorMessage = (error, fallback) => {
  return error?.response?.data?.message || fallback;
};

export default function ApplyPolicy() {
  const [policyForm, setPolicyForm] = useState(initialPolicyForm);
  const [policyErrors, setPolicyErrors] = useState({});
  const [policyLoading, setPolicyLoading] = useState(false);
  const [policyResult, setPolicyResult] = useState(null);

  const validatePolicyForm = () => {
    const errors = {};

    if (!policyForm.full_name.trim() || policyForm.full_name.trim().length < 2) {
      errors.full_name = "Enter a valid full name.";
    }

    const age = Number(policyForm.age);
    if (!policyForm.age || Number.isNaN(age) || age < 18 || age > 100) {
      errors.age = "Age must be between 18 and 100.";
    }

    if (!policyForm.policy_type) {
      errors.policy_type = "Please select a policy type.";
    }

    const sumInsured = Number(policyForm.sum_insured);
    if (!policyForm.sum_insured || Number.isNaN(sumInsured) || sumInsured < 10000) {
      errors.sum_insured = "Sum insured must be at least 10,000.";
    }

    setPolicyErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onPolicySubmit = async (event) => {
    event.preventDefault();
    setPolicyResult(null);

    if (!validatePolicyForm()) return;

    setPolicyLoading(true);
    try {
      const response = await applyPolicy({
        ...policyForm,
        age: Number(policyForm.age),
        sum_insured: Number(policyForm.sum_insured)
      });

      setPolicyResult({
        success: true,
        message: response.data?.message || "Policy application created.",
        policyId: response.data?.policy_id
      });
      setPolicyForm(initialPolicyForm);
      setPolicyErrors({});
    } catch (error) {
      setPolicyResult({
        success: false,
        message: getErrorMessage(error, "Failed to apply policy.")
      });
    } finally {
      setPolicyLoading(false);
    }
  };

  return (
    <>
      <h2>Apply Policy</h2>
      <form className="form" onSubmit={onPolicySubmit}>
        <label>
          Full Name
          <input
            type="text"
            value={policyForm.full_name}
            onChange={(e) =>
              setPolicyForm((prev) => ({ ...prev, full_name: e.target.value }))
            }
            placeholder="Enter full name"
          />
          {policyErrors.full_name && <span className="error">{policyErrors.full_name}</span>}
        </label>

        <label>
          Age
          <input
            type="number"
            value={policyForm.age}
            onChange={(e) => setPolicyForm((prev) => ({ ...prev, age: e.target.value }))}
            placeholder="Enter age"
          />
          {policyErrors.age && <span className="error">{policyErrors.age}</span>}
        </label>

        <label>
          Policy Type
          <select
            value={policyForm.policy_type}
            onChange={(e) =>
              setPolicyForm((prev) => ({ ...prev, policy_type: e.target.value }))
            }
          >
            <option value="">Select policy type</option>
            {policyOptions.map((policyType) => (
              <option key={policyType} value={policyType}>
                {policyType}
              </option>
            ))}
          </select>
          {policyErrors.policy_type && (
            <span className="error">{policyErrors.policy_type}</span>
          )}
        </label>

        <label>
          Sum Insured
          <input
            type="number"
            value={policyForm.sum_insured}
            onChange={(e) =>
              setPolicyForm((prev) => ({ ...prev, sum_insured: e.target.value }))
            }
            placeholder="Enter sum insured"
          />
          {policyErrors.sum_insured && (
            <span className="error">{policyErrors.sum_insured}</span>
          )}
        </label>

        <button type="submit" disabled={policyLoading}>
          {policyLoading ? "Submitting..." : "Submit Application"}
        </button>

        {policyResult && (
          <div className={policyResult.success ? "notice success" : "notice failure"}>
            <p>{policyResult.message}</p>
            {policyResult.success && policyResult.policyId && (
              <p>
                Policy ID: <strong>{policyResult.policyId}</strong>
              </p>
            )}
          </div>
        )}
      </form>
    </>
  );
}
