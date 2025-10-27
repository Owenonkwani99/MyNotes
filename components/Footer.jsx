"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import styles from '../assets/styles/footer.module.css';
import { ExpandMore, ExpandLess } from '@mui/icons-material';

const Footer = () => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const handleLinkClick = (e, href) => {
        e.preventDefault();
        if (href === "/") {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            document.querySelector(href).scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <footer className={styles.footer}>
            <Link href="/" onClick={(e) => handleLinkClick(e, '/')}>
                <h1>My<span className={styles.logoHighlight}>Notes</span></h1>
            </Link>
            <div className={styles.horizontalLine}></div>
            <div className={styles.footerContent}>
                <h3 onClick={toggleDropdown} className={`${styles.dropdownHeader} ${styles.mobileOnly}`}>
                    Quick Links {isOpen ? <ExpandLess /> : <ExpandMore />}
                </h3>
                <h2>Quick Links</h2>
                <div className={`${styles.footerLinks} ${isOpen ? styles.open : ''}`}>
                    <ul>
                        <li onClick={(e) => handleLinkClick(e, '#scholar')}>Scholar Program</li>
                        <li onClick={(e) => handleLinkClick(e, '#pricing')}>Pricing</li>
                        <li onClick={(e) => handleLinkClick(e, '#contact')}>Contact</li>
                    </ul>
                    <ul>
                        <li onClick={(e) => handleLinkClick(e, '#faqs')}>FAQs</li>
                        <li >Terms of Use</li>
                        <li >Privacy Policy</li>
                    </ul>
                    <ul>
                        <li >Sitemaps</li>
                        <li >Support</li>
                    </ul>
                </div>
            </div>
            <div className={styles.horizontalLine}></div>
            <p>&copy; {new Date().getFullYear()} MyNotes. All rights reserved.</p>
        </footer>
    );
};

export default Footer;
