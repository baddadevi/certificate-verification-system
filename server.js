const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const xlsx = require('xlsx');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'))

// 1. Connect to MongoDB (Replace with your own URI if you have one)
mongoose.connect('mongodb://Anjibabunakka_db_user:NAnjibabu143@ac-vu0zuxs-shard-00-00.5lqhh0h.mongodb.net:27017,ac-vu0zuxs-shard-00-01.5lqhh0h.mongodb.net:27017,ac-vu0zuxs-shard-00-02.5lqhh0h.mongodb.net:27017/certSystem?ssl=true&replicaSet=atlas-wtjcib-shard-0&authSource=admin&appName=Cluster0')
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch(err => console.error("❌ Connection error:", err));

// 2. Define the Certificate Schema (The "Blueprint")
const certificateSchema = new mongoose.Schema({
    certificateId: { type: String, unique: true },
    studentName: String,
    internshipDomain: String,
    startDate: String,
    endDate: String
});

const Certificate = mongoose.model('Certificate', certificateSchema);

// 3. Configure File Upload (Multer)
const upload = multer({ dest: 'uploads/' });

// 4. ROUTE: Bulk Upload Excel (Admin)
app.post('/api/admin/upload', upload.single('file'), async (req, res) => {
    try {
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        // Insert data into MongoDB
        await Certificate.insertMany(data);
        res.status(200).json({ message: `Successfully uploaded ${data.length} certificates!` });
    } catch (error) {
        res.status(500).json({ message: "Error processing Excel file", error });
    }
});

// 5. ROUTE: Search Certificate (Student)
app.get('/api/certificates/:id', async (req, res) => {
    try {
        const cert = await Certificate.findOne({ certificateId: req.params.id });
        if (cert) {
            res.json(cert);
        } else {
            res.status(404).json({ message: "Not found" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));