const express = require('express');
const mysql = require('mysql2'); 
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

// --- CẤU HÌNH KẾT NỐI DATABASE ---
const db = mysql.createConnection({
    user: "root",
    host: "localhost",
    password: "", 
    port: 3307,   // Port Laragon của bạn
    database: "demo_do_an", 
});

// Kiểm tra kết nối
db.connect((err) => {
    if (err) {
        console.error("❌ Lỗi kết nối Database: " + err.stack);
        return;
    }
    console.log("✅ Đã kết nối Database thành công.");
});

// --- CÁC ĐƯỜNG DẪN API DANH SÁCH ---

app.get('/api/species', (req, res) => {
    db.query("SELECT * FROM species", (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

app.get('/api/plants', (req, res) => {
    db.query("SELECT * FROM plants", (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

app.get('/api/filters', (req, res) => {
    db.query("SELECT * FROM filters", (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

app.get('/api/substrates', (req, res) => {
    db.query("SELECT * FROM substrates", (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

// --- PHẦN MỚI: API LẤY CHI TIẾT THEO ID ---

// 1. Chi tiết sinh vật
app.get('/api/species/:id', (req, res) => {
    const id = req.params.id;
    db.query("SELECT * FROM species WHERE id = ?", [id], (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

// 2. Chi tiết cây thủy sinh
app.get('/api/plants/:id', (req, res) => {
    const id = req.params.id;
    db.query("SELECT * FROM plants WHERE id = ?", [id], (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

// 3. Chi tiết thiết bị lọc
app.get('/api/filters/:id', (req, res) => {
    const id = req.params.id;
    db.query("SELECT * FROM filters WHERE id = ?", [id], (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

// 4. Chi tiết đất nền
app.get('/api/substrates/:id', (req, res) => {
    const id = req.params.id;
    db.query("SELECT * FROM substrates WHERE id = ?", [id], (err, result) => {
        if (err) res.status(500).send(err);
        else res.send(result);
    });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
});