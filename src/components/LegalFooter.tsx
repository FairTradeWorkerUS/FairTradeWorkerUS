import { TwitterLogo, FacebookLogo, InstagramLogo, LinkedinLogo } from '@phosphor-icons/react';

export function LegalFooter() {
  return (
    <footer 
      className="mt-auto" 
      style={{ 
        backgroundColor: '#1F2937', 
        padding: '64px 24px 40px 24px',
        width: '100%',
        borderTop: 'none'
      }}
    >
      <div style={{ maxWidth: '1392px', margin: '0 auto' }}>
        {/* Main Content Container */}
        <div 
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '40px',
            justifyContent: 'space-between'
          }}
        >
          {/* Logo/Brand Area */}
          <div style={{ height: '40px', marginBottom: '24px', width: '100%' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              FairTradeWorker
            </h3>
          </div>

          {/* Column 1: Company */}
          <div 
            style={{
              flex: 1,
              minWidth: '200px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <h4 
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginBottom: '8px',
                margin: 0
              }}
            >
              Company
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  About
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  Partners
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Resources */}
          <div 
            style={{
              flex: 1,
              minWidth: '200px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <h4 
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginBottom: '8px',
                margin: 0
              }}
            >
              Resources
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  How It Works
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  API Documentation
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  Help Center
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div 
            style={{
              flex: 1,
              minWidth: '200px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <h4 
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginBottom: '8px',
                margin: 0
              }}
            >
              Legal
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a 
                  href="#" 
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#D1D5DB',
                    textDecoration: 'none',
                    transition: 'color 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#FFFFFF'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#D1D5DB'}
                >
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Social */}
          <div 
            style={{
              flex: 1,
              minWidth: '200px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <h4 
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginBottom: '8px',
                margin: 0
              }}
            >
              Follow Us
            </h4>
            <div 
              style={{
                display: 'flex',
                gap: '16px',
                marginTop: '16px'
              }}
            >
              <a 
                href="#" 
                aria-label="Twitter"
                style={{
                  color: '#9CA3AF',
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#9CA3AF'}
              >
                <TwitterLogo size={24} weight="duotone" />
              </a>
              <a 
                href="#" 
                aria-label="Facebook"
                style={{
                  color: '#9CA3AF',
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#9CA3AF'}
              >
                <FacebookLogo size={24} weight="duotone" />
              </a>
              <a 
                href="#" 
                aria-label="Instagram"
                style={{
                  color: '#9CA3AF',
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#9CA3AF'}
              >
                <InstagramLogo size={24} weight="duotone" />
              </a>
              <a 
                href="#" 
                aria-label="LinkedIn"
                style={{
                  color: '#9CA3AF',
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#9CA3AF'}
              >
                <LinkedinLogo size={24} weight="duotone" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright Bar */}
        <div 
          style={{
            marginTop: '48px',
            borderTop: '1px solid #4B5563',
            paddingTop: '24px',
            textAlign: 'center'
          }}
        >
          <p 
            style={{
              fontSize: '13px',
              color: '#9CA3AF',
              margin: 0
            }}
          >
            © 2024 FairTradeWorker. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
