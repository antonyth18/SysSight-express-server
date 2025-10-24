import express from "express";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "2mb" }));

let metricsData = [];

app.post("/metrics", (req, res) => {
  const data = req.body;

  if (!data.timestamp) {
    data.timestamp = new Date().toISOString();
  }

  console.log(`Received metrics from ${data.host_id || "unknown-host"}`);

  metricsData.push(data);

  if (metricsData.length > 100) {
    metricsData.shift();
  }

  res.status(200).json({ message: "Metrics received" });
});

app.get("/metrics", (req, res) => {
  res.json({
    count: metricsData.length,
    metrics: metricsData
  });
});

app.get("/metrics/:host_id", (req, res) => {
  const hostMetrics = metricsData.filter(
    (m) => m.host_id === req.params.host_id
  );
  res.json({
    host_id: req.params.host_id,
    count: hostMetrics.length,
    metrics: hostMetrics
  });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
