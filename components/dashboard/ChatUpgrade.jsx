import React from 'react';
import Link from 'next/link';
import styles from '../../assets/styles/dashboard/chatupgrade.module.css';
import ChatIcon from '@mui/icons-material/Chat';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import SchoolIcon from '@mui/icons-material/School';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockIcon from '@mui/icons-material/Lock';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SpeedIcon from '@mui/icons-material/Speed';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PsychologyIcon from '@mui/icons-material/Psychology';
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects';

const ChatUpgrade = () => {
  return (
    <section className={styles.chatUpgradeSection}>
      <div className={styles.glowOrb}></div>
      <div className={styles.glowOrb2}></div>
      
      <div className={styles.chatHeader}>
        <div className={styles.iconWrapper}>
          <ChatIcon className={styles.chatIcon} />
          <AutoAwesomeIcon className={styles.sparkleIcon} />
        </div>
        <div className={styles.headerText}>
          <h2>Unlock MyComrade AI</h2>
          <p className={styles.headerTagline}>Your 24/7 academic companion powered by advanced AI</p>
        </div>
      </div>
      
      <div className={styles.spotlightContainer}>
        <div className={styles.spotlightContent}>
          <div className={styles.spotlightIcon}>
            <AutoAwesomeIcon />
          </div>
          <div className={styles.spotlightText}>
            <h3>Your Personal Academic AI Assistant</h3>
            <p>Get instant help with your studies! Our AI assistant can explain concepts, help with problem-solving, and answer your academic questions 24/7.</p>
          </div>
        </div>
        
        <div className={styles.benefitsGrid}>
          <div className={styles.benefitCard}>
            <SpeedIcon />
            <h4>Instant Answers</h4>
            <p>Get immediate responses to your questions</p>
          </div>
          <div className={styles.benefitCard}>
            <AccessTimeIcon />
            <h4>Available 24/7</h4>
            <p>Study assistance whenever you need it</p>
          </div>
          {/* <div className={styles.benefitCard}>
            <PsychologyIcon />
            <h4>Personalized Help</h4>
            <p>Explanations tailored to your level of understanding</p>
          </div> */}
          <div className={styles.benefitCard}>
            <EmojiObjectsIcon />
            <h4>Exam Prep</h4>
            <p>Practice questions and concept reviews</p>
          </div>
        </div>
      </div>

      <div className={styles.demoContainer}>
        <h3 className={styles.demoTitle}>
          <SmartToyIcon />
          Experience AI-Powered Learning
        </h3>
        <div className={styles.chatDemo}>
          <div className={styles.chatMessage}>
            <div className={styles.botIconWrapper}>
              <SmartToyIcon />
            </div>
            <div className={styles.messageContent}>
              <p>Hello! I'm your AI study assistant. How can I help you today?</p>
            </div>
          </div>
          <div className={styles.chatMessage}>
            <div className={styles.userIconWrapper}>
              <img src="/avatar-placeholder.png" alt="User" className={styles.userAvatar} />
            </div>
            <div className={styles.messageContent}>
              <p>Can you explain the concept of photosynthesis?</p>
            </div>
          </div>
          <div className={styles.chatMessage}>
            <div className={styles.botIconWrapper}>
              <SmartToyIcon />
            </div>
            <div className={styles.messageContent}>
              <p>Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize foods with the help of chlorophyll. During photosynthesis, plants capture light energy and convert it into chemical energy stored in glucose.</p>
              <p>The basic equation is: <br/><strong>6CO₂ + 6H₂O + Light Energy → C₆H₁₂O₆ + 6O₂</strong></p>
            </div>
          </div>
          <div className={styles.lockedOverlay}>
            <LockIcon />
            <p>Upgrade to access AI Study Assistant</p>
            <div className={styles.pulseRing}></div>
          </div>
        </div>
      </div>

      <div className={styles.featuresList}>
        <h3><SchoolIcon /> What You'll Get:</h3>
        <ul>
          <li><CheckCircleIcon /> 24/7 academic support for any subject</li>
          <li><CheckCircleIcon /> Clear explanations of complex concepts</li>
          <li><CheckCircleIcon /> Step-by-step problem-solving guidance</li>
          <li><CheckCircleIcon /> Exam preparation and practice questions</li>
          <li><CheckCircleIcon /> Research paper assistance and citations help</li>
          <li><CheckCircleIcon /> Math equation solving with detailed steps</li>
        </ul>
      </div>

      <div className={styles.planComparison}>
        <h3>Choose Your Plan</h3>
        <div className={styles.plans}>
          <div className={styles.planCard}>
            <div className={styles.planHeader}>
              <h4>B Student</h4>
              <div className={styles.pricingSection}>
                <div className={styles.price}>
                  <span className={styles.currency}>Kes</span>
                  <span className={styles.amount}>135</span>
                  <span className={styles.period}>/month</span>
                </div>
              </div>
            </div>
            <ul className={styles.planFeatures}>
              <li><CheckCircleIcon /> 30 AI chat messages per month</li>
              <li><CheckCircleIcon /> Basic academic support</li>
              <li><CheckCircleIcon /> Download up to 30 documents</li>
              <li><CheckCircleIcon /> Bookmark unlimited notes</li>
            </ul>
            <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
              Upgrade to B Student
            </Link>
          </div>
          <div className={`${styles.planCard} ${styles.featured}`}>
            <div className={styles.planHeader}>
              <h4>A Student</h4>
              <div className={styles.pricingSection}>
                <div className={styles.price}>
                  <span className={styles.currency}>Kes</span>
                  <span className={styles.amount}>165</span>
                  <span className={styles.period}>/month</span>
                </div>
                <div className={styles.semesterPricing}>
                  <span className={styles.semesterLabel}>Semester Plan:</span>
                  <span className={styles.semesterPrice}>Kes 450</span>
                  <span className={styles.savingsTag}>Save Kes 90</span>
                </div>
              </div>
            </div>
            <ul className={styles.planFeatures}>
              <li><CheckCircleIcon /> <strong>Unlimited</strong> AI chat messages</li>
              <li><CheckCircleIcon /> Advanced academic support</li>
              <li><CheckCircleIcon /> Longer, more detailed responses</li>
              <li><CheckCircleIcon /> Unlimited downloads</li>
              <li><CheckCircleIcon /> Ad-free experience</li>
            </ul>
            <Link href="/dashboard/upgrade" className={`${styles.upgradeButton} ${styles.primary}`}>
              Upgrade to A Student
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.testimonialSection}>
        <h3>What Students Say</h3>
        <div className={styles.testimonials}>
          <div className={styles.testimonial}>
            <div className={styles.testimonialContent}>
              <blockquote>
                "The AI assistant helped me understand calculus concepts I was struggling with for weeks. It's like having a tutor available anytime!"
                <footer>– Michael, Kenyatta University</footer>
              </blockquote>
            </div>
          </div>
          <div className={styles.testimonial}>
            <div className={styles.testimonialContent}>
              <blockquote>
                "I improved my grades from a C to an A- after using the AI chat to help with my biology coursework. Worth every shilling!"
                <footer>– Sarah, University of Nairobi</footer>
              </blockquote>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.chatFooter}>
        <h3>Ready to boost your academic performance?</h3>
        <p className={styles.footerTagline}>Join thousands of students already improving their grades with AI assistance</p>
        <div className={styles.footerCta}>
          <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
            Upgrade to B Student
          </Link>
          <Link href="/dashboard/upgrade" className={`${styles.upgradeButton} ${styles.primary}`}>
            Upgrade to A Student
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ChatUpgrade; 