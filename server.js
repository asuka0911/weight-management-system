const express = require("express");
const fs = require("fs-extra");
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname)); // 提供根目錄的 HTML 文件
app.use(require("cors")());

// 檔案路徑設定
const usersPath = path.join(__dirname, "data", "users.json");
const recordsDir = path.join(__dirname, "data", "records");
const settingsDir = path.join(__dirname, "data", "settings");

// 確保目錄存在
fs.ensureDirSync(path.join(__dirname, "data"));
fs.ensureDirSync(recordsDir);
fs.ensureDirSync(settingsDir);

// ✅ 使用者資料
app.get("/users", async (req, res) => {
  const users = await fs.readJSON(usersPath).catch(() => []);
  res.json(users);
});

app.post("/users", async (req, res) => {
  try {
    // 檢查是否為批量匯入（陣列）
    if (Array.isArray(req.body)) {
      // 批量匯入使用者
      await fs.writeJSON(usersPath, req.body, { spaces: 2 });
      res.sendStatus(200);
    } else {
      // 單一使用者新增
      const { code, name, grade } = req.body;
      const users = await fs.readJSON(usersPath).catch(() => []);
      users.push({ code, name, grade });
      await fs.writeJSON(usersPath, users, { spaces: 2 });
      res.sendStatus(200);
    }
  } catch (error) {
    console.error('新增/匯入使用者失敗:', error);
    res.status(500).send('新增/匯入使用者失敗');
  }
});

app.delete("/users/:code", async (req, res) => {
  const users = await fs.readJSON(usersPath).catch(() => []);
  const updated = users.filter(u => u.code !== req.params.code);
  await fs.writeJSON(usersPath, updated, { spaces: 2 });
  res.sendStatus(200);
});

// 更新使用者資料
app.put("/users/:index", async (req, res) => {
  const { code, name, grade } = req.body;
  const index = parseInt(req.params.index);
  const users = await fs.readJSON(usersPath).catch(() => []);
  
  if (index >= 0 && index < users.length) {
    users[index] = { code, name, grade };
    await fs.writeJSON(usersPath, users, { spaces: 2 });
    res.sendStatus(200);
  } else {
    res.status(404).send("使用者不存在");
  }
});

// ✅ 體重紀錄
app.get("/records/:code", async (req, res) => {
  const file = path.join(recordsDir, `${req.params.code}.json`);
  const data = await fs.readJSON(file).catch(() => []);
  res.json(data);
});
app.post("/records/:code", async (req, res) => {
  const file = path.join(recordsDir, `${req.params.code}.json`);
  await fs.writeJSON(file, req.body, { spaces: 2 });
  res.sendStatus(200);
});

// ✅ 目標設定
app.get("/settings/:code", async (req, res) => {
  const file = path.join(settingsDir, `${req.params.code}.json`);
  const data = await fs.readJSON(file).catch(() => ({}));
  res.json(data);
});
app.post("/settings/:code", async (req, res) => {
  const file = path.join(settingsDir, `${req.params.code}.json`);
  await fs.writeJSON(file, req.body, { spaces: 2 });
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
