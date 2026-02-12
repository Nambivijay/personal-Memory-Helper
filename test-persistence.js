const axios = require('axios');

async function test() {
    try {
        // 1. Signup to get a token and enter mock mode
        const signupRes = await axios.post('http://localhost:5000/api/auth/signup', {
            name: 'Test User',
            email: 'test@test.com',
            phone: '1234567890',
            password: 'password'
        });

        const cookie = signupRes.headers['set-cookie'];

        // 2. Add a memory
        const addRes = await axios.post('http://localhost:5000/api/memories', {
            title: 'Test Memory',
            description: 'This is a test',
            dateTime: new Date().toISOString(),
            category: 'Personal',
            priority: 'High',
            emotion: 'Happy 😄',
            isPrivate: false
        }, {
            headers: { Cookie: cookie[0] }
        });

        console.log('Added Memory:', addRes.data);

        // 3. Fetch all memories
        const getRes = await axios.get('http://localhost:5000/api/memories', {
            headers: { Cookie: cookie[0] }
        });

        console.log('All Memories:', getRes.data);

        if (getRes.data.length > 0 && getRes.data[0].title === 'Test Memory') {
            console.log('SUCCESS: Mock Mode persistence verified.');
        } else {
            console.log('FAILURE: Memory not retrieved.');
        }
    } catch (err) {
        console.error('Test Failed:', err.response?.data || err.message);
    }
}

test();
