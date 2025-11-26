const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5002;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'pet_adoption'
});

db.connect((err) => {
    if (err) return console.error('DB connection failed:', err);
    console.log('Connected to MySQL');
});


// ======================================================
//                    LOGIN ROUTE
// ======================================================

app.post('/api/login', (req, res) => {
    const { username, password, userType } = req.body;

    let query;

    if (userType === 'staff') {
        query = `
            SELECT staff_id AS id, username, full_name, 'staff' AS user_type 
            FROM staff
            WHERE username = ? AND password = ?
        `;
    } else {
        query = `
            SELECT adopter_id AS id, username, full_name, 'user' AS user_type
            FROM adopters
            WHERE username = ? AND password = ?
        `;
    }

    db.query(query, [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: "Database error" });

        if (results.length === 0)
            return res.json({ success: false, message: "Invalid username or password" });

        res.json({ success: true, user: results[0] });
    });
});


// ======================================================
//                     PET ROUTES
// ======================================================

app.get('/api/pets', (req, res) => {
    const query = `SELECT * FROM pets ORDER BY added_date DESC`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(results);
    });
});

app.get('/api/pets/available', (req, res) => {
    db.query(`SELECT * FROM pets WHERE status="Available" ORDER BY added_date DESC`,
        (err, results) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json(results);
        }
    );
});

app.post('/api/pets', (req, res) => {
    const { name, species, breed, age, gender, color, size, status, description, image_url } = req.body;

    const query = `
        INSERT INTO pets (name, species, breed, age, gender, color, size, status, description, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(query, [name, species, breed, age, gender, color, size, status, description, image_url], (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ success: true, pet_id: result.insertId });
    });
});

app.put('/api/pets/:id', (req, res) => {
    const { name, species, breed, age, gender, color, size, status, description, image_url } = req.body;

    const query = `
        UPDATE pets SET name=?, species=?, breed=?, age=?, gender=?, color=?, size=?, status=?, description=?, image_url=? 
        WHERE pet_id=?
    `;

    db.query(query, [name, species, breed, age, gender, color, size, status, description, image_url, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ success: true });
    });
});

app.delete('/api/pets/:id', (req, res) => {
    db.query(`DELETE FROM pets WHERE pet_id=?`, [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ success: true });
    });
});


// ======================================================
//               ADOPTION ROUTES (MATCHES YOUR TABLE)
// ======================================================

// Submit Adoption
app.post('/api/adoptions', (req, res) => {
    const { 
        pet_id, 
        adopter_name,
        adopter_email,
        adopter_phone,
        adopter_address,
        notes 
    } = req.body;

    const query = `
        INSERT INTO adoption_records 
        (pet_id, adopter_name, adopter_email, adopter_phone, adopter_address, notes, adoption_date) 
        VALUES (?, ?, ?, ?, ?, ?, CURDATE())
    `;

    db.query(
        query, 
        [pet_id, adopter_name, adopter_email, adopter_phone, adopter_address, notes],
        (err, result) => {
            if (err) {
                console.log("ADOPTION ERROR:", err);
                return res.status(500).json({ error: 'Database error' });
            }

            res.json({ success: true, adoption_id: result.insertId });
        }
    );
});


// Get all records
app.get('/api/adoptions', (req, res) => {
    const query = `
        SELECT 
            ar.adoption_id,
            ar.pet_id,
            p.name AS pet_name,
            ar.adopter_name,
            ar.adopter_email,
            ar.adopter_phone,
            ar.adopter_address,
            ar.adoption_date,
            ar.status,
            ar.notes,
            ar.created_at
        FROM adoption_records ar
        LEFT JOIN pets p ON ar.pet_id = p.pet_id
        ORDER BY ar.created_at DESC
    `;

    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(results);
    });
});

// Update status
app.put('/api/adoptions/:id', (req, res) => {
    const { status } = req.body;

    db.query(`UPDATE adoption_records SET status=? WHERE adoption_id=?`,
        [status, req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json({ success: true });
        }
    );
});

// Delete
app.delete('/api/adoptions/:id', (req, res) => {
    db.query(`DELETE FROM adoption_records WHERE adoption_id=?`,
        [req.params.id],
        (err) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json({ success: true });
        }
    );
});


// ======================================================
//        STAFF ROUTES (MATCHES YOUR staff TABLE)
// ======================================================

app.get('/api/staff', (req, res) => {
    db.query(
        `SELECT staff_id, username, full_name, employee_id, position, department, hire_date, phone, email, status 
         FROM staff ORDER BY hire_date DESC`,
        (err, results) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json(results);
        }
    );
});

app.post('/api/staff', (req, res) => {
    const {
        username, password, full_name, employee_id, position, department,
        hire_date, salary, phone, email, address, emergency_contact,
        emergency_phone, status
    } = req.body;

    const query = `
        INSERT INTO staff 
        (username, password, full_name, employee_id, position, department,
        hire_date, salary, phone, email, address, emergency_contact,
        emergency_phone, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(query, [
        username, password, full_name, employee_id, position, department,
        hire_date, salary, phone, email, address, emergency_contact,
        emergency_phone, status
    ], (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ success: true, staff_id: result.insertId });
    });
});

