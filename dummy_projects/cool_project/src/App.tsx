import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import './App.css';

function Login({ setAuthData }: { setAuthData: (data: { username: string; email: string }) => void }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && email) {
      setAuthData({ username, email });
      navigate('/otp');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1>Login</h1>
      <input type='text' placeholder='Username' value={username} onChange={(e) => setUsername(e.target.value)} required />
      <input type='email' placeholder='Email' value={email} onChange={(e) => setEmail(e.target.value)} required />
      <button type='submit'>Next</button>
    </form>
  );
}

function OTP({ authData, setIsAuthenticated }: { authData: { username: string; email: string } | null, setIsAuthenticated: (val: boolean) => void }) {
  const [otp, setOtp] = useState(['', '', '', '']);
  const navigate = useNavigate();

  const handleChange = (index: number, value: string) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.join('') === '1234') {
      setIsAuthenticated(true);
      navigate('/home');
    } else {
      alert('Invalid OTP');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h1>Enter OTP (1234)</h1>
      {otp.map((val, i) => (
        <input key={i} type='text' maxLength={1} value={val} onChange={(e) => handleChange(i, e.target.value)} required />
      ))}
      <button type='submit'>Verify</button>
    </form>
  );
}

function Home({ authData, isAuthenticated }: { authData: { username: string; email: string } | null, isAuthenticated: boolean }) {
  const [count, setCount] = useState(0);
  
  if (!isAuthenticated || !authData) return <div>Unauthorized</div>;
  
  return (
    <div>
      <h1>Home</h1>
      <p>Username: {authData.username}</p>
      <p>Email: {authData.email}</p>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}

export default function App() {
  const [authData, setAuthData] = useState<{ username: string; email: string } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <Router>
      <Routes>
        <Route path='/' element={<Login setAuthData={setAuthData} />} />
        <Route path='/otp' element={<OTP authData={authData} setIsAuthenticated={setIsAuthenticated} />} />
        <Route path='/home' element={<Home authData={authData} isAuthenticated={isAuthenticated} />} />
      </Routes>
    </Router>
  );
}