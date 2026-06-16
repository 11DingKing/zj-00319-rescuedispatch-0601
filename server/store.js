const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

const ensureDataDir = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

const defaultData = {
  robots: [],
  disasters: [],
  tasks: []
};

const readData = () => {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) {
    return { ...defaultData };
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);
    return { ...defaultData, ...data };
  } catch (err) {
    console.error('Failed to read data file:', err.message);
    return { ...defaultData };
  }
};

const writeData = (data) => {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
};

module.exports = { readData, writeData };
