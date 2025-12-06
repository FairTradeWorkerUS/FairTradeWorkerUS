import { TwitterLogo, FacebookLogo, InstagramLogo, LinkedinLogo } from '@phosphor-icons/react';

interface LegalFooterProps {
  onNavigate?: (page: string) => void;
}

export function LegalFooter({ onNavigate }: LegalFooterProps) {
  const isDark = document.documentElement.classList.contains('dark');
  const footerBg = isDark ? '#000000' : '#FFFFFF';
  const footerText = isDark ? '#FFFFFF' : '#000000';
  const footerTextMuted = isDark ? '#9CA3AF' : '#4B5563';
  const borderColor = isDark ? '#4B5563' : '#E5E7EB';

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, page: string) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(page);
    } else {
      // Fallback: navigate using hash
      window.location.hash = page;
      // Also trigger navigation if hash routing is set up
      if (window.location.hash) {
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
    }
  };
  
  return (
    <footer 
      className="mt-auto" 
      style={{ 
        backgroundColor: footerBg, 
        padding: '64px 24px 40px 24px',
        width: '100%',
        borderTop: 'none',
        color: footerText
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
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: footerText, margin: 0 }}>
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
                color: footerText,
                marginBottom: '8px',
                margin: 0
              }}
            >
              Company
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <a 
                  href="#about" 
                  onClick={(e) => handleLinkClick(e, 'about')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  About
                </a>
              </li>
              <li>
                <a 
                  href="#partners" 
                  onClick={(e) => handleLinkClick(e, 'partners')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Partners
                </a>
              </li>
              <li>
                <a 
                  href="#contact" 
                  onClick={(e) => handleLinkClick(e, 'contact')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Contact
                </a>
              </li>
              <li>
                <a 
                  href="#first300" 
                  onClick={(e) => handleLinkClick(e, 'first300')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  First 300
                </a>
              </li>
              <li>
                <a 
                  href="#blog" 
                  onClick={(e) => handleLinkClick(e, 'blog')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Blog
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
                color: footerText,
                marginBottom: '8px',
                margin: 0
              }}
            >
              Resources
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <a 
                  href="#how-it-works" 
                  onClick={(e) => handleLinkClick(e, 'how-it-works')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  How It Works
                </a>
              </li>
              <li>
                <a 
                  href="#api" 
                  onClick={(e) => handleLinkClick(e, 'api')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  API Documentation
                </a>
              </li>
              <li>
                <a 
                  href="#help" 
                  onClick={(e) => handleLinkClick(e, 'help')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Help Center
                </a>
              </li>
              <li>
                <a 
                  href="#resources" 
                  onClick={(e) => handleLinkClick(e, 'resources')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Resource Center
                </a>
              </li>
              <li>
                <a 
                  href="#training" 
                  onClick={(e) => handleLinkClick(e, 'training')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Training Academy
                </a>
              </li>
              <li>
                <a 
                  href="#warranty" 
                  onClick={(e) => handleLinkClick(e, 'warranty')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Warranty
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: For Contractors */}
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
                color: footerText,
                marginBottom: '8px',
                margin: 0
              }}
            >
              For Contractors
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <a 
                  href="#territories" 
                  onClick={(e) => handleLinkClick(e, 'territories')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Territories
                </a>
              </li>
              <li>
                <a 
                  href="#analytics" 
                  onClick={(e) => handleLinkClick(e, 'analytics')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Analytics
                </a>
              </li>
              <li>
                <a 
                  href="#referrals" 
                  onClick={(e) => handleLinkClick(e, 'referrals')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Referrals
                </a>
              </li>
              <li>
                <a 
                  href="#network" 
                  onClick={(e) => handleLinkClick(e, 'network')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Contractor Network
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal */}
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
                color: footerText,
                marginBottom: '8px',
                margin: 0
              }}
            >
              Legal
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <li>
                <a 
                  href="#terms" 
                  onClick={(e) => handleLinkClick(e, 'terms')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a 
                  href="#privacy" 
                  onClick={(e) => handleLinkClick(e, 'privacy')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a 
                  href="#cookies" 
                  onClick={(e) => handleLinkClick(e, 'cookies')}
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    color: footerTextMuted,
                    textDecoration: 'none',
                    transition: 'color 0.2s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = footerText}
                  onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
                >
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Social */}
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
                color: footerText,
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
                  color: footerTextMuted,
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
              >
                <TwitterLogo size={24} weight="duotone" />
              </a>
              <a 
                href="#" 
                aria-label="Facebook"
                style={{
                  color: footerTextMuted,
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
              >
                <FacebookLogo size={24} weight="duotone" />
              </a>
              <a 
                href="#" 
                aria-label="Instagram"
                style={{
                  color: footerTextMuted,
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
              >
                <InstagramLogo size={24} weight="duotone" />
              </a>
              <a 
                href="#" 
                aria-label="LinkedIn"
                style={{
                  color: footerTextMuted,
                  transition: 'color 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0066FF'}
                onMouseLeave={(e) => e.currentTarget.style.color = footerTextMuted}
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
            borderTop: `1px solid ${borderColor}`,
            paddingTop: '24px',
            textAlign: 'center'
          }}
        >
          <p 
            style={{
              fontSize: '13px',
              color: footerTextMuted,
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
