import express from 'express';
import router from './router.js';

const PORT = Number(process.env.PORT);
const app = express();

app.use(express.json());
app.use('/api/links', router);

app.listen(PORT, () => {
	console.log(`Server is listening on port ${PORT}`);
});