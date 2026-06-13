import React, { useState, useEffect, useRef } from 'react';
import './index.css';
import { FirebaseAPI } from './firebase';

// Custom Hook for Scroll Reveal
const useScrollReveal = () => {
    useEffect(() => {
        const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-top, .reveal-scale, .reveal-bottom');
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        reveals.forEach(r => revealObserver.observe(r));
        
        return () => {
            reveals.forEach(r => revealObserver.unobserve(r));
        };
    }, []);
};

// --- COMPONENTS ---

const ParticleBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particles = [];
        const particleCount = 60;
        let mouse = { x: null, y: null, radius: 150 };

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.speedY = Math.random() * 0.5 - 0.25;
                this.type = Math.floor(Math.random() * 3); // 0: circle, 1: triangle, 2: plus
                this.angle = Math.random() * 360;
                this.rotationSpeed = (Math.random() - 0.5) * 2;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                this.angle += this.rotationSpeed;

                if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
                if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;

                if (mouse.x != null && mouse.y != null) {
                    let dx = mouse.x - this.x;
                    let dy = mouse.y - this.y;
                    let distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < mouse.radius) {
                        const forceDirectionX = dx / distance;
                        const forceDirectionY = dy / distance;
                        const maxDistance = mouse.radius;
                        const force = (maxDistance - distance) / maxDistance;
                        const directionX = forceDirectionX * force * 3;
                        const directionY = forceDirectionY * force * 3;
                        this.x -= directionX;
                        this.y -= directionY;
                    }
                }
            }
            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate((this.angle * Math.PI) / 180);
                
                ctx.fillStyle = 'rgba(124, 58, 237, 0.6)';
                ctx.strokeStyle = 'rgba(124, 58, 237, 0.6)';
                ctx.lineWidth = 1;

                ctx.beginPath();
                if (this.type === 0) {
                    // Circle
                    ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                    ctx.fill();
                } else if (this.type === 1) {
                    // Triangle
                    ctx.moveTo(0, -this.size * 2);
                    ctx.lineTo(this.size * 1.5, this.size);
                    ctx.lineTo(-this.size * 1.5, this.size);
                    ctx.closePath();
                    ctx.fill();
                } else {
                    // Plus
                    ctx.moveTo(-this.size * 2, 0);
                    ctx.lineTo(this.size * 2, 0);
                    ctx.moveTo(0, -this.size * 2);
                    ctx.lineTo(0, this.size * 2);
                    ctx.stroke();
                }
                ctx.restore();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        const handleMouseMove = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY + window.scrollY; // adjust for scrolling if needed
        };
        const handleMouseLeave = () => {
            mouse.x = null;
            mouse.y = null;
        };
        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseleave', handleMouseLeave);
        window.addEventListener('resize', handleResize);

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
            }
            animationFrameId = requestAnimationFrame(animate);
        };
        animate();

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseleave', handleMouseLeave);
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return <canvas id="particle-canvas" ref={canvasRef}></canvas>;
};

