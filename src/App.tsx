
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Learn from "./pages/Learn";
import MoneyLab from "./pages/MoneyLab";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/money-lab" element={<MoneyLab />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
