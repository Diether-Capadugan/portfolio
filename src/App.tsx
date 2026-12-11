import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import emailjs from '@emailjs/browser';
import './App.css';
import DitherScatter from './components/DitherScatter';
import ImagePreview from './components/ImagePreview';
import asciiStatue from './assets/ascii-statue.png';
import asciiPortrait from './assets/ascii-portrait.png';
import asciiArtSecond from './assets/ascii-art.png';
import contactArtwork from './assets/ascii4.png';
import profilePhoto from './assets/ascii-profile.png';
import tourPldtImage from './assets/1000035015.jpeg';
import tourLunchImage from './assets/1000035017.jpeg';
import tourJairosoftImage from './assets/1000035018.jpeg';
import tourVitroImage from './assets/1000035019.jpeg';

const contactEmail = 'diether.capadugan@hcdc.edu.ph';
const emailJsServiceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const emailJsTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const emailJsPublicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

function getCardPosition(
  index: number,
  activeIndex: number,
): CardPosition {
  if (index === activeIndex) {
    return 'center';
  }

  if (index === 1) {
    return activeIndex === 0 ? 'left' : 'right';
  }

  return index === 0 ? 'left' : 'right';
}

type CardPosition = 'left' | 'center' | 'right';

type CardStyle = CSSProperties & {
  '--card-x': string;
};

function getCardStyle(index: number, activeIndex: number): CardStyle {
  const position = getCardPosition(index, activeIndex);
  const targetCenter = { left: 0.92, center: 1.5, right: 2.08 }[position];

  return {
    '--card-x': `${(targetCenter - index - 0.5) * 100}%`,
  };
}

const headRegions = {
  portrait: { x: 0.28, y: 0.12, width: 0.55, height: 0.33 },
  profile: { x: 0.35, y: 0.13, width: 0.29, height: 0.3 },
  projects: { x: 0.3, y: 0.04, width: 0.25, height: 0.3 },
  statue: { x: 0.18, y: 0.08, width: 0.54, height: 0.31 },
};

const techStack = [
  { name: 'HTML5', mark: '5', icon: 'html5' },
  { name: 'CSS3', mark: '3', icon: 'css3' },
  { name: 'JavaScript', mark: 'JS', icon: 'javascript' },
  { name: 'TypeScript', mark: 'TS', icon: 'typescript' },
  { name: 'React', mark: '', icon: 'react' },
  { name: 'PHP', mark: 'php', icon: 'php' },
  { name: 'Vite', mark: '', icon: 'vite' },
  { name: 'Node.js', mark: 'JS', icon: 'node' },
];

const projects = [
  {
    number: '01',
    title: 'Shopify Storefront',
    description: 'Add a short description of what you built.',
    tools: 'Add technologies or tools',
    imageSrc: '/images/projects/temp-project-shopify.png',
    imageAlt: 'Shopify storefront project preview',
  },
  {
    number: '02',
    title: 'Live Shopping',
    description: 'Add a short description of what you built.',
    tools: 'Add technologies or tools',
    imageSrc: '/images/projects/temp-project-live-shopping.png',
    imageAlt: 'Live shopping project preview',
  },
  {
    number: '03',
    title: 'Neighborhood Bakery',
    description: 'Add a short description of what you built.',
    tools: 'Add technologies or tools',
    imageSrc: '/images/projects/temp-project-bakery.png',
    imageAlt: 'Neighborhood bakery website project preview',
  },
];

type CredentialCard = {
  id: string;
  type: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
};

type TourCard = {
  id: string;
  type: 'TOUR';
  title: string;
  imageSrc: string;
  imageAlt: string;
};

const credentials: CredentialCard[] = [
  {
    id: 'certificate-1',
    type: 'CERTIFICATE',
    title: 'Google Cloud Software Engineering Foundation',
    imageSrc: '/images/certificates/temp-cert-google-cloud.png',
    imageAlt: 'Google Cloud software engineering foundation certificate',
  },
  {
    id: 'certificate-2',
    type: 'CERTIFICATE',
    title: 'Digital Futures Software Engineering',
    imageSrc: '/images/certificates/temp-cert-digital-futures.jpg',
    imageAlt: 'Digital Futures software engineering certificate',
  },
  {
    id: 'certificate-3',
    type: 'CERTIFICATE',
    title: 'AI Software Engineering',
    imageSrc: '/images/certificates/temp-cert-ai-software-engineering.jpg',
    imageAlt: 'AI software engineering certificate',
  },
];

