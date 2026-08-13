import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/login_page';
import Dashboard from './pages/dashboard_page';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/app" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
