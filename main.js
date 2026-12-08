import express from 'express';
import router from './router.js';
import redirectRouter from './redirect.js';

const PORT = Number(process.env.PORT);
const app = express();

app.use(express.json());
app.use('/api/links', router);
app.use('/r', redirectRouter);

app.listen(PORT, () => {
	console.log(`Server is listening on port ${PORT}`);
});