const tourCards: TourCard[] = [
  {
    id: 'tour-1',
    type: 'TOUR',
    title: 'PLDT Innolab Visit',
    imageSrc: tourPldtImage,
    imageAlt: 'Students visiting PLDT Innolab',
  },
  {
    id: 'tour-2',
    type: 'TOUR',
    title: 'Educational Tour Lunch',
    imageSrc: tourLunchImage,
    imageAlt: 'Students having lunch during their educational tour',
  },
  {
    id: 'tour-3',
    type: 'TOUR',
    title: 'Jairosoft JIT Visit',
    imageSrc: tourJairosoftImage,
    imageAlt: 'Students visiting the Jairosoft JIT building',
  },
  {
    id: 'tour-4',
    type: 'TOUR',
    title: 'VITRO Davao Visit',
    imageSrc: tourVitroImage,
    imageAlt: 'Students visiting VITRO Davao',
  },
];

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [credentialPage, setCredentialPage] = useState<0 | 1>(0);
  const [credentialSliding, setCredentialSliding] = useState(false);
  const [activeProjectCard, setActiveProjectCard] = useState(1);
  const [activeCredentialCard, setActiveCredentialCard] = useState(1);
  const [activeTourCard, setActiveTourCard] = useState<number | null>(null);
  const credentialTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [contactStatus, setContactStatus] = useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);
  const visibleCredentials: CredentialCard[] =
    credentialPage === 0 ? credentials : tourCards;
  const displayedCredentials =
    credentialPage === 0
      ? visibleCredentials.map((credential, index) => ({
          credential,
          index,
          position: getCardPosition(index, activeCredentialCard),
          style: getCardStyle(index, activeCredentialCard),
          isActive: activeCredentialCard === index,
        }))
      : tourCards.map((credential, index) => ({
          credential,
          index,
          position: 'center' as const,
          style: getCardStyle(1, 1),
          isActive: activeTourCard === index,
        }));

  const handleContactSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setContactStatus(null);

    if (!emailJsServiceId || !emailJsTemplateId || !emailJsPublicKey) {
      setContactStatus({
        kind: 'error',
        message:
          'EmailJS is not configured for this deployment. Add VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY in Vercel Project Settings > Environment Variables, then redeploy.',
      });
      return;
    }

    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      name.trim() === '' ||
      email.trim() === '' ||
      message.trim() === '' ||
      name.length > 120 ||
      email.length > 254 ||
      message.length > 5000
    ) {
      setContactStatus({
        kind: 'error',
        message: 'Please provide a valid name, email, and message.',
      });
      return;
    }

    setIsSending(true);

    try {
      await emailjs.send(
        emailJsServiceId,
        emailJsTemplateId,
        {
          name: name.trim(),
          email: email.trim(),
          from_name: name.trim(),
          from_email: email.trim(),
          reply_to: email.trim(),
          message: message.trim(),
        },
        { publicKey: emailJsPublicKey },
      );

      form.reset();
      setContactStatus({
        kind: 'success',
        message: 'Your message was sent successfully.',
      });
    } catch (error) {
      const errorMessage =
        error instanceof TypeError
          ? 'Unable to reach EmailJS. Please check your connection and try again.'
          : error instanceof Error
            ? error.message
            : typeof error === 'object' &&
                error !== null &&
                'text' in error &&
                typeof error.text === 'string'
              ? error.text
              : 'The message could not be sent. Please try again.';
      setContactStatus({
        kind: 'error',
        message: errorMessage,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleCredentialNext = () => {
    if (credentialSliding) return;
    setCredentialSliding(true);
    credentialTimerRef.current = setTimeout(() => {
      setActiveCredentialCard(1);
      setCredentialPage((prev) => (prev === 0 ? 1 : 0));
      setCredentialSliding(false);
    }, 480);
  };

  useEffect(() => {
    return () => {
      if (credentialTimerRef.current) clearTimeout(credentialTimerRef.current);
    };
  }, []);

  // Simple loading state for smooth transitions
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    const revealElements =
      document.querySelectorAll<HTMLElement>('.scroll-reveal');

    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((element) => {
        element.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      { threshold: 0.15 },
    );

    revealElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [isLoaded]);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#about, #work, #experience, #contact',
      ),
    );
    const links = Array.from(
      document.querySelectorAll<HTMLAnchorElement>('.nav-header nav a'),
    );
    let animationFrame = 0;

    const updateActiveLink = () => {
      animationFrame = 0;
      const isAtBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      let activeId = isAtBottom ? 'contact' : sections[0]?.id;
      const sectionMarker = window.innerHeight * 0.45;

      if (!isAtBottom) {
        sections.forEach((section) => {
          if (section.getBoundingClientRect().top <= sectionMarker) {
            activeId = section.id;
          }
        });
      }

      links.forEach((link) => {
        const isActive = link.hash === `#${activeId}`;
        link.classList.toggle('is-active', isActive);

        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const scheduleUpdate = () => {
      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(updateActiveLink);
      }
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    updateActiveLink();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.cancelAnimationFrame(animationFrame);
    };
  }, [isLoaded]);

  return (
    <div className={`app-container ${isLoaded ? 'loaded' : ''}`}>
      <div className="content-wrapper">
        <header className="nav-header">
          <nav aria-label="Main navigation">
            <a href="#about">overview</a>
            <a href="#work">projects</a>
            <a href="#experience">experience</a>
            <a href="#contact">contact</a>
          </nav>
        </header>

        <main>
          <section id="about" className="portfolio-section profile-section">
            <DitherScatter
              src={asciiPortrait}
              alt=""
              headRegion={headRegions.portrait}
              className="section-background-image profile-background-image scroll-reveal reveal-from-top"
            />
            <DitherScatter
              src={asciiPortrait}
              alt=""
              headRegion={headRegions.portrait}
              className="profile-foreground-image scroll-reveal reveal-from-right"
            />
            <div className="profile-copy scroll-reveal reveal-from-top">
              <p className="section-kicker">01 / PROFILE</p>
              <div className="profile-identity">
                <div className="profile-details">
                  <h1 className="title">DIETHER O. CAPADUGAN</h1>
                  <p className="profile-role">3RD YEAR · BSIT</p>
                  <p className="profile-school">Holy of Davao College</p>
                </div>
                <figure
                  className="profile-photo-frame"
                  data-dither-scatter-group
                >
                  <DitherScatter
                    src={profilePhoto}
                    alt="Portrait of Diether O. Capadugan"
                    headRegion={headRegions.profile}
                    className="profile-photo-canvas"
                  />
                </figure>
              </div>
              <p className="profile-description">
                I&apos;m a third-year IT student at Holy Cross of Davao College
                developing full-stack software built for speed and reliability.
                Focused on solving real-world problems through code while
                seeking an internship to ship production software with a team.
              </p>
            </div>
          </section>

          <section id="work" className="portfolio-section projects-section">
            <DitherScatter
              src={asciiArtSecond}
              alt=""
              headRegion={headRegions.projects}
              className="section-background-image projects-background-image scroll-reveal reveal-from-left"
            />
            <div className="projects-content scroll-reveal reveal-from-left">
              <div className="section-heading">
                <p className="section-kicker">02 / PROJECTS</p>
                <h2 className="section-title">Selected projects</h2>
              </div>
              <div className="projects-layout">
                <figure className="projects-artwork">
                  <DitherScatter
                    src={asciiArtSecond}
                    alt="High-contrast ASCII figure"
                    headRegion={headRegions.projects}
                    className="section-image"
                  />
                </figure>
                <div className="project-showcase">
                  <div className="project-grid">
                    {projects.map((project, index) => (
                      <article
                        className={`project-card card-${getCardPosition(
                          index,
                          activeProjectCard,
                        )}`}
                        style={getCardStyle(index, activeProjectCard)}
                        key={project.number}
                        role="button"
                        tabIndex={0}
                        aria-pressed={activeProjectCard === index}
                        aria-label={`Center ${project.title} card`}
                        onClick={() => setActiveProjectCard(index)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setActiveProjectCard(index);
                          }
                        }}
                      >
                        <div className="project-preview">
                          <ImagePreview
                            src={project.imageSrc}
                            alt={project.imageAlt}
                            loading="lazy"
                          />
                        </div>
                        <div className="project-card-copy">
                          <p className="project-category">
                            PROJECT_{project.number}
                          </p>
                          <h3>{project.title}</h3>
                          <p>{project.description}</p>
                          <p className="project-tools">{project.tools}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            className="tech-stack-section"
            aria-label="Technology stack"
          >
            <div
              className="tech-stack-marquee"
              role="region"
              aria-label="Scrolling technology stack"
              tabIndex={0}
            >
              <div className="tech-stack-track">
                {[false, true].map((isDuplicate) => (
                  <ul
                    className="tech-stack-list"
                    key={isDuplicate ? 'duplicate' : 'primary'}
                    aria-hidden={isDuplicate}
                  >
                    {techStack.map((tech) => (
                      <li className="tech-stack-item" key={tech.name}>
                        <span
                          className={`tech-stack-icon ${tech.icon}`}
                          aria-hidden="true"
                        >
                          {tech.icon === 'react' ? (
                            <svg viewBox="0 0 48 48" fill="none">
                              <ellipse
                                cx="24"
                                cy="24"
                                rx="20"
                                ry="7.5"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                              <ellipse
                                cx="24"
                                cy="24"
                                rx="20"
                                ry="7.5"
                                transform="rotate(60 24 24)"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                              <ellipse
                                cx="24"
                                cy="24"
                                rx="20"
                                ry="7.5"
                                transform="rotate(120 24 24)"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                              <circle
                                cx="24"
                                cy="24"
                                r="3.5"
                                fill="currentColor"
                              />
                            </svg>
                          ) : tech.icon === 'vite' ? (
                            <svg viewBox="0 0 48 48" fill="currentColor">
                              <path d="M4 7h40L25 43l-3-15-11 5L4 7Z" />
                              <path d="m27 5-9 20h9l-3 15 13-23h-9l5-12h-6Z" />
                            </svg>
                          ) : (
                            tech.mark
                          )}
                        </span>
                        <span>{tech.name}</span>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </section>

          <section
            id="experience"
            className="portfolio-section credentials-section"
          >
            <DitherScatter
              src={asciiStatue}
              alt=""
              headRegion={headRegions.statue}
              className="section-background-image credentials-background-image scroll-reveal reveal-from-right"
            />
            <DitherScatter
              src={asciiStatue}
              alt=""
              headRegion={headRegions.statue}
              className="credentials-foreground-image scroll-reveal reveal-from-left"
            />
            <div className="section-copy credentials-copy scroll-reveal reveal-from-right">
              <p className="section-kicker">03 / CERTIFICATES + ACTIVITIES</p>
              <h2 className="section-title">Learning beyond the classroom</h2>
              <div className="credentials-carousel">
                <div className="credentials-carousel-header">
                  <span className="credentials-page-label">
                    {credentialPage === 0 ? 'CERTIFICATES' : 'TOUR'}
                  </span>
                  <button
                    className="credentials-next-btn"
                    onClick={handleCredentialNext}
                    disabled={credentialSliding}
                    aria-label={
                      credentialPage === 0
                        ? 'Next: view tour cards'
                        : 'Next: view certificates'
                    }
                  >
                    NEXT
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 10h12M11 5l5 5-5 5" />
                    </svg>
                  </button>
                </div>

                <div
                  className={`credentials-viewport ${credentialSliding ? 'is-sliding-out' : ''}`}
                  aria-live="polite"
                >
                  <div
                    className={`credentials-grid ${credentialPage === 1 ? 'is-tour' : ''}`}
                  >
                    {displayedCredentials.map(
                      ({ credential, index, position, style, isActive }) => (
                        <article
                          className={`credential-card ${
                            credential.type === 'TOUR' ? 'is-tour ' : ''
                          }card-${position}`}
                          style={style}
                          key={credential.id}
                          role="button"
                          tabIndex={0}
                          aria-pressed={isActive}
                          aria-label={
                            credential.type === 'TOUR'
                              ? `Select ${credential.title}`
                              : `Center ${credential.title} card`
                          }
                          onClick={() => {
                            if (credential.type === 'TOUR') {
                              setActiveTourCard(index);
                            } else {
                              setActiveCredentialCard(index);
                            }
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              if (credential.type === 'TOUR') {
                                setActiveTourCard(index);
                              } else {
                                setActiveCredentialCard(index);
                              }
                            }
                          }}
                        >
                          <ImagePreview
                            src={credential.imageSrc}
                            alt={credential.imageAlt}
                            loading="lazy"
                          />
                          <p className="credential-type">{credential.type}</p>
                          <h3>{credential.title}</h3>
                        </article>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            id="contact"
            className="portfolio-section contact-section"
          >
            <DitherScatter
              src={contactArtwork}
              alt=""
              gap={4}
              radius={180}
              forceMultiplier={90}
              headRegion={headRegions.statue}
              className="section-background-image contact-background-image scroll-reveal reveal-from-left"
            />
            <DitherScatter
              src={contactArtwork}
              alt=""
              gap={4}
              radius={180}
              forceMultiplier={90}
              headRegion={headRegions.statue}
              className="contact-foreground-image scroll-reveal reveal-from-right"
            />
            <div className="contact-content scroll-reveal reveal-from-right">
              <div className="section-heading contact-heading">
                <p className="section-kicker">04 / CONTACT</p>
                <h2 className="section-title">Let&apos;s get in touch</h2>
                <p className="section-description">
                  Have a project, question, or opportunity? Send me a message.
                </p>
              </div>
              <div className="contact-layout">
                <div className="contact-details">
                  <article className="contact-detail-card">
                    <span className="contact-detail-icon">
                      <MailIcon />
                    </span>
                    <div>
                      <h3>Email me</h3>
                      <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                    </div>
                  </article>
                  <p className="contact-note">
                    Messages sent with this form go directly to my inbox.
                  </p>
                </div>
                <form className="contact-form" onSubmit={handleContactSubmit}>
                  <h3>Send a message</h3>
                  <label className="contact-field">
                    <span>Your name</span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      maxLength={120}
                      disabled={isSending}
                      required
                    />
                  </label>
                  <label className="contact-field">
                    <span>Email address</span>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      maxLength={254}
                      disabled={isSending}
                      required
                    />
                  </label>
                  <label className="contact-field">
                    <span>Message</span>
                    <textarea
                      name="message"
                      placeholder="How can I help?"
                      rows={5}
                      maxLength={5000}
                      disabled={isSending}
                      required
                    />
                  </label>
                  {contactStatus && (
                    <p
                      className={`contact-status ${contactStatus.kind}`}
                      role={
                        contactStatus.kind === 'error' ? 'alert' : 'status'
                      }
                    >
                      {contactStatus.message}
                    </p>
                  )}
                  <button
                    className="contact-submit"
                    type="submit"
                    disabled={isSending}
                  >
                    {isSending ? 'Sending...' : 'Send message'}
                  </button>
                </form>
              </div>
            </div>
          </section>
        </main>

        <footer className="footer">
          <p>© {new Date().getFullYear()} // DIETHER O. CAPADUGAN</p>
          <div className="footer-socials" aria-label="Social links">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
              </svg>
            </a>
            <a
              href="https://github.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.5-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.72.39-1.22.71-1.5-2.5-.29-5.13-1.26-5.13-5.58 0-1.23.44-2.25 1.16-3.04-.12-.28-.5-1.44.11-3 0 0 .94-.3 3.08 1.16a10.7 10.7 0 0 1 5.6 0c2.13-1.46 3.07-1.16 3.07-1.16.62 1.56.23 2.72.12 3 .72.79 1.15 1.8 1.15 3.04 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.04.76 2.1v3.13c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z" />
              </svg>
            </a>
            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
              </svg>
            </a>
            <a href={`mailto:${contactEmail}`} aria-label="Email">
              <MailIcon />
            </a>
          </div>
          <a href="#about">[ back to profile ]</a>
        </footer>
      </div>
    </div>
  );
}

export default App;