app.put('/api/staff/:id', (req, res) => {
    const {
        username, full_name, employee_id, position, department, hire_date,
        salary, phone, email, address, emergency_contact,
        emergency_phone, status
    } = req.body;

    const query = `
        UPDATE staff 
        SET username=?, full_name=?, employee_id=?, position=?, department=?, 
            hire_date=?, salary=?, phone=?, email=?, address=?, emergency_contact=?, 
            emergency_phone=?, status=?
        WHERE staff_id=?
    `;

    db.query(query, [
        username, full_name, employee_id, position, department, hire_date,
        salary, phone, email, address, emergency_contact, emergency_phone,
        status, req.params.id
    ], (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ success: true });
    });
});

app.delete('/api/staff/:id', (req, res) => {
    db.query(`DELETE FROM staff WHERE staff_id=?`, [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ success: true });
    });
});


// ======================================================
//             ADOPTER (USER) ROUTES
// ======================================================

app.post('/api/adopters/register', (req, res) => {
    const { username, password, full_name, email, phone, address } = req.body;

    db.query(`SELECT * FROM adopters WHERE username=?`, [username], (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });

        if (result.length)
            return res.json({ success: false, message: "Username already exists" });

        const q = `
            INSERT INTO adopters (username, password, full_name, email, phone, address)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(q, [username, password, full_name, email, phone, address], (err, result) => {
            if (err) return res.status(500).json({ error: "Database error" });
            res.json({ success: true, adopter_id: result.insertId });
        });
    });
});

app.post('/api/medical-records', (req, res) => {
    const { 
        pet_id, 
        visit_date, 
        veterinarian, 
        diagnosis, 
        treatment, 
        medication, 
        next_visit, 
        cost, 
        notes 
    } = req.body;

    const query = `
        INSERT INTO medical_records 
        (pet_id, visit_date, veterinarian, diagnosis, treatment, medication, next_visit, cost, notes) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        query,
        [
            pet_id,
            visit_date,
            veterinarian,
            diagnosis,
            treatment,
            medication,
            next_visit,
            cost,
            notes
        ],
        (err, result) => {
            if (err) {
                console.log("MEDICAL RECORD INSERT ERROR:", err);
                return res.status(500).json({ error: "Database error" });
            }

            res.json({ success: true, record_id: result.insertId });
        }
    );
});
app.put('/api/medical-records/:id', (req, res) => {
    const { 
        pet_id, 
        visit_date, 
        veterinarian, 
        diagnosis, 
        treatment, 
        medication, 
        next_visit, 
        cost, 
        notes 
    } = req.body;

    const query = `
        UPDATE medical_records
        SET pet_id=?, visit_date=?, veterinarian=?, diagnosis=?, treatment=?, medication=?, next_visit=?, cost=?, notes=?
        WHERE record_id=?
    `;

    db.query(
        query,
        [
            pet_id, visit_date, veterinarian, diagnosis, treatment,
            medication, next_visit, cost, notes,
            req.params.id
        ],
        (err) => {
            if (err) {
                console.log("MEDICAL RECORD UPDATE ERROR:", err);
                return res.status(500).json({ error: "Database error" });
            }
            res.json({ success: true });
        }
    );
});
app.get('/api/medical-records', (req, res) => {
    const query = `
        SELECT mr.*, p.name AS pet_name, p.species, p.breed
        FROM medical_records mr
        LEFT JOIN pets p ON mr.pet_id = p.pet_id
        ORDER BY mr.visit_date DESC
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.log("MEDICAL SELECT ERROR:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
});

// ======================================================
//                   START SERVER
// ======================================================

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
