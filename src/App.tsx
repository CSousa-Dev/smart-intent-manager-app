import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import IntentsPage from './pages/IntentsPage/IntentsPage'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<IntentsPage />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App

