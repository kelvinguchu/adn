import React from 'react'
import Image from 'next/image'

const Logo = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
    <Image
      src="/logo-light.png"
      alt="ADN TV News Logo"
      width={200}
      height={80}
      style={{ padding: '10px 0' }}
    />
  </div>
)

export default Logo
