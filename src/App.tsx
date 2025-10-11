import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import SupplyChainDashboard from './pages/SupplyChainDashboard';
import ContingencyPlanning from './pages/ContingencyPlanning';
import Datasets from './pages/Datasets';
import DatasetDetail from './pages/DatasetDetail';
import Upload from './pages/Upload';
import AccessRequests from './pages/AccessRequests';
import Users from './pages/Users';
import Profile from './pages/Profile';
import Login from './pages/Login';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/*"
                element={
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/supply-chain" element={<SupplyChainDashboard />} />
                      <Route path="/contingency" element={<ContingencyPlanning />} />
                      <Route path="/datasets" element={<Datasets />} />
                      <Route path="/datasets/:id" element={<DatasetDetail />} />
                      <Route path="/upload" element={<Upload />} />
                      <Route path="/access-requests" element={<AccessRequests />} />
                      <Route path="/users" element={<Users />} />
                      <Route path="/profile" element={<Profile />} />
                    </Routes>
                  </Layout>
                }
              />
            </Routes>
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
              }}
            />
          </div>
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;