const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const app = express();
const PORT = 3000;
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));
const USER_DATA_PATH = process.env.USER_DATA_PATH || __dirname;
const uploadDir = path.join(USER_DATA_PATH, 'uploads');
app.use('/uploads', express.static(uploadDir));
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
const db = new sqlite3.Database(path.join(USER_DATA_PATH, 'registry.db'), (err) => {
    if (err) {
        console.error('Error opening database module:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS perfiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                apellido TEXT NOT NULL,
                curp TEXT UNIQUE NOT NULL,
                foto_url TEXT,
                fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
            )`);
            db.run(`CREATE TABLE IF NOT EXISTS ingresos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                perfil_id INTEGER NOT NULL,
                motivo TEXT,
                fecha_ingreso DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (perfil_id) REFERENCES perfiles(id) ON DELETE CASCADE
            )`);
            db.run(`CREATE INDEX IF NOT EXISTS idx_curp ON perfiles(curp)`);
            db.run(`CREATE INDEX IF NOT EXISTS idx_nombre_apellido ON perfiles(nombre, apellido)`);
            db.run(`CREATE INDEX IF NOT EXISTS idx_perfil_id ON ingresos(perfil_id)`);
        });
    }
});
app.get('/api/inmates', (req, res) => {
    const limit = req.query.limit || 500;
    const sql = `
        SELECT 
            p.*,
            COUNT(i.id) as total_ingresos,
            MAX(i.fecha_ingreso) as ultimo_ingreso,
            (SELECT motivo FROM ingresos WHERE perfil_id = p.id ORDER BY fecha_ingreso DESC LIMIT 1) as ultimo_motivo
        FROM perfiles p
        LEFT JOIN ingresos i ON p.id = i.perfil_id
        GROUP BY p.id
        ORDER BY ultimo_ingreso DESC 
        LIMIT ?
    `;
    db.all(sql, [limit], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.get('/api/inmates/search', (req, res) => {
    const q = req.query.q;
    if (!q) return res.status(400).json({ error: 'Search query is required' });
    const tokens = q.trim().split(/\s+/);
    const conditions = tokens.map(() => "(p.curp || ' ' || p.nombre || ' ' || p.apellido) LIKE ?");
    const params = tokens.map(token => `%${token}%`);
    const whereClause = conditions.join(" AND ");
    const sql = `
        SELECT 
            p.*,
            COUNT(i.id) as total_ingresos,
            MAX(i.fecha_ingreso) as ultimo_ingreso,
            (SELECT motivo FROM ingresos WHERE perfil_id = p.id ORDER BY fecha_ingreso DESC LIMIT 1) as ultimo_motivo
        FROM perfiles p
        LEFT JOIN ingresos i ON p.id = i.perfil_id
        WHERE ${whereClause}
        GROUP BY p.id
        ORDER BY ultimo_ingreso DESC
        LIMIT 50
    `;
    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.get('/api/inmates/:id', (req, res) => {
    const perfilId = req.params.id;
    if (!perfilId || perfilId === 'undefined') {
        return res.status(400).json({ error: 'ID de perfil inválido' });
    }
    db.get(`SELECT * FROM perfiles WHERE id = ?`, [perfilId], (err, perfil) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!perfil) return res.status(404).json({ error: 'Perfil no encontrado' });
        db.all(`SELECT id, motivo, fecha_ingreso FROM ingresos WHERE perfil_id = ? ORDER BY fecha_ingreso DESC`, [perfilId], (err, ingresos) => {
            if (err) return res.status(500).json({ error: err.message });
            perfil.historial_ingresos = ingresos;
            res.json(perfil);
        });
    });
});
app.post('/api/inmates', upload.single('foto'), async (req, res) => {
    const { nombre, apellido, curp, motivo } = req.body;
    let foto_url = null;
    if (!nombre || !apellido || !curp) {
        return res.status(400).json({ error: 'Nombre, apellido y CURP son obligatorios' });
    }
    try {
        if (req.file) {
            const filename = `${Date.now()}-compressed.jpg`;
            const filepath = path.join(uploadDir, filename);
            await sharp(req.file.buffer)
                .resize({ width: 800, height: 800, fit: sharp.fit.inside, withoutEnlargement: true })
                .jpeg({ quality: 80 })
                .toFile(filepath);
            foto_url = `/uploads/${filename}`;
        }
    } catch (error) {
        console.error('Error al procesar la imagen:', error);
        return res.status(500).json({ error: 'Error processing the image' });
    }
    const curpUpper = curp.trim().toUpperCase();
    const nombreUpper = nombre.trim().toUpperCase();
    const apellidoUpper = apellido.trim().toUpperCase();
    db.get(`SELECT id FROM perfiles WHERE curp = ?`, [curpUpper], (err, row) => {
        if (err) return triggerError(res, err, foto_url);
        if (row) {
            const perfilId = row.id;
            let updateQuery = `UPDATE perfiles SET nombre = ?, apellido = ?`;
            let updateParams = [nombreUpper, apellidoUpper];
            if (foto_url) {
                updateQuery += `, foto_url = ?`;
                updateParams.push(foto_url);
            }
            updateQuery += ` WHERE id = ?`;
            updateParams.push(perfilId);
            db.run(updateQuery, updateParams, (err) => {
                if (err) console.error("Error actualizando perfil:", err);
                insertarIngreso(res, perfilId, motivo, foto_url, 'Nuevo ingreso añadido a perfil existente');
            });
        } else {
            const insertPerfil = `INSERT INTO perfiles (nombre, apellido, curp, foto_url) VALUES (?, ?, ?, ?)`;
            db.run(insertPerfil, [nombreUpper, apellidoUpper, curpUpper, foto_url], function (err) {
                if (err) return triggerError(res, err, foto_url);
                const newPerfilId = this.lastID;
                insertarIngreso(res, newPerfilId, motivo, foto_url, 'Perfil creado e ingreso registrado');
            });
        }
    });
});
function insertarIngreso(res, perfilId, motivo, foto_url, successMsg) {
    db.run(`INSERT INTO ingresos (perfil_id, motivo) VALUES (?, ?)`, [perfilId, motivo], function (err) {
        if (err) return triggerError(res, err, foto_url);
        res.status(201).json({
            message: successMsg,
            perfil_id: perfilId,
            ingreso_id: this.lastID
        });
    });
}
function triggerError(res, err, foto_url) {
    if (foto_url) {
        const filename = path.basename(foto_url);
        const filepath = path.join(uploadDir, filename);
        if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
    }
    return res.status(500).json({ error: err.message });
}
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
