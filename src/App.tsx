import { useEffect, useState } from 'react'
import PocketBase from 'pocketbase'
import './App.css'
import DataLink from './app/datalink.tsx'

function App() {
  const [currentTable, setCurrentTable] = useState("children")

  return (
    <>
      <h1>Co-op Database</h1>
      <DataLink currentTable={currentTable}></DataLink>
    </>
  )
}

export default App
