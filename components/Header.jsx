"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Head from 'next/head';
import Link from 'next/link';
import styles from '../assets/styles/header.module.css';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import '@fontsource/poppins';

const style = {
    fontFamily: 'Poppins',
};

const Header = () => {
    const [isSticky, setSticky] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const { user } = useAuth();
    

    useEffect(() => {

        const handleScroll = () => {
            if (window.scrollY > 100) {
                setSticky(true);
            } else {
                setSticky(false);
            }
        };

        window.addEventListener('scroll', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };

    
    }, []);

    const handleLinkClick = (e, href) => {
        e.preventDefault();
        // Close the mobile menu when a link is clicked
        setMenuOpen(false);
        
        // Scroll to the top if the href is "/"
        if (href === "/") {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            // Smooth scroll to the section
            document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Toggle mobile menu
    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    return (
        <>
            <div className={`${isSticky ? styles.sticky : ''} ${styles.header}`} style={style}>
                <Head>
                    <title>MyNotes</title>
                </Head>
                <Link href="/" onClick={(e) => handleLinkClick(e, '/')}>
                    <div className={styles.logoContainer}>
                        <span className={styles.logo}>
                            My<span className={styles.highlight}>Notes</span>
                        </span>
                    </div>
                </Link>
                
                {/* Mobile menu toggle button */}
                <div className={styles.mobileMenuToggle} onClick={toggleMenu}>
                    {menuOpen ? <CloseIcon /> : <MenuIcon />}
                </div>
                
                {/* Navigation menu */}
                <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}>
                    <div className={styles.navLinks}>
                        <Link href="#features" onClick={(e) => handleLinkClick(e, '#features')}>Features</Link>
                        <Link href="#scholar" onClick={(e) => handleLinkClick(e, '#scholar')}>Scholar</Link>
                        <Link href="#pricing" onClick={(e) => handleLinkClick(e, '#pricing')}>Pricing</Link>
                        <Link href="#faqs" onClick={(e) => handleLinkClick(e, '#faqs')}>FAQs</Link>

                        {!user ? (
                            // Only show login/signup for non-authenticated users
                            <div className={styles.authButtons}>
                                <Link href="/auth/login" className={styles.login}>Login</Link>
                                <Link href="/auth/signup" className={styles.signup}>Signup</Link>
                            </div>
                        ) : (
                            // Show dashboard link for authenticated users
                            <div className={styles.userNav}>
                                <Link href="/dashboard" className={styles.dashboardLink}>
                                    <SpaceDashboardIcon />
                                    <span>Dashboard</span>
                                </Link>
                            </div>
                        )}
                    </div>
                </nav>
            </div>
            <div className={isSticky ? styles.stickyContent : ''}>
                {/* Main content goes here */}
            </div>
        </>
    );
};

export default Header;