
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const SPRING_URL = "http://localhost:8081";

// ================= AIRCRAFT REGISTRY =================

app.get("/api/aircraft", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/aircraft`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Aircraft fetch failed" });
  }
});

app.get("/api/aircraft/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/aircraft/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Aircraft fetch failed" });
  }
});

app.post("/api/aircraft", async (req, res) => {
  try {
    const response = await axios.post(
      `${SPRING_URL}/api/aircraft`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Aircraft creation failed" });
  }
});

app.delete("/api/aircraft/:id", async (req, res) => {
  try {
    await axios.delete(`${SPRING_URL}/api/aircraft/${req.params.id}`);
    res.json({ message: "Aircraft deleted" });
  } catch (error) {
    res.status(500).json({ message: "Aircraft deletion failed" });
  }
});

// ================= COMPONENT LIFE TRACKING =================

app.get("/api/components", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/components`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Components fetch failed" });
  }
});

app.get("/api/components/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/components/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Component fetch failed" });
  }
});

app.post("/api/components", async (req, res) => {
  try {
    const response = await axios.post(
      `${SPRING_URL}/api/components`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Component creation failed" });
  }
});

app.put("/api/components/:id", async (req, res) => {
  try {
    const response = await axios.put(
      `${SPRING_URL}/api/components/${req.params.id}`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Component update failed" });
  }
});

app.delete("/api/components/:id", async (req, res) => {
  try {
    await axios.delete(`${SPRING_URL}/api/components/${req.params.id}`);
    res.json({ message: "Component deleted" });
  } catch (error) {
    res.status(500).json({ message: "Component deletion failed" });
  }
});

// ================= MAINTENANCE WORK ORDERS =================

app.get("/api/work-orders", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/work-orders`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Work orders fetch failed" });
  }
});

app.get("/api/work-orders/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/work-orders/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Work order fetch failed" });
  }
});

app.post("/api/work-orders", async (req, res) => {
  try {
    const response = await axios.post(
      `${SPRING_URL}/api/work-orders`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Work order creation failed" });
  }
});

app.put("/api/work-orders/:id", async (req, res) => {
  try {
    const response = await axios.put(
      `${SPRING_URL}/api/work-orders/${req.params.id}`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Work order update failed" });
  }
});

app.delete("/api/work-orders/:id", async (req, res) => {
  try {
    await axios.delete(
      `${SPRING_URL}/api/work-orders/${req.params.id}`
    );
    res.json({ message: "Work order deleted" });
  } catch (error) {
    res.status(500).json({ message: "Work order deletion failed" });
  }
});

// ================= DEFECT & INCIDENT REPORTING =================

app.get("/api/defects", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/defects`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Defects fetch failed" });
  }
});

app.get("/api/defects/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/defects/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Defect fetch failed" });
  }
});

app.post("/api/defects", async (req, res) => {
  try {
    const response = await axios.post(
      `${SPRING_URL}/api/defects`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Defect creation failed" });
  }
});

app.put("/api/defects/:id", async (req, res) => {
  try {
    const response = await axios.put(
      `${SPRING_URL}/api/defects/${req.params.id}`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Defect update failed" });
  }
});

app.delete("/api/defects/:id", async (req, res) => {
  try {
    await axios.delete(
      `${SPRING_URL}/api/defects/${req.params.id}`
    );
    res.json({ message: "Defect deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Defect deletion failed" });
  }
});

// ================= INSPECTION & APPROVAL =================

// Get all inspection records
app.get("/api/inspections", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/inspections`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Inspections fetch failed" });
  }
});

// Get inspection by ID
app.get("/api/inspections/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/inspections/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Inspection fetch failed" });
  }
});

// Create inspection record
app.post("/api/inspections", async (req, res) => {
  try {
    const response = await axios.post(
      `${SPRING_URL}/api/inspections`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Inspection creation failed" });
  }
});

// Update inspection record
app.put("/api/inspections/:id", async (req, res) => {
  try {
    const response = await axios.put(
      `${SPRING_URL}/api/inspections/${req.params.id}`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Inspection update failed" });
  }
});

// Delete inspection record
app.delete("/api/inspections/:id", async (req, res) => {
  try {
    await axios.delete(
      `${SPRING_URL}/api/inspections/${req.params.id}`
    );
    res.json({ message: "Inspection deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Inspection deletion failed" });
  }
});

// ================= START GATEWAY =================

app.listen(5000, () => {
  console.log("AircraftCare Gateway running on port 5000");
});
