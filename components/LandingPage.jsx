import React from 'react';
import styles from '../assets/styles/landingpage.module.css';
import { Sparkles, CloudUpload } from 'lucide-react';

const LandingPage = () => {
    return(
        <div className={styles.landingPage}>
            {/* New AI Chat Feature Badge */}
            <div className={styles.aiChatBadge}>
                <Sparkles className={styles.sparkleIcon} />
                <h4>New: AI-Powered Chat feature</h4>
            </div>
            <h1>Help Others Study <br/>While you <span style={{color:'var(--accent-lime)'}}>Earn</span></h1>
            <p>Join the <span style={{color:'var(--accent-lime)'}}>Scholar Program</span> and turn your notes into passive income!</p>
            <div className={styles.landingpageButtons}>
                {/*
                  Start Free Trial Button:
                  If Logged In & free:    /pricing or /pro
                  If Not Logged In: /auth/signup → trial
                */}
                <button className={styles.learnMore}>Get started for free</button>
                {/*
                  Upload Notes Button:
                  If Logged In:    /dashboard/upload
                  If logged in & not tiered: /dashboard/upgrade
                  If logged in & tiered: /dashboard/Scholar
                  If Not Logged In: /auth/login → then Auth
                */}
                <button className={styles.goPro}>
                    <CloudUpload className={styles.uploadIcon} />
                    Upload Notes
                </button>
                
            </div>
        </div>
    )
}

export default LandingPage;