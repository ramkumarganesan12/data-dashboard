import './App.css'
import { Dashboard } from './components/Dashboard/Dashboard';
import { Footer } from './components/layout/Footer/Footer';
import { Header } from './components/layout/Header/Header';

function App() {

  return (
    <main>
      <Header/>
      <Dashboard/>
      <Footer/>
    </main>
  )
}

export default App;
