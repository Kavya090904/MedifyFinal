// import fetch from 'node-fetch'; // Native fetch in Node 18+

async function testRegister() {
    try {
        console.log('Testing Register API...');

        const response = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                full_name: 'Debug User',
                email: 'debug_new_user_' + Date.now() + '@example.com', // Unique email
                password: 'password123',
                department: 'CS',
                institute: 'DEPSTAR',
                role: 'student',
                student_id: 'D24CS153',
                mobile_number: '1234567890'
            })
        });

        const status = response.status;
        const text = await response.text();

        console.log(`Status: ${status}`);
        console.log(`Response: ${text}`);

    } catch (error) {
        console.error('Request failed:', error);
    }
}

testRegister();
