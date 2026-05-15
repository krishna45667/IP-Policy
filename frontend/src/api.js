import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  timeout: 10000
});

export const applyPolicy = (payload) => api.post("/policies/apply", payload);
export const requestClaim = (payload) => api.post("/claims/request", payload);
export const fetchPolicies = () => api.get("/policies");
export const fetchClaims = () => api.get("/claims");
