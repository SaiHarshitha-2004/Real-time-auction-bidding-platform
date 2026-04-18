fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'testuser' + Math.floor(Math.random()*1000),
    email: 'test' + Math.floor(Math.random()*1000) + '@example.com',
    password: 'password123'
  })
}).then(res => res.text().then(text => ({ status: res.status, body: text })))
  .then(console.log)
  .catch(console.error);