const PageLoader = ({ onComplete }) => {
    const fullText = "SHOXA";

    useEffect(() => {
        let timer = setTimeout(() => {
            onComplete();
        }, 1500); 
        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <div id="loader">
            <div className="spinner"></div>
            <div className="loader-text">
                {fullText.split('').map((char, index) => (
                    <span key={index} style={{ animationDelay: `${index * 0.1}s` }}>{char}</span>
                ))}
            </div>
        </div>
    );
};

const OrderModal = ({ isOpen, onClose, preselectedService, preselectedPlan }) => {
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', phone: '+998', telegram: '', siteType: '', description: '', orderPlan: ''
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const serviceTypes = [
        { icon: '🌐', title: "Biznes / Kompaniya sayt" },
        { icon: '🛒', title: "Online do'kon (E-commerce)" },
        { icon: '📱', title: "Landing page" },
        { icon: '🎨', title: "Portfolio sayt" },
        { icon: '🎓', title: "Ta'lim / Online kurs platformasi" },
        { icon: '🍽️', title: "Restaurant / Kafe sayt" },
        { icon: '🏥', title: "Tibbiyot / Klinika sayt" },
        { icon: '💪', title: "Fitnes / Sport sayt" },
        { icon: '✏️', title: "Boshqa..." }
    ];

    useEffect(() => {
        if (isOpen) {
            let initialSiteType = preselectedService || '';
            if (preselectedService && !serviceTypes.find(s => s.title === preselectedService)) {
                // If it's a completely custom service not in the list, fallback to Boshqa...
                initialSiteType = "Boshqa...";
            }
            setFormData(prev => ({ 
                ...prev, 
                siteType: initialSiteType, 
                description: preselectedService && initialSiteType === "Boshqa..." ? preselectedService : '',
                orderPlan: preselectedPlan || ''
            }));
        } else {
            setTimeout(() => {
                setFormData({ firstName: '', lastName: '', phone: '+998', telegram: '', siteType: '', description: '', orderPlan: '' });
                setErrors({});
                setIsSuccess(false);
            }, 300);
        }
    }, [isOpen, preselectedService, preselectedPlan]);

    const validate = () => {
        let tempErrors = {};
        if (!formData.firstName) tempErrors.firstName = "Ism kiritish majburiy";
        if (!formData.lastName) tempErrors.lastName = "Familiya kiritish majburiy";
        if (!formData.phone || formData.phone.length < 13) tempErrors.phone = "To'g'ri telefon raqami kiriting";
        if (!formData.siteType) tempErrors.siteType = "Sayt turini tanlang";
        if (!formData.orderPlan) tempErrors.orderPlan = "Buyurtma turini tanlang";
        if (formData.siteType === "Boshqa..." && !formData.description) tempErrors.description = "Iltimos, tasvirlab bering";
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        
        setIsSubmitting(true);
        try {
            const newOrder = {
                id: Date.now().toString(),
                firstName: formData.firstName,
                lastName: formData.lastName,
                phone: formData.phone,
                telegram: formData.telegram || '',
                siteType: formData.siteType,
                orderPlan: formData.orderPlan,
                description: formData.siteType === "Boshqa..." ? formData.description : "",
                status: "new",
                createdAt: new Date().toISOString()
            };

            if (FirebaseAPI && FirebaseAPI.db) {
                const { addDoc, collection, serverTimestamp, db } = FirebaseAPI;
                addDoc(collection(db, "orders"), {
                    ...newOrder,
                    createdAt: serverTimestamp()
                }).catch(err => console.log("Firebase error (ignored for local demo):", err));
            } 
            
            // ALWAYS save to localStorage for real-time UI updates
            const existingOrders = JSON.parse(localStorage.getItem('shoxa_orders') || '[]');
            localStorage.setItem('shoxa_orders', JSON.stringify([newOrder, ...existingOrders]));
            window.dispatchEvent(new Event('orders_updated'));
            
            await new Promise(resolve => setTimeout(resolve, 800)); // simulate network delay
            setIsSuccess(true);
        } catch (error) {
            console.error("Error adding document: ", error);
            alert("Xatolik yuz berdi. Qaytadan urinib ko'ring.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    };

    const handleCardKeyPress = (e, title) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleChange({ target: { name: 'siteType', value: title } });
        }
    };

    return (
        <div className={`modal-overlay ${isOpen ? 'active' : ''}`} onClick={(e) => {if(e.target.className.includes('modal-overlay')) onClose()}}>
            <div className="modal-content glass">
                <button className="close-btn" onClick={onClose}>&times;</button>
                
                {isSuccess ? (
                    <div className="success-message">
                        <div className="success-icon gradient-text">✅</div>
                        <h2 className="gradient-text" style={{marginBottom: 20}}>Buyurtmangiz muvaffaqiyatli jo'natildi!</h2>
                        <p style={{color: 'var(--text-muted)', marginBottom: 20}}>Yaqin orada siz bilan aloqaga chiqamiz.<br/><br/>Agar 24 soat ichida aloqaga chiqmasak, Telegramdan yozing:</p>
                        <a href="https://t.me/shoxa_0001" target="_blank" rel="noreferrer" className="btn btn-outline" style={{display: 'inline-block', marginBottom: 20, textDecoration: 'none'}}>@shoxa_0001</a>
                        <br/>
                        <button className="btn btn-primary" onClick={onClose}>Yopish</button>
                    </div>
                ) : (
                    <>
                        <h2 className="gradient-text" style={{marginBottom: '30px', textAlign: 'center'}}>Buyurtma berish</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Ismingiz *</label>
                                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className={`form-control ${errors.firstName ? 'error' : ''}`} placeholder="Sizning ismingiz" />
                                {errors.firstName && <span className="error-text">{errors.firstName}</span>}
                            </div>
                            <div className="form-group">
                                <label>Familiyangiz *</label>
                                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className={`form-control ${errors.lastName ? 'error' : ''}`} placeholder="Sizning familiyangiz" />
                                {errors.lastName && <span className="error-text">{errors.lastName}</span>}
                            </div>
                            <div className="form-group">
                                <label>Telefon raqamingiz *</label>
                                <input type="text" name="phone" value={formData.phone} onChange={(e) => {
                                    const val = e.target.value.replace(/[^0-9+]/g, '');
                                    if (val.startsWith('+998') || val === '+') {
                                        handleChange({target: {name: 'phone', value: val}});
                                    }
                                }} className={`form-control ${errors.phone ? 'error' : ''}`} placeholder="+998" maxLength="13" />
                                {errors.phone && <span className="error-text">{errors.phone}</span>}
                            </div>

                            <div className="form-group">
                                <label>Telegram usernamingiz <span style={{color: 'var(--text-muted)', fontWeight: 400}}>(ixtiyoriy)</span></label>
                                <input
                                    type="text"
                                    name="telegram"
                                    value={formData.telegram}
                                    onChange={(e) => {
                                        let val = e.target.value;
                                        if (val && !val.startsWith('@')) val = '@' + val.replace('@', '');
                                        handleChange({ target: { name: 'telegram', value: val } });
                                    }}
                                    className="form-control"
                                    placeholder="@username"
                                />
                                <span style={{fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4, display: 'block'}}>Misol: @NoOne — tezroq bog'lanish uchun</span>
                            </div>
                            
                            <div className="form-group">
                                <label>Saytingiz qanday mavzuda bo'lishi kerak? *</label>
                                <div className="services-radio-grid">
                                    {serviceTypes.map(type => {
                                        const isSelected = formData.siteType === type.title;
                                        const isBoshqa = type.title === "Boshqa...";
                                        return (
                                            <label 
                                                key={type.title} 
                                                className={`radio-card-label ${isSelected ? 'selected' : ''} ${isBoshqa ? 'full-width' : ''}`}
                                                tabIndex="0"
                                                onKeyDown={(e) => handleCardKeyPress(e, type.title)}
                                            >
                                                <input 
                                                    type="radio" 
                                                    name="siteType" 
                                                    value={type.title} 
                                                    checked={isSelected} 
                                                    onChange={handleChange} 
                                                    className="radio-card-input" 
                                                />
                                                <div className="radio-card-icon">{type.icon}</div>
                                                <div className="radio-card-text">{type.title}</div>
                                                <div className="radio-card-check">✓</div>
                                            </label>
                                        );
                                    })}
                                </div>
                                {errors.siteType && <span className="error-text">{errors.siteType}</span>}
                            </div>
                            
                            <div className="form-group" style={{marginTop: '15px'}}>
                                <label>Buyurtma turi (Ta'rif) *</label>
                                <div className="services-radio-grid" style={{gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))'}}>
                                    {['Boshlang\'ich', 'Professional', 'Premium'].map(plan => {
                                        const isSelected = formData.orderPlan === plan;
                                        return (
                                            <label key={plan} className={`radio-card-label ${isSelected ? 'selected' : ''}`} tabIndex="0" onClick={() => handleChange({target: {name: 'orderPlan', value: plan}})}>
                                                <div className="radio-card-text" style={{textAlign: 'center', width: '100%'}}>{plan}</div>
                                                <div className="radio-card-check">✓</div>
                                            </label>
                                        );
                                    })}
                                </div>
                                {errors.orderPlan && <span className="error-text">{errors.orderPlan}</span>}
                            </div>

                            <div className={`description-wrapper ${formData.siteType === "Boshqa..." ? 'active' : ''}`}>
                                <div className="form-group" style={{marginBottom: 0}}>
                                    <label>Saytingizni batafsil tasvirlab bering *</label>
                                    <textarea name="description" value={formData.description} onChange={handleChange} className={`form-control ${errors.description ? 'error' : ''}`} rows="3" style={{height: '90px', resize: 'none'}} placeholder="Saytingizni batafsil tasvirlab bering..."></textarea>
                                    {errors.description && formData.siteType === "Boshqa..." && <span className="error-text">{errors.description}</span>}
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '25px'}} disabled={isSubmitting}>
                                {isSubmitting ? 'Yuborilmoqda...' : 'Buyurtmani jo\'natish'}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

// Number Counter Component
const Counter = ({ end, suffix = "", duration = 2000 }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                let startTimestamp = null;
                const step = (timestamp) => {
                    if (!startTimestamp) startTimestamp = timestamp;
                    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
                    setCount(Math.floor(progress * end));
                    if (progress < 1) {
                        window.requestAnimationFrame(step);
                    }
                };
                window.requestAnimationFrame(step);
                observer.disconnect();
            }
        });
        if (ref.current) observer.observe(ref.current);
        return () => {
            if(ref.current) observer.unobserve(ref.current);
            observer.disconnect();
        }
    }, [end, duration]);

    return <span ref={ref}>{count}{suffix}</span>;
};

