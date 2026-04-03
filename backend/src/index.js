const express = require('express');
const cors = require('cors');
const connect = require('./db');
const partsRouter = require('./routes/parts');
const importRouter = require('./routes/import');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/parts', partsRouter);
app.use('/api/import', importRouter);

const PORT = process.env.PORT || 3001;

connect().then(() => {
  app.listen(PORT, () => console.log(`Backend on :${PORT}`));
}).catch(err => {
  console.error('DB connection failed:', err);
  process.exit(1);
});
