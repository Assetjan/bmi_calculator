const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));


app.use(express.static(path.join(__dirname, "public")));

function bmiCategory(bmi) {
  if (bmi < 18.5) return { label: "Underweight", css: "underweight" };
  if (bmi < 24.9) return { label: "Normal weight", css: "normal" };
  if (bmi < 29.9) return { label: "Overweight", css: "overweight" };
  return { label: "Obese", css: "obese" };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderPage({ weight = "", height = "", bmi = null, category = null, error = "" } = {}) {
  const weightSafe = escapeHtml(weight);
  const heightSafe = escapeHtml(height);

  const errorHtml = error
    ? `<p class="error" role="alert">${escapeHtml(error)}</p>`
    : "";

  const resultHtml = bmi !== null && category
    ? `
      <div class="result ${category.css}">
        <div><strong>BMI:</strong> ${bmi.toFixed(2)}</div>
        <div><strong>Category:</strong> ${escapeHtml(category.label)}</div>
      </div>
    `
    : "";

  return `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>BMI Calculator</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div class="wrap">
    <h1>BMI Calculator</h1>
    <p class="sub">Enter your weight (kg) and height (m).</p>

    ${errorHtml}

    <form action="/calculate-bmi" method="POST" class="form" novalidate>
      <label class="field">
        Weight (kg)
        <input name="weight" type="number" step="0.01" min="0" required value="${weightSafe}" placeholder="e.g. 70" />
      </label>

      <label class="field">
        Height (m)
        <input name="height" type="number" step="0.01" min="0" required value="${heightSafe}" placeholder="e.g. 1.75" />
      </label>

      <button type="submit">Calculate</button>
    </form>

    ${resultHtml}

    <p class="footer">Formula: BMI = weight (kg) / height² (m)</p>
  </div>
</body>
</html>
`;
}


app.get("/", (req, res) => {
  res.status(200).send(renderPage());
});


app.post("/calculate-bmi", (req, res) => {
  const weight = Number(req.body.weight);
  const height = Number(req.body.height);

  if (!Number.isFinite(weight) || !Number.isFinite(height) || weight <= 0 || height <= 0) {
    return res.status(400).send(renderPage({
      weight: req.body.weight ?? "",
      height: req.body.height ?? "",
      error: "Please enter positive numbers for weight (kg) and height (m).",
    }));
  }

  const bmi = weight / (height * height);
  const category = bmiCategory(bmi);

  return res.status(200).send(renderPage({
    weight: req.body.weight,
    height: req.body.height,
    bmi,
    category,
  }));
});

app.listen(PORT, () => {
  console.log(`BMI Calculator running at http://localhost:${PORT}`);
});
