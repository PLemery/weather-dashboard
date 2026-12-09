'use client'

import dynamic from 'next/dynamic'

// App reads localStorage while initialising state, so it renders in the browser only.
const App = dynamic(() => import('../src/App'), { ssr: false })

export default function ClientApp() {
  return <App />
}
