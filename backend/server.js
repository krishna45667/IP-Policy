const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const MONGO_URI = "mongodb+srv://Root:Root%40123@cluster0.59ir5ta.mongodb.net/insurance?appName=Cluster0";

mongoose.connect(MONGO_URI)
  .then(() => console.log("Connected to MongoDB successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

const policySchema = new mongoose.Schema({
  policy_id: String,
  full_name: String,
  age: Number,
  policy_type: String,
  sum_insured: Number,
  created_at: Date
});

const claimSchema = new mongoose.Schema({
  claim_id: String,
  policy_id: String,
  claim_amount: Number,
  reason: String,
  status: String,
  created_at: Date
});

const Policy = mongoose.model("Policy", policySchema);
const Claim = mongoose.model("Claim", claimSchema);

const POLICY_TYPES = ["Health", "Life", "Vehicle", "Home", "Travel"];

const isPositiveNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0;
};

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/policies", async (_req, res) => {
  try {
    const policies = await Policy.find({}, "-_id -__v");
    res.json({ policies });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching policies." });
  }
});

app.get("/claims", async (_req, res) => {
  try {
    const claims = await Claim.find({}, "-_id -__v");
    res.json({ claims });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching claims." });
  }
});

app.post("/policies/apply", async (req, res) => {
  try {
    const { full_name, age, policy_type, sum_insured } = req.body;

    if (!full_name || typeof full_name !== "string" || full_name.trim().length < 2) {
      return res.status(400).json({ message: "Full name must be at least 2 characters long." });
    }

    if (!isPositiveNumber(age) || Number(age) < 18 || Number(age) > 100) {
      return res.status(400).json({ message: "Age must be between 18 and 100." });
    }

    if (!policy_type || !POLICY_TYPES.includes(policy_type)) {
      return res.status(400).json({ message: "Please choose a valid policy type." });
    }

    if (!isPositiveNumber(sum_insured) || Number(sum_insured) < 10000) {
      return res.status(400).json({ message: "Sum insured must be a valid amount (minimum 10,000)." });
    }

    if (Number(age) > 70 && Number(sum_insured) > 500000) {
      return res.status(400).json({
        message: "Application rejected: high sum insured for selected age profile."
      });
    }

    const policyId = `POL-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const policy = new Policy({
      policy_id: policyId,
      full_name: full_name.trim(),
      age: Number(age),
      policy_type,
      sum_insured: Number(sum_insured),
      created_at: new Date()
    });

    await policy.save();

    return res.status(201).json({
      message: "Policy application submitted successfully.",
      policy_id: policyId
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error during policy application." });
  }
});

app.post("/claims/request", async (req, res) => {
  try {
    const { policy_id, claim_amount, reason } = req.body;

    if (!policy_id || typeof policy_id !== "string") {
      return res.status(400).json({ message: "Policy ID is required." });
    }

    if (!isPositiveNumber(claim_amount)) {
      return res.status(400).json({ message: "Claim amount must be a positive number." });
    }

    if (!reason || typeof reason !== "string" || reason.trim().length < 5) {
      return res.status(400).json({ message: "Please provide a reason with at least 5 characters." });
    }

    const policy = await Policy.findOne({ policy_id: { $regex: new RegExp(`^${policy_id.trim()}$`, "i") } });
    
    if (!policy) {
      return res.status(404).json({ message: "Policy not found." });
    }

    const amount = Number(claim_amount);

    const approvedClaims = await Claim.find({ policy_id: policy.policy_id, status: "approved" });
    const totalApproved = approvedClaims.reduce((sum, c) => sum + c.claim_amount, 0);

    const remainingInsured = policy.sum_insured - totalApproved;
    const status = amount <= remainingInsured ? "approved" : "rejected";

    let claimMessage = "Claim request processed.";
    if (status === "rejected") {
      claimMessage = `Claim rejected. Remaining coverage is ${remainingInsured}.`;
    }

    const claimId = `CLM-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const claim = new Claim({
      claim_id: claimId,
      policy_id: policy.policy_id,
      claim_amount: amount,
      reason: reason.trim(),
      status,
      created_at: new Date()
    });

    await claim.save();

    return res.status(201).json({
      message: claimMessage,
      claim_id: claimId,
      status
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error during claim request." });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