const Card3D = ({ children, className }) => {
    const cardRef = useRef(null);
    
    const handleMouseMove = (e) => {
        const card = cardRef.current;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    };
    
    const handleMouseLeave = () => {
        const card = cardRef.current;
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    };

    return (
        <div ref={cardRef} className={className} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} style={{transition: 'transform 0.1s ease-out'}}>
            {children}
        </div>
    );
};

const Home = () => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [orderModalData, setOrderModalData] = useState({ isOpen: false, preselectedService: '', preselectedPlan: '' });
    const [showFloatingBtn, setShowFloatingBtn] = useState(false);
    const [typewriterText, setTypewriterText] = useState("");
    
    // YANGA TYPEWRITER FRAZALARI
    const phrases = [
        "AI yordamida professional veb-saytlar yarataman", 
        "G'oyangizni 24-48 soat ichida saytga aylantirarman", 
        "Tez. Sifatli. Arzon. — Bu uchala bir joyda.", 
        "Har qanday biznes uchun zamonaviy veb-yechimlar"
    ];
    
    const [phraseIdx, setPhraseIdx] = useState(0);
    const [charIdx, setCharIdx] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const [animateIn, setAnimateIn] = useState(false);

    useScrollReveal();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
            setShowFloatingBtn(window.scrollY > 500);
        };
        window.addEventListener('scroll', handleScroll);
        
        // Trigger initial hero animations
        setTimeout(() => setAnimateIn(true), 100);
        
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Typewriter effect
    useEffect(() => {
        const typingSpeed = isDeleting ? 30 : 50;
        const currentPhrase = phrases[phraseIdx];
        
        const timer = setTimeout(() => {
            if (!isDeleting && charIdx < currentPhrase.length) {
                setTypewriterText(currentPhrase.substring(0, charIdx + 1));
                setCharIdx(prev => prev + 1);
            } else if (!isDeleting && charIdx >= currentPhrase.length) {
                setTimeout(() => setIsDeleting(true), 2000);
            } else if (isDeleting && charIdx > 0) {
                setTypewriterText(currentPhrase.substring(0, charIdx - 1));
                setCharIdx(prev => prev - 1);
            } else if (isDeleting && charIdx === 0) {
                setIsDeleting(false);
                setPhraseIdx((prev) => (prev + 1) % phrases.length);
            }
        }, typingSpeed);

        return () => clearTimeout(timer);
    }, [charIdx, isDeleting, phraseIdx, phrases]);

    // Shooting star randomizer
    const [shootingStars, setShootingStars] = useState([]);
    useEffect(() => {
        const interval = setInterval(() => {
            const newStar = { id: Date.now() };
            setShootingStars(prev => [...prev, newStar]);
            setTimeout(() => {
                setShootingStars(prev => prev.filter(s => s.id !== newStar.id));
            }, 5000);
        }, Math.random() * 2000 + 4000); // 4-6 seconds
        return () => clearInterval(interval);
    }, []);

    const [activeFaq, setActiveFaq] = useState(null);
    const faqs = [
        { q: "Sayt necha kunda tayyor bo'ladi?", a: "Bu loyihaning hajmiga bog'liq. Oddiy landing page 1-3 kun, murakkab biznes sayt 7-14 kun ichida tayyorlanadi." },
        { q: "To'lov qanday amalga oshiriladi?", a: "Loyihaning narxining 50% oldindan, qolgan 50% tayyor sayt topshirilgandan keyin to'lanadi." },
        { q: "Saytni o'zim tahrirlaya olamanmi?", a: "Ha, agar xohlasangiz saytga admin panel qo'shamiz — matnlar va rasmlarni o'zingiz o'zgartira olasiz." },
        { q: "Hosting va domen xizmati bormi?", a: "Ha, alohida kelishib olamiz. Domen va hosting uchun yillik narxlar bozorga qarab belgilanadi." },
        { q: "Kafolat bormi?", a: "Ha. Har qanday xizmatim uchun 1 oy bepul texnik qo'llab-quvvatlash beriladi." },
        { q: "Nima uchun sizni tanlash kerak?", a: "AI texnologiyalaridan to'liq foydalanib, boshqalarga nisbatan 3 baravar tez va arzonroq sifatli sayt yasayman." }
    ];

    return (
        <>
            <nav className={scrolled ? "scrolled" : ""}>
                <a href="#" style={{display: 'flex', alignItems: 'center', textDecoration: 'none'}}>
                    <img src="/logo.png" alt="SHOXA Logo" style={{height: '40px', objectFit: 'contain'}} onError={(e)=>{e.target.onerror = null; e.target.style.display='none'}} />
                    <span className="orbitron gradient-text" style={{fontSize: '1.8rem', fontWeight: 'bold', marginLeft: '10px'}}>SHOXA</span>
                </a>
                <div className="nav-links">
                    <a href="#home">Bosh sahifa</a>
                    <a href="#services">Xizmatlar</a>
                    <a href="#workflow">Jarayon</a>
                    <a href="#tech">Texnologiyalar</a>
                    <a href="#faq">FAQ</a>
                </div>
                <div style={{display: 'flex', gap: '10px'}}>
                    <button className="btn btn-primary" onClick={() => setOrderModalData({ isOpen: true, preselectedService: '', preselectedPlan: '' })}>Buyurtma berish</button>
                </div>
                <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(true)}>☰</button>
            </nav>

            <div className={`mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
                <button style={{position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: 'white', fontSize: 30}} onClick={() => setMobileMenuOpen(false)}>&times;</button>
                <a href="#home" onClick={() => setMobileMenuOpen(false)}>Bosh sahifa</a>
                <a href="#services" onClick={() => setMobileMenuOpen(false)}>Xizmatlar</a>
                <a href="#workflow" onClick={() => setMobileMenuOpen(false)}>Jarayon</a>
                <a href="#tech" onClick={() => setMobileMenuOpen(false)}>Texnologiyalar</a>
                <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
                <button className="btn btn-primary" onClick={() => {setMobileMenuOpen(false); setOrderModalData({ isOpen: true, preselectedService: '', preselectedPlan: '' });}}>Buyurtma berish</button>
            </div>

            <section id="home" className="hero">
                {/* 1. Multi-layered background */}
                <div className="hero-bg" style={{ opacity: animateIn ? 1 : 0, transition: 'opacity 0.8s' }}>
                    <div className="hero-gradient-1"></div>
                    <div className="hero-gradient-2"></div>
                    <div className="hero-gradient-3"></div>
                    <div className="hero-grid"></div>
                    <div className="hero-bg-text">SHOXA</div>
                    {shootingStars.map(star => (
                        <div key={star.id} className="shooting-star" style={{ top: `${Math.random() * 50}%` }}></div>
                    ))}
                    <ParticleBackground />
                </div>
                
                {/* Left Decor */}
                <div className="side-decor-left">SHOXA © 2025  ——————————————</div>
                
                {/* Left Stat Badges */}
                <div className="badges-container badges-left">
                    <div className="hero-badge" style={{ animationDelay: '0s', opacity: animateIn ? 1 : 0, transform: `translateX(${animateIn ? 0 : -50}px)`, transition: 'all 0.8s 0.2s' }}>
                        <div><span className="gradient-text" style={{fontSize:'1.2rem', fontWeight: 'bold'}}>12+</span><br/><span style={{fontSize:'12px', color:'var(--text-muted)'}}>Yaratilgan<br/>saytlar</span></div>
                    </div>
                    <div className="hero-badge" style={{ animationDelay: '0.5s', opacity: animateIn ? 1 : 0, transform: `translateX(${animateIn ? 0 : -50}px)`, transition: 'all 0.8s 0.3s' }}>
                        <div><span className="gradient-text" style={{fontSize:'1.2rem', fontWeight: 'bold'}}>100%</span><br/><span style={{fontSize:'12px', color:'var(--text-muted)'}}>Mijoz<br/>mamnuniyati</span></div>
                    </div>
                </div>

                {/* Right Tech Badges */}
                <div className="badges-container badges-right">
                    {['🤖 Claude', '⚡ Cursor', '🔥 Firebase', '🌐 Vercel'].map((tech, i) => (
                        <div key={tech} className="hero-badge" style={{ animationDelay: `${i * 0.5}s`, opacity: animateIn ? 1 : 0, transform: `translateX(${animateIn ? 0 : 50}px)`, transition: `all 0.8s ${0.2 + (i*0.1)}s` }}>
                            {tech}
                        </div>
                    ))}
                </div>

                {/* Center Content */}
                <div className="hero-content">
                    <div className="eyebrow" style={{ opacity: animateIn ? 1 : 0, transform: `translateY(${animateIn ? 0 : 20}px)`, transition: 'all 0.8s 0.4s' }}>
                        <span className="star">✦</span> AI-POWERED WEB DEVELOPER <span className="star">✦</span>
                    </div>
                    
                    <div style={{display: 'flex', justifyContent: 'center', marginBottom: '20px', opacity: animateIn ? 1 : 0, transform: `translateY(${animateIn ? 0 : 40}px)`, transition: 'all 0.8s 0.6s'}}>
                        <img src="/logo.png" alt="SHOXA Logo" style={{height: '150px', objectFit: 'contain'}} onError={(e)=>{e.target.onerror = null; e.target.style.display='none'}} />
                    </div>
                    <h1 className="hero-title orbitron gradient-text">
                        {"SHOXA".split('').map((char, i) => (
                            <span key={i} style={{ opacity: animateIn ? 1 : 0, transform: `translateY(${animateIn ? 0 : 40}px)`, transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${0.6 + (i * 0.1)}s` }}>{char}</span>
                        ))}
                    </h1>
                    
                    <div className="hero-typewriter" style={{ opacity: animateIn ? 1 : 0, transition: 'opacity 0.8s 1.4s' }}>
                        {typewriterText}<span style={{borderRight: '2px solid var(--accent-secondary)', animation: 'blink 0.7s infinite'}}></span>
                    </div>
                    
                    <div className="hero-btns" style={{ opacity: animateIn ? 1 : 0, transform: `translateY(${animateIn ? 0 : 20}px)`, transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 1.6s' }}>
                        <button className="btn btn-primary" onClick={() => setOrderModalData({ isOpen: true, preselectedService: '' })}>
                            <span className="rocket">🚀</span> Buyurtma berish
                        </button>
                        <a href="#services" className="btn btn-outline">Xizmatlarni ko'rish</a>
                    </div>

                    <div className="social-proof" style={{ opacity: animateIn ? 1 : 0, transition: 'opacity 0.8s 1.8s' }}>
                        <span className="stars">⭐⭐⭐⭐⭐</span> 12+ mamnun mijoz &bull; 100% sifat kafolati &bull; 24/7 qo'llab-quvvatlash
                    </div>
                </div>

                <a href="#services" className="scroll-indicator" style={{ opacity: animateIn ? 1 : 0, transition: 'opacity 0.8s 2s' }}>
                    <div className="mouse">
                        <div className="wheel"></div>
                    </div>
                    Pastga aylaning
                </a>
            </section>

            <section id="stats" className="container">
                <div className="stats-grid">
                    <div className="stat-card glass reveal-bottom">
                        <div className="stat-num gradient-text"><Counter end={12} suffix="+" /></div>
                        <div style={{color: 'var(--text-muted)'}}>Yaratilgan saytlar</div>
                    </div>
                    <div className="stat-card glass reveal-bottom" style={{ transitionDelay: '0.15s' }}>
                        <div className="stat-num gradient-text"><Counter end={100} suffix="%" /></div>
                        <div style={{color: 'var(--text-muted)'}}>Mijoz mamnuniyati</div>
                    </div>
                    <div className="stat-card glass reveal-bottom" style={{ transitionDelay: '0.3s' }}>
                        <div className="stat-num gradient-text"><Counter end={3} suffix="x" /></div>
                        <div style={{color: 'var(--text-muted)'}}>AI bilan tezroq</div>
                    </div>
                    <div className="stat-card glass reveal-bottom" style={{ transitionDelay: '0.45s' }}>
                        <div className="stat-num gradient-text">24/7</div>
                        <div style={{color: 'var(--text-muted)'}}>Qo'llab-quvvatlash</div>
                    </div>
                </div>
            </section>

            <section id="services" className="container">
                <h2 className="section-title orbitron gradient-text reveal-top">Nima qila olaman</h2>
                <div className="services-grid">
                    {[
                        { i: '🌐', t: 'Biznes / Kompaniya sayt', d: 'Kompaniyangizni internetda professional tarzda taqdim eting' },
                        { i: '🛒', t: 'Online do\'kon (E-commerce)', d: 'To\'liq savdo funksiyasi: mahsulotlar, to\'lov, buyurtma tizimi' },
                        { i: '📱', t: 'Landing page', d: 'Bitta maqsad, maksimal natija — konvertatsiyaga moslashgan sahifa' },
                        { i: '🤖', t: 'AI-powered sayt', d: 'Saytingizga sun\'iy intellekt funksiyalarini qo\'shamiz' },
                        { i: '🎨', t: 'Portfolio sayt', d: 'O\'zingizni va ishlaringizni eng chiroyli tarzda ko\'rsating' },
                        { i: '⚡', t: 'Tez MVP sayt', d: 'G\'oyangizni 1-2 kunda minimal ammo ishlaydigan saytga aylantiramiz' }
                    ].map((s, idx) => (
                        <div key={idx} className="reveal-bottom" style={{ transitionDelay: `${idx * 0.15}s` }}>
                            <Card3D className="service-card glass">
                                <div className="icon-box">{s.i}</div>
                                <h3 className="orbitron">{s.t}</h3>
                                <p>{s.d}</p>
                                <button className="btn btn-outline" style={{width: '100%', padding: '8px'}} onClick={() => setOrderModalData({ isOpen: true, preselectedService: s.t })}>Buyurtma</button>
                            </Card3D>
                        </div>
                    ))}
                </div>
            </section>

            <section id="workflow" className="container">
                <h2 className="section-title orbitron gradient-text reveal-left">Qanday ishlayman</h2>
                <div className="workflow-flex">
                    <div className="workflow-line">
                        <div className="workflow-line-fill reveal-scale"></div>
                    </div>
                    {[
                        { n: 1, t: 'Buyurtma', d: 'Siz formani to\'ldirasiz, men tezda xabaringizni ko\'raman' },
                        { n: 2, t: 'Muhokama', d: 'Telegram orqali loyiha detallarini birga aniqlaymiz' },
                        { n: 3, t: 'Yaratish', d: 'AI va tajribam yordamida saytingizni professional darajada yasayman' },
                        { n: 4, t: 'Topshirish', d: 'Tayyor sayt sizga topshiriladi, domenga joylashtiramiz' }
                    ].map((s, i) => (
                        <div key={i} className="workflow-step reveal-scale" style={{transitionDelay: `${i * 0.2}s`}}>
                            <div className="step-num">{s.n}</div>
                            <h3 className="orbitron">{s.t}</h3>
                            <p>{s.d}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section id="tech" className="reveal-scale">
                <h2 className="section-title orbitron gradient-text reveal-right">Nima bilan ishlayman</h2>
                <div className="marquee-wrapper">
                    <div className="marquee-content">
                        {['ChatGPT', 'Claude AI', 'Cursor', 'GitHub Copilot', 'Firebase', 'Vercel', 'Figma', 'ChatGPT', 'Claude AI', 'Cursor', 'GitHub Copilot', 'Firebase', 'Vercel', 'Figma'].map((t, i) => (
                            <div key={i} className="marquee-item glass orbitron">{t}</div>
                        ))}
                    </div>
                </div>
                <div className="marquee-wrapper" style={{paddingTop: 0}}>
                    <div className="marquee-content reverse">
                        {['Framer', 'Netlify', 'Supabase', 'React', 'Tailwind', 'GSAP', 'Three.js', 'Framer', 'Netlify', 'Supabase', 'React', 'Tailwind', 'GSAP', 'Three.js'].map((t, i) => (
                            <div key={i} className="marquee-item glass orbitron">{t}</div>
                        ))}
                    </div>
                </div>
            </section>

            <section id="pricing" className="container">
                <h2 className="section-title orbitron gradient-text reveal-top">Narxlar</h2>
                <div className="pricing-grid">
                    <div className="price-card glass reveal-left" style={{ transitionDelay: '0s' }}>
                        <h3>Boshlang'ich</h3>
                        <div className="price">500 000 <span style={{fontSize: '1rem', color: 'var(--text-muted)'}}>so'mdan boshlanadi</span></div>
                        <ul>
                            <li>Landing page</li>
                            <li>1-3 sahifa</li>
                            <li>3 kun</li>
                            <li>Standart dizayn</li>
                            <li>2 hafta qo'llab-quvvatlash</li>
                        </ul>
                        <button className="btn btn-outline" style={{width: '100%'}} onClick={() => setOrderModalData({ isOpen: true, preselectedService: 'Landing page', preselectedPlan: 'Boshlang\'ich' })}>Buyurtma</button>
                    </div>
                    <div className="price-card glass popular reveal-scale" style={{ transitionDelay: '0.2s' }}>
                        <div style={{position: 'absolute', top: -15, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent-primary)', padding: '5px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold'}}>Eng mashhur</div>
                        <h3>Professional</h3>
                        <div className="price">1 500 000 <span style={{fontSize: '1rem', color: 'var(--text-muted)'}}>so'mdan boshlanadi</span></div>
                        <ul>
                            <li>Biznes sayt</li>
                            <li>5-10 sahifa</li>
                            <li>7 kun</li>
                            <li>Premium dizayn</li>
                            <li>1 oy qo'llab-quvvatlash</li>
                        </ul>
                        <button className="btn btn-primary" style={{width: '100%'}} onClick={() => setOrderModalData({ isOpen: true, preselectedService: 'Biznes / Kompaniya sayt', preselectedPlan: 'Professional' })}>Buyurtma</button>
                    </div>
                    <div className="price-card glass reveal-right" style={{ transitionDelay: '0.4s' }}>
                        <h3>Premium</h3>
                        <div className="price">3 000 000 <span style={{fontSize: '1rem', color: 'var(--text-muted)'}}>so'mdan boshlanadi</span></div>
                        <ul>
                            <li>To'liq e-commerce</li>
                            <li>Cheksiz sahifalar</li>
                            <li>14 kun</li>
                            <li>To'liq custom dizayn</li>
                            <li>3 oy qo'llab-quvvatlash</li>
                        </ul>
                        <button className="btn btn-outline" style={{width: '100%'}} onClick={() => setOrderModalData({ isOpen: true, preselectedService: 'Online do\'kon (E-commerce)', preselectedPlan: 'Premium' })}>Buyurtma</button>
                    </div>
                </div>
            </section>

            <section id="faq" className="container" style={{maxWidth: '800px', margin: '0 auto', paddingTop: '100px'}}>
                <h2 className="section-title orbitron gradient-text reveal-left">Savollar bormi?</h2>
                <div>
                    {faqs.map((faq, idx) => (
                        <div key={idx} className={`faq-item ${activeFaq === idx ? 'active' : ''} reveal-bottom`} style={{ transitionDelay: `${idx * 0.1}s` }}>
                            <div className="faq-question" onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}>
                                {faq.q}
                                <span className="faq-icon">+</span>
                            </div>
                            <div className="faq-answer">
                                <p>{faq.a}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <footer>
                <div className="container">
                    <div className="footer-grid">
                        <div>
                            <a href="#" className="footer-logo" style={{textDecoration: 'none', display: 'flex', alignItems: 'center'}}>
                                <img src="/logo.png" alt="SHOXA Logo" style={{height: '50px', objectFit: 'contain'}} onError={(e)=>{e.target.onerror = null; e.target.style.display='none'}} />
                                <span className="gradient-text" style={{fontSize: '2rem', marginLeft: '10px', fontWeight: 'bold'}}>SHOXA</span>
                            </a>
                            <p style={{color: 'var(--text-muted)'}}>AI bilan veb-saytlar yarataman</p>
                        </div>
                        <div className="footer-links">
                            <h4 className="orbitron" style={{marginBottom: 20}}>Tez havolalar</h4>
                            <a href="#services">Xizmatlar</a>
                            <a href="#workflow">Jarayon</a>
                            <a href="#pricing">Narxlar</a>
                            <a href="#faq">FAQ</a>
                        </div>
                        <div>
                            <h4 className="orbitron" style={{marginBottom: 20}}>Aloqa</h4>
                            <a href="https://t.me/shoxa_0001" target="_blank" rel="noreferrer" className="btn btn-primary" style={{display: 'inline-block', textDecoration: 'none'}}>Telegram: @shoxa_0001</a>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        © 2025 SHOXA. Barcha huquqlar himoyalangan.
                        {/* Admin panel link - it triggers hash change, handled by React */}
                        <a href="#admin" className="hidden-admin-link">Admin</a>
                    </div>
                </div>
            </footer>

            <button className={`floating-btn ${showFloatingBtn ? 'visible' : ''}`} onClick={() => setOrderModalData({ isOpen: true, preselectedService: '' })}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            </button>

            <OrderModal 
                isOpen={orderModalData.isOpen} 
                onClose={() => setOrderModalData({ isOpen: false, preselectedService: '', preselectedPlan: '' })} 
                preselectedService={orderModalData.preselectedService} 
                preselectedPlan={orderModalData.preselectedPlan}
            />
            
            <a href="#admin" className="secret-admin-btn" title="Maxfiy qism"></a>
        </>
    );
};

const AdminPanel = () => {
    const [isAuth, setIsAuth] = useState(sessionStorage.getItem('shoxa_admin_auth') === 'true');
    const [password, setPassword] = useState('');
    const [shake, setShake] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    
    useEffect(() => {
        return () => {
            sessionStorage.removeItem('shoxa_admin_auth');
        };
    }, []);
    
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    useEffect(() => {
        if (!isAuth) return;
        
        if (FirebaseAPI && FirebaseAPI.db) {
            const { collection, onSnapshot, query, orderBy, db } = FirebaseAPI;
            const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const fetchedOrders = [];
                snapshot.forEach((doc) => {
                    fetchedOrders.push({ ...doc.data(), id: doc.id });
                });
                setOrders(fetchedOrders);
            }, (error) => {
                console.error("Error fetching orders:", error);
            });
            return () => unsubscribe();
        } else {
            const loadOrders = () => {
                const stored = JSON.parse(localStorage.getItem('shoxa_orders') || '[]');
                setOrders(stored);
            };
            loadOrders();
            window.addEventListener('orders_updated', loadOrders);
            return () => window.removeEventListener('orders_updated', loadOrders);
        }
    }, [isAuth]);

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === 'xacker_uzb_01') {
            sessionStorage.setItem('shoxa_admin_auth', 'true');
            setIsAuth(true);
        } else {
            setShake(true);
            setTimeout(() => setShake(false), 500);
        }
    };

    const updateOrderStatus = async (id, newStatus) => {
        try {
            if (FirebaseAPI && FirebaseAPI.db) {
                const { doc, updateDoc, db } = FirebaseAPI;
                const orderRef = doc(db, "orders", id);
                await updateDoc(orderRef, { status: newStatus });
            } else {
                const stored = JSON.parse(localStorage.getItem('shoxa_orders') || '[]');
                const updated = stored.map(o => o.id === id ? { ...o, status: newStatus } : o);
                localStorage.setItem('shoxa_orders', JSON.stringify(updated));
                setOrders(updated);
            }
            if (selectedOrder && selectedOrder.id === id) {
                setSelectedOrder(prev => ({ ...prev, status: newStatus }));
            }
            // setIsDrawerOpen(false); // keep drawer open so user can see the status changed
        } catch (error) {
            console.error("Status o'zgartirishda xatolik:", error);
            alert("Xatolik yuz berdi");
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return "";
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleString('uz-UZ', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute:'2-digit' });
    };

    const getStatusBadge = (status) => {
        if (status === 'new') return <span className="status-badge status-new">🔵 Yangi</span>;
        if (status === 'accepted') return <span className="status-badge status-accepted">🟡 Jarayonda</span>;
        if (status === 'completed') return <span className="status-badge status-completed">🟢 Tugallangan</span>;
        return status;
    };

    if (!isAuth) {
        return (
            <div className="login-container">
                <div className={`login-card glass ${shake ? 'shake' : ''}`}>
                    <button className="close-btn" onClick={() => window.location.hash = ''}>&times;</button>
                    <h2 className="orbitron gradient-text" style={{marginBottom: 30}}>🔐 Admin Panel</h2>
                    <form onSubmit={handleLogin}>
                        <div className="form-group" style={{textAlign: 'left'}}>
                            <label>Parolni kiriting:</label>
                            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="form-control" placeholder="••••••••" />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: 10}}>Kirish</button>
                    </form>
                </div>
            </div>
        );
    }

    const getFilteredOrders = () => {
        if (activeTab === 'orders') return orders;
        if (activeTab === 'process') return orders.filter(o => o.status === 'accepted');
        if (activeTab === 'completed') return orders.filter(o => o.status === 'completed');
        return orders;
    };

    const renderContent = () => {
        if (activeTab === 'dashboard') {
            const total = orders.length;
            const inProcess = orders.filter(o => o.status === 'accepted').length;
            const completed = orders.filter(o => o.status === 'completed').length;
            const newO = orders.filter(o => o.status === 'new').length;

            let conic = "";
            if (total > 0) {
                const pNew = (newO / total) * 100;
                const pProcess = (inProcess / total) * 100;
                conic = `conic-gradient(#3b82f6 0% ${pNew}%, #eab308 ${pNew}% ${pNew + pProcess}%, #22c55e ${pNew + pProcess}% 100%)`;
            }

            return (
                <div>
                    <h2 className="orbitron admin-title">Dashboard</h2>
                    <div className="dashboard-cards">
                        <div className="dash-card glass">
                            <div className="dash-card-label">📋 Jami buyurtma</div>
                            <div className="dash-num gradient-text">{total}</div>
                        </div>
                        <div className="dash-card glass">
                            <div className="dash-card-label">⏳ Jarayonda</div>
                            <div className="dash-num" style={{color: '#eab308'}}>{inProcess}</div>
                        </div>
                        <div className="dash-card glass">
                            <div className="dash-card-label">✅ Tugallangan</div>
                            <div className="dash-num" style={{color: '#22c55e'}}>{completed}</div>
                        </div>
                    </div>
                    <div className="chart-container">
                        <div className="chart-box donut-box glass">
                            <h3 style={{marginBottom: 20}}>Holat bo'yicha taqsimot</h3>
                            {total > 0 ? (
                                <>
                                    <div className="donut-chart" style={{background: conic}}></div>
                                    <div style={{display: 'flex', gap: 15, flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.9rem'}}>
                                        <span><span style={{color: '#3b82f6'}}>■</span> Yangi ({newO})</span>
                                        <span><span style={{color: '#eab308'}}>■</span> Jarayonda ({inProcess})</span>
                                        <span><span style={{color: '#22c55e'}}>■</span> Tugallangan ({completed})</span>
                                    </div>
                                </>
                            ) : (
                                <div style={{color: 'var(--text-muted)'}}>Ma'lumot yo'q</div>
                            )}
                        </div>

                        <div className="chart-box bar-box glass">
                            <h3 style={{marginBottom: '30px', textAlign: 'center'}}>Batafsil statistika</h3>
                            <style>{`
                                @keyframes fillBar {
                                    0% { transform: scaleX(0); }
                                    100% { transform: scaleX(1); }
                                }
                            `}</style>
                            <div className="bar-chart-container" style={{display: 'flex', flexDirection: 'column', gap: '25px', width: '100%', padding: '0 10px'}}>
                                
                                <div className="bar-wrapper">
                                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '1.05rem'}}>
                                        <span>Barcha buyurtmalar</span>
                                        <span style={{fontWeight: 'bold', color: 'var(--accent-primary)', fontSize: '1.1rem'}}>{total}</span>
                                    </div>
                                    <div style={{width: '100%', height: '14px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '7px', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)'}}>
                                        <div style={{height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', width: total > 0 ? '100%' : '0%', borderRadius: '7px', animation: 'fillBar 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards', transformOrigin: 'left', transform: 'scaleX(0)'}}></div>
                                    </div>
                                </div>
                                
                                <div className="bar-wrapper">
                                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '1.05rem'}}>
                                        <span>Qabul qilingan</span>
                                        <span style={{fontWeight: 'bold', color: '#eab308', fontSize: '1.1rem'}}>{inProcess}</span>
                                    </div>
                                    <div style={{width: '100%', height: '14px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '7px', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)'}}>
                                        <div style={{height: '100%', background: 'linear-gradient(90deg, #ca8a04, #facc15)', width: total > 0 ? `${(inProcess / total) * 100}%` : '0%', borderRadius: '7px', animation: 'fillBar 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.2s', transformOrigin: 'left', transform: 'scaleX(0)'}}></div>
                                    </div>
                                </div>
                                
                                <div className="bar-wrapper">
                                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '1.05rem'}}>
                                        <span>Tayyor bo'lgan</span>
                                        <span style={{fontWeight: 'bold', color: '#22c55e', fontSize: '1.1rem'}}>{completed}</span>
                                    </div>
                                    <div style={{width: '100%', height: '14px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '7px', overflow: 'hidden', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)'}}>
                                        <div style={{height: '100%', background: 'linear-gradient(90deg, #16a34a, #4ade80)', width: total > 0 ? `${(completed / total) * 100}%` : '0%', borderRadius: '7px', animation: 'fillBar 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.4s', transformOrigin: 'left', transform: 'scaleX(0)'}}></div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        const filteredOrders = getFilteredOrders();
        let title = "Barcha buyurtmalar";
        if (activeTab === 'process') title = "Jarayondagi buyurtmalar";
        if (activeTab === 'completed') title = "Tugallangan buyurtmalar";

        return (
            <div>
                <h2 className="orbitron admin-title">{title}</h2>
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Ism Familiya</th>
                                <th>Telefon</th>
                                <th>Sayt turi</th>
                                <th>Sana</th>
                                <th>Status</th>
                                <th>Amal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.length === 0 ? (
                                <tr><td colSpan="7" style={{textAlign: 'center', padding: 30, color: 'var(--text-muted)'}}>Hozircha buyurtmalar yo'q</td></tr>
                            ) : (
                                filteredOrders.map((order, index) => (
                                    <tr key={order.id}>
                                        <td>{index + 1}</td>
                                        <td>{order.firstName} {order.lastName}</td>
                                        <td>{order.phone}</td>
                                        <td>{order.siteType}</td>
                                        <td>{formatDate(order.createdAt)}</td>
                                        <td>{getStatusBadge(order.status)}</td>
                                        <td>
                                            <button className="action-btn" onClick={() => { setSelectedOrder(order); setIsDrawerOpen(true); }}>Ko'rish</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="admin-layout">
            <div className="sidebar">
                <div className="sidebar-logo gradient-text">SHOXA Admin</div>
                <ul className="sidebar-menu">
                    <li><a href="#" className={activeTab === 'dashboard' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setActiveTab('dashboard')}}>📊 Dashboard</a></li>
                    <li><a href="#" className={activeTab === 'orders' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setActiveTab('orders')}}>📋 Buyurtmalar</a></li>
                    <li><a href="#" className={activeTab === 'process' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setActiveTab('process')}}>⏳ Jarayonda</a></li>
                    <li><a href="#" className={activeTab === 'completed' ? 'active' : ''} onClick={(e)=>{e.preventDefault(); setActiveTab('completed')}}>✓ Tugallangan</a></li>
                </ul>
                <div className="sidebar-actions">
                    <a href="#" onClick={(e) => { e.preventDefault(); window.location.hash = ''; }} style={{display: 'block', textAlign: 'center', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '1.05rem'}}>← Saytga qaytish</a>
                </div>
            </div>
            <div className="admin-content">
                {renderContent()}
            </div>

            <div className={`drawer-overlay ${isDrawerOpen ? 'active' : ''}`} onClick={() => setIsDrawerOpen(false)}></div>
            <div className={`drawer ${isDrawerOpen ? 'active' : ''}`}>
                <div className="drawer-header">
                    <h3 className="orbitron">Buyurtma detali</h3>
                    <button className="close-btn" style={{position: 'static', color: 'var(--text-main)'}} onClick={() => setIsDrawerOpen(false)}>&times;</button>
                </div>
                {selectedOrder && (
                    <div style={{flexGrow: 1, overflowY: 'auto'}}>
                        <div className="detail-row"><div className="detail-label">Ism:</div><div className="detail-value">{selectedOrder.firstName}</div></div>
                        <div className="detail-row"><div className="detail-label">Familiya:</div><div className="detail-value">{selectedOrder.lastName}</div></div>
                        <div className="detail-row"><div className="detail-label">Telefon:</div><div className="detail-value">{selectedOrder.phone}</div></div>
                        {selectedOrder.telegram && (
                            <div className="detail-row">
                                <div className="detail-label">Telegram:</div>
                                <div className="detail-value">
                                    <a href={`https://t.me/${selectedOrder.telegram.replace('@','')}`} target="_blank" rel="noreferrer" style={{color: 'var(--accent-secondary)', textDecoration: 'none'}}>
                                        {selectedOrder.telegram}
                                    </a>
                                </div>
                            </div>
                        )}
                        <div className="detail-row"><div className="detail-label">Sayt turi:</div><div className="detail-value">{selectedOrder.siteType}</div></div>
                        {selectedOrder.orderPlan && (
                            <div className="detail-row">
                                <div className="detail-label">Tarif:</div>
                                <div className="detail-value">
                                    <span style={{
                                        padding: '4px 14px', borderRadius: '20px', fontWeight: 700, fontSize: '0.95rem',
                                        background: selectedOrder.orderPlan === 'Premium' ? 'rgba(234,179,8,0.12)' : selectedOrder.orderPlan === 'Professional' ? 'rgba(124,58,237,0.15)' : 'rgba(6,182,212,0.12)',
                                        color: selectedOrder.orderPlan === 'Premium' ? '#eab308' : selectedOrder.orderPlan === 'Professional' ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                                        border: `1px solid ${selectedOrder.orderPlan === 'Premium' ? '#eab308' : selectedOrder.orderPlan === 'Professional' ? 'var(--accent-primary)' : 'var(--accent-secondary)'}`
                                    }}>{'⭐ ' + selectedOrder.orderPlan}</span>
                                </div>
                            </div>
                        )}
                        {selectedOrder.description && (
                            <div className="detail-row"><div className="detail-label">Qo'shimcha tavsif:</div><div className="detail-value" style={{fontSize: '0.95rem'}}>{selectedOrder.description}</div></div>
                        )}
                        <div className="detail-row"><div className="detail-label">Sana:</div><div className="detail-value">{formatDate(selectedOrder.createdAt)}</div></div>
                        <div className="detail-row"><div className="detail-label">Status:</div><div className="detail-value">{getStatusBadge(selectedOrder.status)}</div></div>
                        
                        <div style={{marginTop: 40}}>
                            {selectedOrder.status === 'new' && (
                                <button className="btn btn-primary" style={{width: '100%'}} onClick={() => updateOrderStatus(selectedOrder.id, 'accepted')}>✅ Qabul qilish (Jarayonga o'tkazish)</button>
                            )}
                            {selectedOrder.status === 'accepted' && (
                                <button className="btn btn-primary" style={{width: '100%', background: '#22c55e', borderColor: '#22c55e'}} onClick={() => updateOrderStatus(selectedOrder.id, 'completed')}>🏁 Tugallandi deb belgilash</button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const App = () => {
    const [route, setRoute] = useState(window.location.hash);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const handleHashChange = () => setRoute(window.location.hash);
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    if (loading) {
        return <PageLoader onComplete={() => setLoading(false)} />;
    }

    return (
        <>
            {route === '#admin' ? <AdminPanel /> : <Home />}
        </>
    );
};

export default App;
