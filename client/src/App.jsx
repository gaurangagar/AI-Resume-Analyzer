import { Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import AnalyzePage from './pages/AnalyzePage'

function App() {

  return (
    <div>
      <Routes>
        {/* <Route path="/" element={< />} /> */}
        <Route path="/auth" element={<AuthPage/>}/>
        <Route path="/dashboard" element={<Dashboard/>}/>
        <Route path="/analyze/:resumeId" element={<AnalyzePage/>}/>
      </Routes>
    </div>
  )
}

export default App
