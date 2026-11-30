import 'dotenv/config';
import express from 'express';
import pgPromise from 'pg-promise';

const app =express();
const pgp = pgPromise();
const db = pgp({
	host:process.env.DB_HOST,
	port:Number(process.env.DB_PORT),
	database:process.env.DB_NAME,
	user:process.env.DB_USER,
	password:process.env.DB_PASSWORD
});

app.get(`/`,async (req,res)=>{
	try {
    await db.one('SELECT 1');
    res.send('hello, db is good');
  } catch (err) {
    res.status(503).send(`db error: ${err.message}`);
  }
})
app.listen(3000,()=>{
	console.log("server is good")
});