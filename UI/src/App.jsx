import React from 'react'
import { Squares } from './components/Squares'
import { AnimatedAIChat } from './components/SearchBox'
function App() {
  return (
    <div className='h-screen relative'>
        <Squares 
          className=' absolute right-0' 
          direction="diagonal"
          speed={0.5}
          squareSize={40}
          borderColor="#333" 
          hoverFillColor="#222"
        />    
      
      <AnimatedAIChat className="absolute bottom-10" />
    </div>
  )
}

export default App