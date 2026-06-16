const express = require('express');
const router = express.Router();
const { readData, writeData } = require('../store');
const dayjs = require('dayjs');

const getRequiredSkills = (type) => {
  const base = ['search_rescue', 'detection'];
  switch (type) {
    case 'earthquake':
    case 'building_collapse':
      return [...base, 'obstacle_breaking', 'medical_aid', 'transport'];
    case 'fire':
      return [...base, 'obstacle_breaking', 'communication'];
    case 'flood':
    case 'typhoon':
      return [...base, 'transport', 'medical_aid'];
    case 'landslide':
      return [...base, 'obstacle_breaking', 'transport'];
    case 'chemical_leak':
      return ['detection', 'communication', 'transport', 'medical_aid'];
    default:
      return base;
  }
};

router.get('/', (req, res) => {
  const data = readData();
  const sorted = [...data.disasters].sort((a, b) => b.severity - a.severity);
  res.json(sorted);
});

router.get('/:id', (req, res) => {
  const data = readData();
  const disaster = data.disasters.find(d => d.id === req.params.id);
  if (!disaster) {
    return res.status(404).json({ error: '灾情不存在' });
  }
  res.json(disaster);
});

router.post('/', (req, res) => {
  const data = readData();
  const type = req.body.type || 'earthquake';
  const newDisaster = {
    id: `DIS-${Date.now()}`,
    type,
    location: req.body.location || {
      lat: 30 + Math.random() * 15,
      lng: 105 + Math.random() * 20,
      address: '未知地点',
      region: '未知区域'
    },
    severity: req.body.severity || 3,
    reportTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    casualties: req.body.casualties || {
      trapped: 0,
      injured: 0,
      safe: 0
    },
    requiredSkills: getRequiredSkills(type),
    gap: req.body.gap ?? 5
  };
  data.disasters.unshift(newDisaster);
  writeData(data);
  res.status(201).json(newDisaster);
});

router.put('/:id', (req, res) => {
  const data = readData();
  const idx = data.disasters.findIndex(d => d.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: '灾情不存在' });
  }
  data.disasters[idx] = { ...data.disasters[idx], ...req.body, id: req.params.id };
  writeData(data);
  res.json(data.disasters[idx]);
});

router.delete('/:id', (req, res) => {
  const data = readData();
  const idx = data.disasters.findIndex(d => d.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: '灾情不存在' });
  }
  const deleted = data.disasters.splice(idx, 1)[0];
  writeData(data);
  res.json(deleted);
});

module.exports = router;
