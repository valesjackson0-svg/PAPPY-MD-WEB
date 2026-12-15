

const express = require('express');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const DB = './users.json';

function readUsers() {
  if (!fs.existsSync(DB)) return [];
  return JSON.parse(fs.readFileSync(DB, 'utf8'));
}

function saveUsers(users) {
  fs.writeFileSync(DB, JSON.stringify(users, null, 2));
}

app.post('/api/register', async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ message: 'Jaza sehemu zote.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password iwe na herufi angalau 8.' });
    }

    const users = readUsers();
    const exists = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() ||
           u.email.toLowerCase() === email.toLowerCase()
    );

    if (exists) {
      return res.status(409).json({ message: 'Username au email tayari inatumika.' });
    }

    const hash = await bcrypt.hash(password, 12);

    users.push({
      id: Date.now().toString(),
      name,
      username,
      email,
      password: hash
    });

    saveUsers(users);
    res.status(201).json({ message: 'Akaunti imetengenezwa! Sasa unaweza kuingia.' });
  } catch (error) {
    res.status(500).json({ message: 'Kuna tatizo kwenye server.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = readUsers().find(
      u => u.username.toLowerCase() === String(username || '').toLowerCase()
    );

    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(401).json({ message: 'Username au password si sahihi.' });
    }

    res.json({
      message: 'Umeingia kikamilifu!',
      user: { id: user.id, name: user.name, username: user.username }
    });
  } catch (error) {
    res.status(500).json({ message: 'Kuna tatizo kwenye server.' });
  }
});




const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PAPPY MD SERVER running on port ${PORT}`);
});
