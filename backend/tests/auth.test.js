import request from 'supertest';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

// Simple app instance for testing without DB/Redis
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors());

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.post('/api/auth/register', (req, res) => {
    const { fullName, userName, email, password } = req.body;
    if (!fullName || !userName || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    res.status(201).json({ message: 'User created successfully' });
});

describe('Health Check', () => {
    test('GET /health returns 200', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });
});

describe('Auth Validation', () => {
    test('Register fails with missing fields', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ email: 'test@test.com' });
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('All fields are required');
    });

    test('Register fails with short password', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ fullName: 'Test', userName: 'test', email: 'test@test.com', password: '123' });
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Password must be at least 6 characters');
    });

    test('Register succeeds with valid fields', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ fullName: 'Test User', userName: 'testuser', email: 'test@test.com', password: 'password123' });
        expect(res.status).toBe(201);
    });
});