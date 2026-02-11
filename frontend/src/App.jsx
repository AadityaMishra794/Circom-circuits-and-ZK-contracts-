import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className='bg-red'><div className="min-h-screen bg-black  text-white flex items-center justify-center">
      <h1 className="text-3xl font-bold  text-green-400">
        ZK Tap & Pay
      </h1>
    </div></div>
      
  )
}

export default App
