import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const USERS_FILE = path.join(__dirname, 'users.json');

// Map codes → full question text
const SECURITY_QUESTIONS = {
  pet: 'What is the name of your first pet?',
  city: 'In what city were you born?',
  school: 'What was the name of your elementary school?'
};

// Load users
function loadUsers() {
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  } catch {
    return [];
  }
}

// Save users
function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// HOME → send to signup for now
app.get('/', (req, res) => {
  res.redirect('/signup');
});


//
// ---------- SIGN UP ----------
//

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

app.post('/signup', (req, res) => {
  const { username, email, password, securityQuestion, securityAnswer } = req.body;

  if (!username || !email || !password || !securityQuestion || !securityAnswer) {
    return res.send('<p>All fields required.</p><a href="/signup">Back</a>');
  }

  const users = loadUsers();

  // avoid duplicate username OR email
  const exists = users.find(
    u => u.username === username || u.email === email
  );

  if (exists) {
    // styled "account already exists" screen
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Account Exists</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            background: #bff8a6;
            font-family: Arial, sans-serif;
            text-align: center;
          }
          .app-title {
            margin-top: 20px;
            font-size: 34px;
            font-weight: 800;
            letter-spacing: 1px;
          }
          .card {
            width: 380px;
            margin: 40px auto;
            background: #a6f5a0;
            padding: 40px 20px;
            border-radius: 40px;
            border: 8px solid #000;
            box-sizing: border-box;
          }
          h2 {
            margin-top: 0;
            font-size: 24px;
          }
          p {
            font-size: 14px;
            margin: 10px 0;
          }
          a.button {
            display: inline-block;
            margin-top: 20px;
            padding: 10px 20px;
            background: #fff;
            border-radius: 8px;
            font-weight: 700;
            text-decoration: none;
            color: #000;
          }
          a.button:hover {
            background: #f0f0f0;
          }
          a {
            color: #000;
          }
        </style>
      </head>
      <body>
        <h1 class="app-title">PrepMate</h1>
        <div class="card">
          <h2>Account Already Exists</h2>
          <p>An account with that username or email already exists.</p>
          <a class="button" href="/login">Go to Login</a>
          <br/>
          <a style="display:inline-block; margin-top:10px;" href="/signup">Back to Sign Up</a>
        </div>
      </body>
      </html>
    `);
  }

  users.push({ username, email, password, securityQuestion, securityAnswer });
  saveUsers(users);

  res.send(`
    <h1>Account Created!</h1>
    <p><a href="/login">Go to login</a></p>
  `);
});


//
// ---------- LOGIN ----------
//

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const users = loadUsers();

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.send('<h1>Login failed</h1><p>Invalid email or password.</p><a href="/login">Try again</a>');
  }

  // After login → Go to Home screen
  res.redirect('/home');
});


//
// ---------- HOME SCREEN ----------
//

app.get('/home', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'home.html'));
});


//
// ---------- FORGOT PASSWORD FLOW ----------
//

// Step 1: enter email
app.get('/forgot', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'forgot.html'));
});

// Step 2: after email submit -> show their security question
app.post('/forgot-start', (req, res) => {
  const { email } = req.body;
  const users = loadUsers();

  const user = users.find(u => u.email === email);

  // No account with that email
  if (!user) {
    return res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>No Account Found</title>
        <style>
          body {
            margin: 0;
            padding: 0;
            background: #bff8a6;
            font-family: Arial, sans-serif;
            text-align: center;
          }
          .app-title {
            margin-top: 20px;
            font-size: 34px;
            font-weight: 800;
            letter-spacing: 1px;
          }
          .card {
            width: 380px;
            margin: 40px auto;
            background: #a6f5a0;
            padding: 40px 20px;
            border-radius: 40px;
            border: 8px solid #000;
            box-sizing: border-box;
          }
          h2 {
            margin-top: 0;
            font-size: 22px;
          }
          p {
            font-size: 14px;
            margin: 10px 0;
          }
          a {
            color: #000;
            text-decoration: underline;
          }
        </style>
      </head>
      <body>
        <h1 class="app-title">PrepMate</h1>
        <div class="card">
          <h2>No Account Found</h2>
          <p>We couldn't find an account with that email.</p>
          <p><a href="/forgot">Try again</a> or <a href="/signup">Create a new account</a></p>
        </div>
      </body>
      </html>
    `);
  }

  const questionText = SECURITY_QUESTIONS[user.securityQuestion] || "Security Question";

  // show the question page
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Answer Security Question</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          background: #bff8a6;
          font-family: Arial, sans-serif;
          text-align: center;
        }
        .app-title {
          margin-top: 20px;
          font-size: 34px;
          font-weight: 800;
          letter-spacing: 1px;
        }
        .phone {
          width: 380px;
          margin: 30px auto 60px auto;
          background: #a6f5a0;
          padding: 40px 20px;
          border-radius: 40px;
          border: 8px solid #000;
          box-sizing: border-box;
        }
        .phone h2 {
          margin: 0 0 10px 0;
          font-size: 22px;
        }
        label {
          display: block;
          text-align: left;
          margin: 15px auto 5px auto;
          width: 80%;
          font-size: 14px;
          font-weight: 700;
        }
        input {
          width: 80%;
          padding: 10px;
          border-radius: 5px;
          border: 1px solid #ccc;
          font-size: 14px;
        }
        button {
          margin-top: 25px;
          width: 70%;
          padding: 12px;
          background: #ffffff;
          border: none;
          font-size: 16px;
          font-weight: 700;
          border-radius: 8px;
          cursor: pointer;
        }
        button:hover {
          background: #f0f0f0;
        }
        p {
          font-size: 14px;
          margin-top: 15px;
        }
        a {
          color: #000;
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <h1 class="app-title">PrepMate</h1>

      <div class="phone">
        <h2>Answer Security Question</h2>
        <p><strong>${questionText}</strong></p>

        <form action="/forgot" method="POST">
          <input type="hidden" name="email" value="${email}">
          <label>Your Answer</label>
          <input type="text" name="securityAnswer" required>
          <button type="submit">RECOVER PASSWORD</button>
        </form>

        <p><a href="/login">Back to login</a></p>
      </div>

    </body>
    </html>
  `);
});

// Step 3: verify answer → reveal password
app.post('/forgot', (req, res) => {
  const { email, securityAnswer } = req.body;
  const users = loadUsers();

  const user = users.find(u => u.email === email);

  if (!user) {
    return res.send('<h1>No account found.</h1><p><a href="/forgot">Try again</a></p>');
  }

  if (user.securityAnswer.trim().toLowerCase() !== securityAnswer.trim().toLowerCase()) {
    return res.send('<h1>Incorrect answer.</h1><p><a href="/forgot">Restart</a></p>');
  }

  res.send(`
    <h1>Password Recovery</h1>
    <p>Your password is: <strong>${user.password}</strong></p>
    <p><a href="/login">Back to login</a></p>
  `);
});


//
// ---------- START SERVER ----------
//

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
