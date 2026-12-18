
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

// ================= MIDDLEWARE =================

const corsOptions = {
  origin: [
    "https://aircraft-care.vercel.app",
    "http://localhost:5173"
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.use(express.json());

// Spring Boot backend URL
const SPRING_URL =
  process.env.SPRING_URL || "http://localhost:8081";

// ================= HEALTH CHECK =================

app.get("/", (req, res) => {
  res.json({
    message: "AircraftCare Gateway is running successfully!",
    status: "ACTIVE"
  });
});

// ================= COMMON ERROR HANDLER =================

const handleError = (res, message, error) => {
  console.error(message, error.message);

  res.status(error.response?.status || 500).json({
    message,
    error: error.response?.data || error.message
  });
};

// ================= AUTHENTICATION =================

app.post("/api/auth/login", async (req, res) => {
  try {
    const response = await axios.post(
      `${SPRING_URL}/api/auth/login`,
      req.body
    );

    res.json(response.data);
  } catch (error) {
    handleError(res, "Login failed", error);
  }
});

// ================= AIRCRAFT REGISTRY =================

app.get("/api/aircraft", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/aircraft`);
    res.json(response.data);
  } catch (error) {
    handleError(res, "Aircraft fetch failed", error);
  }
});

app.get("/api/aircraft/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/aircraft/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    handleError(res, "Aircraft fetch failed", error);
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
    handleError(res, "Aircraft creation failed", error);
  }
});

app.delete("/api/aircraft/:id", async (req, res) => {
  try {
    await axios.delete(
      `${SPRING_URL}/api/aircraft/${req.params.id}`
    );
    res.json({ message: "Aircraft deleted successfully" });
  } catch (error) {
    handleError(res, "Aircraft deletion failed", error);
  }
});

// ================= COMPONENT LIFE TRACKING =================

app.get("/api/components", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/components`);
    res.json(response.data);
  } catch (error) {
    handleError(res, "Components fetch failed", error);
  }
});

app.get("/api/components/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/components/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    handleError(res, "Component fetch failed", error);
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
    handleError(res, "Component creation failed", error);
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
    handleError(res, "Component update failed", error);
  }
});

app.delete("/api/components/:id", async (req, res) => {
  try {
    await axios.delete(
      `${SPRING_URL}/api/components/${req.params.id}`
    );
    res.json({ message: "Component deleted successfully" });
  } catch (error) {
    handleError(res, "Component deletion failed", error);
  }
});

// ================= MAINTENANCE WORK ORDERS =================

app.get("/api/work-orders", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/work-orders`);
    res.json(response.data);
  } catch (error) {
    handleError(res, "Work orders fetch failed", error);
  }
});

app.get("/api/work-orders/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/work-orders/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    handleError(res, "Work order fetch failed", error);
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
    handleError(res, "Work order creation failed", error);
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
    handleError(res, "Work order update failed", error);
  }
});

app.delete("/api/work-orders/:id", async (req, res) => {
  try {
    await axios.delete(
      `${SPRING_URL}/api/work-orders/${req.params.id}`
    );
    res.json({ message: "Work order deleted successfully" });
  } catch (error) {
    handleError(res, "Work order deletion failed", error);
  }
});

// ================= DEFECT & INCIDENT REPORTING =================

app.get("/api/defects", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/defects`);
    res.json(response.data);
  } catch (error) {
    handleError(res, "Defects fetch failed", error);
  }
});

app.get("/api/defects/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/defects/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    handleError(res, "Defect fetch failed", error);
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
    handleError(res, "Defect creation failed", error);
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
    handleError(res, "Defect update failed", error);
  }
});

app.delete("/api/defects/:id", async (req, res) => {
  try {
    await axios.delete(`${SPRING_URL}/api/defects/${req.params.id}`);
    res.json({ message: "Defect deleted successfully" });
  } catch (error) {
    handleError(res, "Defect deletion failed", error);
  }
});

// ================= INSPECTION & APPROVAL =================

app.get("/api/inspections", async (req, res) => {
  try {
    const response = await axios.get(`${SPRING_URL}/api/inspections`);
    res.json(response.data);
  } catch (error) {
    handleError(res, "Inspections fetch failed", error);
  }
});

app.get("/api/inspections/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `${SPRING_URL}/api/inspections/${req.params.id}`
    );
    res.json(response.data);
  } catch (error) {
    handleError(res, "Inspection fetch failed", error);
  }
});

app.post("/api/inspections", async (req, res) => {
  try {
    const response = await axios.post(
      `${SPRING_URL}/api/inspections`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    handleError(res, "Inspection creation failed", error);
  }
});

app.put("/api/inspections/:id", async (req, res) => {
  try {
    const response = await axios.put(
      `${SPRING_URL}/api/inspections/${req.params.id}`,
      req.body
    );
    res.json(response.data);
  } catch (error) {
    handleError(res, "Inspection update failed", error);
  }
});

app.delete("/api/inspections/:id", async (req, res) => {
  try {
    await axios.delete(
      `${SPRING_URL}/api/inspections/${req.params.id}`
    );
    res.json({ message: "Inspection deleted successfully" });
  } catch (error) {
    handleError(res, "Inspection deletion failed", error);
  }
});

// ================= START GATEWAY =================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`AircraftCare Gateway running on port ${PORT}`);
  console.log(`Spring Boot URL: ${SPRING_URL}`);
});
